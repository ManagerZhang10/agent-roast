import fs from 'node:fs'
import path from 'node:path'
import { homedir } from 'node:os'
import { randomUUID } from 'node:crypto'

// Never follow a nested symlink into a different tree or a special file.
function* files(root, since, stats, depth = 0) {
  let entries
  try {
    entries = fs.readdirSync(root, { withFileTypes: true })
  } catch (e) {
    if (depth || e.code !== 'ENOENT') stats.unreadable++
    return
  }
  for (const entry of entries) {
    const file = path.join(root, entry.name)
    if (entry.isDirectory() && depth < 6 && entry.name !== 'subagents' && !entry.name.startsWith('.'))
      yield* files(file, since, stats, depth + 1)
    if (!entry.isFile() || !entry.name.endsWith('.jsonl')) continue
    try {
      if (fs.statSync(file).mtimeMs >= since) yield file
    } catch {
      stats.unreadable++
    }
  }
}

// Skip enormous inline attachments without accumulating an entire log in RAM.
async function* records(file, stats) {
  const max = 2 * 1024 * 1024
  let pending = Buffer.alloc(0),
    skipping = false
  for await (const chunk of fs.createReadStream(file, { highWaterMark: 256 * 1024 })) {
    let start = 0
    while (start < chunk.length) {
      const end = chunk.indexOf(10, start)
      const part = chunk.subarray(start, end === -1 ? chunk.length : end)
      if (!skipping && pending.length + part.length > max) {
        skipping = true
        stats.oversized++
      }
      if (!skipping) pending = pending.length ? Buffer.concat([pending, part]) : part
      if (end === -1) break
      if (!skipping && pending.length) {
        try {
          yield JSON.parse(pending.toString())
        } catch {
          stats.malformed++
        }
      }
      pending = Buffer.alloc(0)
      skipping = false
      start = end + 1
    }
  }
  if (!skipping && pending.length) {
    try {
      yield JSON.parse(pending.toString())
    } catch {
      stats.malformed++
    }
  }
}

export function diagnostics() {
  return { files: 0, excluded: 0, unreadable: 0, malformed: 0, oversized: 0 }
}

export async function scan({ days, now = Date.now(), home, codex, claude }, stats, visit) {
  const roots = {
    Codex:
      codex ||
      path.join((!home && process.env.CODEX_HOME) || path.join(home || homedir(), '.codex'), 'sessions'),
    Claude:
      claude ||
      path.join(
        (!home && process.env.CLAUDE_CONFIG_DIR) || path.join(home || homedir(), '.claude'),
        'projects',
      ),
  }
  const since = now - days * 86400000
  for (const [agent, root] of Object.entries(roots)) {
    for (const file of files(root, since, stats)) {
      const fileId = ++stats.files
      try {
        for await (const row of records(file, stats)) {
          if (!row || typeof row !== 'object') continue
          const p = row.payload ?? {}
          if (
            agent === 'Codex' &&
            row.type === 'session_meta' &&
            (p.parent_thread_id ||
              p.source?.subagent ||
              p.source === 'exec' ||
              p.originator === 'codex_exec')
          ) {
            stats.excluded++
            break
          }
          if (row.isSidechain || row.isMeta || row.entrypoint === 'sdk-cli') continue
          const time = Date.parse(row.timestamp)
          if (time >= since && time <= now) visit(row, agent, fileId, time)
        }
      } catch (e) {
        if (e.code && e.syscall) stats.unreadable++
        else throw e
      }
    }
  }
}

export function save(name, text, force = false) {
  if (!/\.html?$/i.test(name)) throw Error('Choose an .html or .htm output file.')
  const out = path.resolve(name)
  if (!force) {
    fs.writeFileSync(out, text, { flag: 'wx', mode: 0o600 })
    return
  }
  const tmp = out + '.' + randomUUID()
  fs.writeFileSync(tmp, text, { flag: 'wx', mode: 0o600 })
  try {
    fs.renameSync(tmp, out)
  } finally {
    fs.rmSync(tmp, { force: true })
  }
}

export const escape = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export function daysOption(value) {
  const days = Number(value)
  if (!Number.isInteger(days) || days < 1 || days > 3660) throw new Error('Choose 1–3660 days.')
  return days
}

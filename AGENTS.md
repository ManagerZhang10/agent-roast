# agent-roast

- Use Node.js 22 or newer. Keep runtime and tests dependency-free. Run `npm test` before committing.
- Keep all analysis local. Never send logs, paths, or skill contents over the network.
- Only use synthetic fixtures in tests, documentation, screenshots and published packages.
- Regenerate the demo with `npm run demo` after a UI change and review both narrow and wide layouts.
- Leave existing user files intact. Test filesystem changes inside temporary directories.

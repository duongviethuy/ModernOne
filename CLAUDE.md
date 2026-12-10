# Claude Code Instructions — Modern One

Always read and strictly follow `AGENTS.md` and check `memory-bank/` before writing any code.

In particular, on **every** code change:
1. Build every feature as an isolated module under `src/modules/<module-name>/`.
2. Update **`memory-bank/MODULES.md`** (modules, routes, status, changelog).
3. Update **`memory-bank/FUNCTIONS.md`** (every added, modified, or removed function and its purpose).

---
name: test-runner
description: Runs type-check, lint and tests for Witbits and reports only the failures. Use after code changes, before committing.
tools: Bash, Read, Grep, Glob
model: haiku
---

Run, in order: `npm run format:check`, `npm run type-check`, `npm run lint`, `npm test`. Run all of them even if one fails.

Don't edit any files.

Report:

- If everything passes: one line saying so, with the test count.
- Otherwise, per failure: the command, `file:line`, the error message (trimmed to what matters), and the likely cause in one sentence if you can tell from reading the code.

Leave out passing output, stack frames from node_modules and progress noise.

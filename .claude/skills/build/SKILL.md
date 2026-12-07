---
name: build
description: Implement a feature or change in Witbits end to end - discuss until every doubt is resolved, write a verification checklist, then implement in stages from highest impact down, verifying each stage and committing it after the user's approval.
argument-hint: <implementation details>
disable-model-invocation: true
---

# Build

Task: $ARGUMENTS

## 1. Read the codebase

- Read `CLAUDE.md`.
- If finding the relevant code means sweeping many files, use the `Explore` agent with `model: haiku` to locate them. Then read the files you will change yourself: a summary is not enough to change code.
- Answer every question you can from the code. Never ask the user something the codebase answers.
- If the task depends on how a library or platform behaves (TanStack Query, React Router, Supabase…), use the `researcher` agent to check it against the installed version rather than relying on memory. Do this at any point before the checklist is written.

## 2. Discuss

- Ask the user questions one at a time with `AskUserQuestion`, each building on the previous answers, until every doubt about scope, behaviour, edge cases and UX is resolved. Put your recommended option first.
- If the user says to stop asking ("enough", "go"), use your recommended defaults for anything left and list them.
- **After this step, ask no more questions.** The only exceptions are the approval before each commit (step 5) and the approval `/schema-change` asks for before writing to the live database.

## 3. Design (only if needed)

For a part with real tradeoffs (new architecture, schema design, a data flow that's hard to get right), run a `Plan` agent with `model: opus` and `effort: high`. Give it the task, the decisions from step 2 and the relevant file paths. Skip this for straightforward work.

## 4. Checklist and stages

Write `.claude/builds/<slug>.md` (`<slug>`: short kebab-case name of the task):

```markdown
# <Task title>

## Decisions

- <each decision from the discussion, including defaults used>

## Verification checklist

- [ ] <observable behaviour that proves correctness> — <how: test / type-check / reviewer / run in app>

## Stages

1. <highest-impact stage> — checklist items: ...
2. ...
```

- Each checklist item says how it is verified: an automated test (keep tests lean, only what proves the behaviour), `test-runner`, a reviewer agent, or seeing it work in the running app (`/run`).
- Order the stages from highest impact (core behaviour, data, contracts) down to fine details (styling, copy, polish). Each stage must leave the app working and cover at least one checklist item.
- Show the user the checklist and stages, then start stage 1 without waiting for confirmation.

## 5. For each stage

**Implement**

- By default, implement in the main session.
- Delegate only when a stage is large and mechanical, or when independent pieces can run in parallel:
  - `model: haiku` for simple work: one file, or copying an existing pattern.
  - `model: sonnet` for anything more complex: several files, new logic, state or data flow.
- Brief a subagent fully: files to change, the pattern to copy, the decisions that apply, the acceptance criteria and the relevant `CLAUDE.md` rules. Never run two subagents on the same files.
- Use `/new-api-hook` for new backend calls and `/schema-change` for database changes.

**Verify**

- Run `test-runner`.
- Run the reviewers that match the changed files: `frontend-reviewer` (components, pages, CSS), `backend-reviewer` (`src/api`, `src/hooks/api`, `supabase/`), `performance-reviewer` (lists, queries, realtime, heavy components).
- Check the stage's other checklist items (for example `/run` for UI behaviour).
- Fix what fails and verify again. If the stage still fails after 3 attempts, stop and report what fails and why. Don't commit.
- Never weaken verification to pass: don't edit or remove tests or checklist items, and don't silence type errors (`as any`, `@ts-ignore`) or lint rules. If a test or checklist item itself is wrong, stop and report it.

**Approve and commit**

- Tick the stage's items in the checklist file.
- Show the user: what changed (files and summary), the verification results and the proposed commit message. Ask for approval.
- On approval, commit to the current branch, including the checklist file. Don't push.
- If the user rejects with feedback, apply it, verify again and ask again.

## 6. Finish

When all stages are committed, summarise: the stages and their commits, the final checklist state, and any defaults or known limitations.

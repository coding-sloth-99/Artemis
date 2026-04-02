---
name: shipping-git-commits
description: "Create well-crafted git commits with conventional commit messages. Use when: committing code, staging changes, writing commit messages, shipping work, saving progress."
argument-hint: "Describe what you changed or say 'commit all' to commit everything staged"
---

# Shipping Git Commits

Skill for analyzing changes, crafting proper conventional commit messages, and committing code.

## When to Use

- After completing a feature, fix, or task
- When the user says "commit", "ship it", "save progress", or "commit this"
- When reviewing staged changes before pushing

## Procedure

### Step 1: Scan the Changes

Run these commands to understand what changed:

```shell
# See what's modified but not staged
git status --short

# See the actual diff of staged changes (preferred)
git diff --staged

# If nothing is staged, see all working changes
git diff

# For a quick summary of which files changed
git diff --stat
```

### Step 2: Understand the Change Context

To write a meaningful commit message, read the changed files to understand the purpose:

1. **Identify the scope**: Which part of the project changed? (`server`, `web`, `shared`, `db`, etc.)
2. **Identify the type**: Is this a `feat`, `fix`, `refactor`, `chore`, `docs`, `test`?
3. **Identify the intent**: What problem does this solve or what capability does it add?

For context on what the change relates to, scan:
- The changed files themselves (read the diff)
- Related files in the same directory
- If it's a fix, find what was broken by looking at error context
- Type definitions in `packages/shared/src/` if the change involves API contracts

### Step 3: Stage the Right Files

```shell
# Stage specific files (preferred — be surgical)
git add <file1> <file2>

# Stage all changes in a directory
git add apps/server/

# Interactive staging for partial changes
git add -p

# Stage everything (only if all changes are one logical unit)
git add -A
```

**Rules:**
- Group related changes into one commit
- Split unrelated changes into separate commits
- Never stage files that belong to a different logical change

### Step 4: Craft the Commit Message

Follow the format from [git-conventions](../rules/git-conventions.md):

```
<type>(<scope>): <subject>
```

**Subject line checklist:**
- [ ] Imperative mood ("add", not "added" or "adds")
- [ ] Lowercase first letter
- [ ] No trailing period
- [ ] Under 72 characters
- [ ] Describes the *what*, not the *how*

**Add a body when:**
- The change is non-obvious
- There's important context about *why*
- Breaking changes need explanation

```shell
# Simple commit
git commit -m "feat(graph): add node clustering by department"

# Commit with body
git commit -m "fix(server): prevent duplicate edge creation

The edge creation endpoint was not checking for existing edges
between the same source and target nodes, causing constraint
violations on concurrent requests."
```

### Step 5: Verify

```shell
# Check the commit looks right
git log --oneline -3

# Verify no unintended files were committed
git show --stat HEAD
```

## Multi-Commit Workflow

When a work session involves multiple logical changes:

1. Use `git status` and `git diff` to identify distinct changes
2. Stage and commit each logical group separately
3. Order commits logically (schema changes before API changes, API before UI, etc.)

Example sequence:
```shell
git add packages/shared/src/types.ts packages/shared/src/schemas.ts
git commit -m "feat(shared): add graph filter types and schemas"

git add apps/server/src/routes/graph.ts apps/server/src/services/graphService.ts
git commit -m "feat(server): implement graph filtering endpoint"

git add apps/web/src/components/graph/GraphCanvas.tsx apps/web/src/stores/index.ts
git commit -m "feat(web): add filter controls to graph canvas"
```

## Quick Reference — Scope Map

| Directory | Scope |
|-----------|-------|
| `apps/server/` | `server` |
| `apps/web/` | `web` |
| `packages/shared/` | `shared` |
| `apps/server/src/db/` | `db` |
| `apps/server/src/routes/` | `server` |
| `apps/web/src/components/graph/` | `graph` or `web` |
| `apps/web/src/components/panels/` | `ui` or `web` |
| `apps/web/src/components/search/` | `search` or `web` |
| Config files at root | `config` |
| `package.json` / lockfiles | `deps` |

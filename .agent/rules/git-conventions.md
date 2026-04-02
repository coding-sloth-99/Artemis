# Git Conventions

These rules apply to ALL git operations in this project. Follow them strictly when creating branches, writing commit messages, or preparing pull requests.

## Branch Naming

Use the format: `<type>/<short-description>`

| Prefix | Use When |
|--------|----------|
| `feat/` | Adding a new feature |
| `fix/` | Fixing a bug |
| `chore/` | Maintenance, deps, configs |
| `docs/` | Documentation changes only |
| `refactor/` | Code restructuring, no behavior change |
| `test/` | Adding or updating tests |

Examples: `feat/graph-search`, `fix/node-deletion-error`, `chore/upgrade-drizzle`

- Use lowercase kebab-case
- Keep descriptions to 2-4 words
- Branch from `main` unless told otherwise

## Commit Messages — Conventional Commits

Format:
```
<type>(<scope>): <subject>

[optional body]
```

### Types
`feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `style`, `perf`, `ci`, `build`

### Scopes (this project)
`server`, `web`, `shared`, `db`, `graph`, `nodes`, `edges`, `notes`, `search`, `ui`, `config`, `deps`

### Rules
- **Subject**: imperative mood, lowercase, no period, max 72 chars
- **Body**: wrap at 80 chars, explain *what* and *why* (not *how*)
- One logical change per commit — don't bundle unrelated changes
- If a commit touches multiple scopes, use the most significant one or omit scope

### Examples
```
feat(graph): add force-directed layout with fcose
fix(server): handle missing node ID in edge creation
chore(deps): upgrade drizzle-orm to 0.35
docs(shared): add JSDoc to graph types
refactor(web): extract sidebar into dedicated component
```

## Staging Best Practices

- Review `git diff --staged` before every commit
- Use `git add -p` for partial staging when a file has multiple logical changes
- Never commit generated files, build artifacts, or `.env`
- Keep `.gitignore` up to date

## PR Conventions

See the [raise-pr workflow](../workflow/raise-pr.md) for the full PR creation process.

- PRs target `main` unless specified otherwise
- PR title follows the same conventional commit format: `<type>(<scope>): <description>`
- Every PR must have a description explaining what changed and why
- Link related issues when applicable

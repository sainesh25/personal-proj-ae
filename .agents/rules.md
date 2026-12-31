# Kenmark Studio Project Rules

## Scope and approach

- Work only inside this project unless the request explicitly requires an external integration.
- Read the relevant code, local documentation, and existing conventions before changing files.
- Make the smallest complete change that solves the requested problem. Do not refactor unrelated areas.
- Preserve existing behavior unless the request explicitly changes it. Do not leave placeholder implementations, TODO-only paths, or mocked production behavior.

## Implementation

- Match the project's existing architecture, naming, error handling, and package manager.
- Prefer TypeScript where the project supports it. Keep types accurate and avoid unsafe casts or ignored errors.
- Add dependencies only when the existing platform or installed packages cannot solve the problem cleanly.
- For user-facing UI, preserve responsive behavior, keyboard access, visible focus, labels, contrast, and reduced-motion support.
- Validate external input at mutation boundaries. Never expose secrets, credentials, private paths, or environment values in client code or logs.

## Verification and handoff

- Run the narrowest relevant checks after meaningful changes: typecheck, lint, tests, and build when available.
- Fix failures caused by your change. If a required check cannot run, explain why and report it clearly.
- Apply requested project-local changes directly. Finish with a concise summary of changed files, verification performed, and any remaining risk or follow-up.

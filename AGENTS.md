# Repository Guidelines

## Project Structure & Module Organization
This repository is a Vite + React + TypeScript POS app with a local Node API and MySQL database.

- `src/`: application code.
- `src/pages/`: route-level pages (`PosPage.tsx`, `ProductRegistrationPage.tsx`).
- `src/components/`: UI components grouped by feature (`layout/`, `pos/`, `products/`).
- `server/`: local Express API and MySQL connection.
- `src/services/`: frontend API clients (`products.ts`, `sales.ts`, `users.ts`).
- `src/hooks/`, `src/lib/`, `src/types/`: reusable logic, utilities, and shared types.
- `sql/schema-mysql.sql`: local MySQL schema source of truth.
- `scripts/generate-project-pdf.tsx`: PDF generation utility.
- `dist/`: build output (do not edit manually).

## Build, Test, and Development Commands
Install dependencies:

```bash
npm install
```

Core workflows:

- `npm run dev`: starts the local API on port `3001` and Vite dev server on port `5173`.
- `npm run dev:api`: starts only the local API.
- `npm run dev:web`: starts only Vite.
- `npm run build`: runs TypeScript project checks (`tsc -b`) and production build.
- `npm run preview`: serves the production bundle locally.
- `npm run generate:pdf`: generates the project PDF from `scripts/`.

## Coding Style & Naming Conventions
- Use TypeScript with strict mode (`tsconfig.app.json` has `strict: true`).
- Follow existing formatting: 2-space indentation, semicolons, single quotes.
- Components/pages: `PascalCase` file and export names.
- Hooks: `useXxx` names in `src/hooks/`.
- Services/utilities/types: concise `camelCase` exports and singular domain files where possible.
- Prefer explicit types at module boundaries (service returns, form inputs, props).

## Testing Guidelines
No automated test framework is currently configured (no `test` script or test directory yet). For now:

- Run `npm run build` before opening a PR.
- Manually smoke-test key flows: POS cart/checkout and product create/edit/toggle.
- When adding tests, colocate as `*.test.ts(x)` near the related module.

## Commit & Pull Request Guidelines
Git history is not available in this workspace snapshot, so follow Conventional Commits:

- `feat: add product status toggle`
- `fix: handle missing MySQL env vars`

PRs should include:

- clear summary and scope,
- linked issue/task (if available),
- screenshots or short video for UI changes,
- notes about schema/env changes (especially `MYSQL_*`, `API_PORT`, and optional `VITE_API_BASE_URL`).

## Security & Configuration Tips
- Keep secrets in `.env` (never commit credentials).
- Keep database credentials in `.env` and use `.env.example` as the local template.
- Required env vars: `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`, `API_PORT`.
- Update `sql/schema-mysql.sql` with any database migration-affecting changes.

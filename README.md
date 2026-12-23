# CivicAi Todo

A responsive, multi-list to-do app built with Next.js, Better Auth, Prisma, PostgreSQL, and TanStack Query. Each account can only access its own lists and tasks.

## Requirements

- Node.js 20+
- pnpm 12+
- PostgreSQL 15+

## Run locally

1. Install dependencies:

   ```sh
   pnpm install
   ```

2. Create a local PostgreSQL database and copy `.env.example` to `.env`. Set `DATABASE_URL` to your database, then replace the Better Auth secret with a random value of at least 32 characters. Configure the SMTP settings below to enable password-reset email. Keep `.env` out of version control.

   ```sh
   Copy-Item .env.example .env
   ```

   Generate a secret with Node.js:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

3. Generate the Prisma client and apply migrations:

   ```sh
   pnpm db:generate
   pnpm db:migrate
   ```

4. Start the development server and open http://localhost:3000:

   ```sh
   pnpm dev
   ```

Password reset and list sharing:

- Password reset links use Better Auth's expiring, one-time reset token. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` with your mail provider's SMTP credentials to deliver reset email.
- Lists can be shared with another account by that user's registered email address. Collaborators can manage tasks; only the list owner can rename, delete, or change sharing access.

## Production deployment

Deploy to a Node-compatible host such as Vercel. Create a managed PostgreSQL database and configure these environment variables for the production environment:

- `DATABASE_URL`: the production PostgreSQL connection string.
- `BETTER_AUTH_SECRET`: a private random secret of at least 32 characters. Do not reuse the development value.
- `BETTER_AUTH_URL`: the exact public HTTPS origin, for example `https://todo.example.com` (no trailing path).
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`: production mail delivery settings required for password reset.

Run `pnpm db:deploy` once against the production database before serving traffic, then deploy the app with `pnpm build` and `pnpm start` (or the host's Next.js runtime). Configure the same variables for preview environments, using separate database credentials and auth secrets. The host must terminate HTTPS and expose the canonical HTTPS origin.

## Useful commands

```sh
pnpm lint
pnpm test
pnpm build
pnpm db:generate
pnpm db:migrate
pnpm db:deploy
```

New accounts are created with an email, name, and password. Password hashing and session management are handled by Better Auth; list and task access is checked by the server for every API request. The app includes light/dark themes, list sharing, due dates, overdue highlighting, pointer and keyboard task reordering, list rename/delete confirmation, task editing and completion, filters, and clear-completed. The selected list is stored in the `listId` URL query parameter, so it survives refreshes and can be bookmarked. Password recovery is available on its own `/forgot-password` page. GitHub Actions runs lint, unit tests, type checks, Prisma generation, and a production build on every push and pull request.

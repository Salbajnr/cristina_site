## Local and hosted Supabase

This repository includes the CLI-managed Supabase configuration and migrations.

### Local development

```bash
pnpm supabase:start
pnpm supabase:status
```

After the local stack starts, set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env` to the local API URL and anon key printed by `supabase status`.

Apply the repository migrations locally:

```bash
pnpm supabase:reset
```

Generate browser database types after schema changes:

```bash
pnpm supabase:types
```

Stop the local stack:

```bash
pnpm supabase:stop
```

### Hosted project

Authenticate the CLI and link the existing project:

```bash
pnpm supabase login
pnpm supabase link --project-ref YOUR_PROJECT_REF
pnpm supabase:diff
pnpm supabase:push
```

Do not place `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or Stripe secrets in Vite variables or committed `.env` files.
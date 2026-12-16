# StayEase

## Database setup with Neon

1. Create an account at [Neon](https://neon.tech/) and verify your email.
2. In the Neon Console, create a project and choose a region close to your app.
3. Open the project and select **Connect**. Choose the branch, database, and role.
4. Copy the PostgreSQL connection string. Keep it private; do not paste it in chat or commit it.
5. In the project root, open `.env.local` and set `DATABASE_URL` to that connection string. Keep the quotes around the value if the file already uses them. The file is git-ignored.
6. Generate Prisma Client and apply the existing schema:

   ```powershell
   npm run db:generate
   npm run db:push
   ```

7. Check the command output for a successful schema sync. The current schema defines 15 tables.

Neon's [connection guide](https://neon.com/docs/get-started/connect-neon) explains how to select a project branch and connection string. Use the pooled connection for application traffic; use a direct connection if a migration tool requires it.

## Run locally

```powershell
npm install
npm run type-check
npm run lint
npm run dev
```

Open `http://localhost:3000`. Run `npm run build` to validate a production build. Prisma commands load `.env.local` automatically. Set valid Midtrans sandbox keys before testing payments; replace credentials and review the deployment configuration before production use.

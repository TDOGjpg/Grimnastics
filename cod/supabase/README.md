# Forum admin code setup

The forum remains account-free. Admin actions are checked by the `forum-admin` Supabase Edge Function; the code is never shipped in the site's JavaScript. The admin code stays in memory in the current browser tab and is sent only to that function over HTTPS.

## One-time deployment

1. Install and sign in to the Supabase CLI, then link this folder to project `tdkscvugebioxpeqoeut`.
2. Set a long, unique admin passphrase as a Supabase Function secret:

   ```sh
   supabase secrets set FORUM_ADMIN_CODE='replace-with-a-long-random-secret'
   ```

3. Deploy the function:

   ```sh
   supabase functions deploy forum-admin
   ```

The deployed function uses Supabase's `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` environment values. Never put either service-role credentials or the admin passphrase in the site files.

Open the forum and enter the passphrase in the **ADMIN ACCESS** box. Admin tools unlock for that browser tab. Other visitors continue using the forum anonymously and cannot perform admin moderation through the browser API.

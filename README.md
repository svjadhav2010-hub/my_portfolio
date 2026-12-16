# Portfolio setup

1. Create a new Supabase project.
2. SQL Editor: run `supabase.sql`.
3. Authentication > Users > Add user (your email and a strong password, auto confirm).
4. Run the last (commented) line of `supabase.sql` to make that user the admin.
5. Authentication > Sign In / Providers: turn off "Allow new users to sign up".
6. Put the project URL and anon key in `config.js`. Never use the service_role key.
7. Push this folder to a new GitHub repo and import it in Vercel (no build step).
8. Open `/admin.html`, sign in, check the content and press **Save changes**.

Notes
- Before the first Save the site shows `content.js`.
- Uploaded files are public. Don't upload anything showing date of birth, marks cards or ID numbers.
- Removing an entry does not delete its uploaded file; delete it in Supabase Storage.
- Free Supabase projects pause after inactivity. The site then shows `content.js`, so use
  "Download content.js" now and then and commit it.

## Security
- Run `supabase.sql` again after any update (it is safe to repeat). It adds the contact form limits.
- In Supabase, turn off new user sign-ups, and use a long, unique admin password.
- Turn on two-factor login for GitHub, Vercel, Supabase and your domain account.
- `vercel.json` sets a Content Security Policy. If you add a new outside script, font or service, allow it there.
- `.vercelignore` keeps the README, manual and SQL file off the live site.

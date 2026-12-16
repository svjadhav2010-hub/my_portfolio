# Admin panel manual

## Open and sign in
Go to `https://your-site.vercel.app/admin.html` and sign in with the email and password of the user you
created in Supabase (see README.md). No link to this page appears on the public site.

If it says **Supabase is not connected**, `config.js` is empty. You can still edit and press
**Download content.js**, replace the file in your project and redeploy.

## The buttons
| Button | What it does |
|---|---|
| Save changes | Publishes your edits. Nothing changes on the site until you press it. |
| Download content.js | Backup of everything you see in the panel. |
| View site | Opens the public page in a new tab. Refresh it after saving. |
| Sign out | Do this on shared computers. |

## Editing
1. Pick a tab.
2. Change the fields.
3. In lists, use **Move up / Move down** to reorder, **Hidden** to take an entry off the site without losing it, **Add entry** for a new one.
4. Press **Save changes**.

| Tab | Controls |
|---|---|
| profile | Name, headline, intro, about, quote, contact details, links, photo, resume |
| stats | The blue number strip |
| skills | One card per group; separate items with commas |
| experience | Jobs and internships |
| projects | Cards with screenshot, description, tags, live and code links |
| achievements | Competition and sports results |
| certificates | Certificate cards |
| activities | Photo cards under Leadership and activities |
| education | Degree and school |
| messages | What visitors sent through the contact form (delete here) |

## Numbers that update themselves
Type these in a **stats value** or any **text** field:

| Type | Shows |
|---|---|
| `{projects}` | Number of visible projects |
| `{certificates}` | Number of visible certificates |
| `{internships}` | Visible experience entries with "Intern" in the title |
| `{years}` | Current year minus **codingSince**, with a + |
| `{cgpa}` | The **cgpa** field in profile |
| `{gradYear}` | The **gradYear** field in profile |

So after a new semester, change **cgpa** once and it updates everywhere on the site.
The counts need no editing. The resume PDF is separate: update and re-upload it yourself.

To add a LeetCode number: stats > Add entry, value `150+` (your real count), label `LeetCode problems`.
This one is typed by hand.

## Photos and files
- Use the file button under **photo**, **image** or **resume**, wait for the upload, then **Save changes**.
- Project screenshots look best at 16:10. A transparent PNG or WebP suits the profile photo.
- Uploads are public. Never upload marks cards, ID cards or anything showing your date of birth.
- Keep files small (under about 500 KB for images).

## Links
Links must start with `https://` (or be an existing `assets/...` file). Others are not shown.
**whatsapp** is digits only with country code, e.g. `919146531857`. Empty it to remove the chat button.

## If something goes wrong
| Message or problem | Fix |
|---|---|
| This account is not an admin | Run the last line of `supabase.sql` with your email |
| Not saved / permission denied | Run `supabase.sql` again |
| Upload failed | Same as above; check you are signed in |
| Site shows old content | Press Save, then hard refresh. Free Supabase projects pause when idle: resume it in the dashboard |
| Forgot password | Supabase > Authentication > Users > reset or recreate the user (re-run the admin line if recreated) |

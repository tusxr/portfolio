# Tusar's portfolio

A Next.js site with its own editor at `/admin`. Content, images, videos and login live in Supabase. Hosting is on Vercel. All of it fits the free plans.

Until Supabase is connected, the site shows sample content and `/admin` shows the setup steps.

## 1. Set up Supabase (once)

1. In the **Tusar Portfolio** organization, create a project called `tusar-portfolio` on the Free plan. Choose a database password and keep it somewhere safe.
2. Open **Authentication > Users > Add user > Create new user**. Enter your email and a strong password, and tick **Auto Confirm User**. This is your `/admin` login.
3. Open **SQL Editor**, paste all of [`supabase/setup.sql`](supabase/setup.sql) and press **Run**. It should end with "Done. You can sign in at /admin."
4. Recommended: in the **Authentication** sign-in settings, turn off new user sign-ups. Other accounts cannot edit your site either way.

## 2. Run it on your computer

1. Copy `.env.example` to a new file called `.env.local`.
2. Fill in the project URL and the **publishable** key from the project's **Connect** button. Never use the secret or `service_role` key.
3. Start the site:

```
npm run dev
```

Open http://localhost:3000, and http://localhost:3000/admin to sign in.

## 3. Put it online

1. Make a free Vercel account (the Hobby plan, which is for personal, non-commercial sites).
2. In this folder, run:

```
npx vercel
```

3. In the Vercel project, open **Settings > Environment Variables** and add the two values from `.env.local`.
4. Publish it:

```
npx vercel --prod
```

After that, edits in `/admin` appear on the live site straight away. You only publish again when the code changes.

If you add your own domain, also set `NEXT_PUBLIC_SITE_URL` to it, then publish again.

## Using /admin

- **Save draft** keeps an item hidden. **Publish** shows it. Sections with nothing published stay hidden.
- Bio, highlights and write-ups accept `**bold**` and `[links](https://example.com)`. Write-ups also accept `## Headings` and `- lists`.
- When you upload a photo, logo, banner or cover, a window lets you choose which part to use. Press **Crop** to change it later, or to crop an image in a project's gallery.
- Large photos are made smaller before they upload.
- Videos: upload short clips up to 50 MB, or paste a YouTube or Vimeo link. Use links for longer videos. An unlisted YouTube video works.
- Contact messages arrive under **Messages**. They are not sent to your email.
- The commit chart appears once you add your GitHub username under **Profile**.

## Free plan limits

- Supabase includes about 1 GB of files and 50 MB per file. **Files** in `/admin` shows how much you have used. Uploaded videos also use up the monthly download allowance, which is another reason to prefer YouTube.
- Supabase pauses free projects that sit unused for about a week. `vercel.json` makes one small request a day to avoid that. If it does pause, the live site keeps showing its saved pages, but `/admin` and the contact form stop until you press **Restore** in Supabase.

## If you forget your password

In the Supabase **SQL Editor**, put in your own email and new password, then run:

```sql
update auth.users
set encrypted_password = extensions.crypt('your new password', extensions.gen_salt('bf'))
where email = 'you@example.com';
```

Clear the editor afterwards so the password is not left in a saved query.

## Where things are

| Folder | What is in it |
| --- | --- |
| `app/(site)` | The public pages |
| `app/admin` | The editor and everything it can save |
| `components` | Parts of the pages, such as the snow, chart, dock and search |
| `lib/schema.ts` | The fields each form has, and their checks |
| `lib/sample.ts` | The sample content shown before Supabase is connected |
| `supabase/setup.sql` | Tables, access rules and file storage |
| `public` | The mountain scenes. The banner uses the four layer files of each one |

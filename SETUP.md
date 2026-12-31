# Setup
1. `npx create-next-app@latest letter-app` (choose JavaScript and App Router)
2. `cd letter-app && npm install @supabase/supabase-js`
3. In Supabase, create a project and run `schema.sql` in the SQL Editor.
4. Copy `page.js` to `app/page.js` and `route.js` to `app/api/letters/route.js`
   (with a `src` folder, use `src/app/`).
5. Create `.env.local`:

       SUPABASE_URL=your-project-url
       SUPABASE_SECRET_KEY=your-secret-key

6. `npm run dev`, open http://localhost:3000 and save a test letter.

Letters are not sent or encrypted yet. Don't open the site to others yet.

# Heritage Learning Hub

A starter implementation for the Unified Mentor internship brief. Open this folder in VS Code. Press Ctrl+Shift+V while reading this file for a formatted preview.

## Updating an existing local installation

Stop the old server with Ctrl+C. Run npm.cmd start from the updated folder, then refresh Chrome with Ctrl+Shift+R. Leave data/ intact. On startup the server adds the new lessons once. Run one local instance only. A fresh install has 30 lessons and 90 quiz questions. To add your own, open Studio or Admin, choose New lesson, then Add question for each additional item. Select the correct option for every question, submit and review in Admin. Each lesson supports 1 to 10 questions.

## 1. See your first page

1. Open VS Code. Choose File → Open Folder and select **heritage-hub**. You should see package.json directly in Explorer.
2. Select Terminal → New Terminal. The terminal is the box where you type commands. Use PowerShell. Run each line separately.

```powershell
node -v
npm.cmd -v
git --version
```

A version number means the tool is installed. This copy was tested on Windows with Node 26. If using another computer install [Node.js](https://nodejs.org/), [Git](https://git-scm.com/) and [VS Code](https://code.visualstudio.com/) first. Reopen VS Code. On a fresh download only, run `npm.cmd ci` to install the exact packages in package-lock.json. Dependencies are already installed in the prepared working folder.

3. Run the following command. It builds the browser bundle and starts the server.

```powershell
npm.cmd start
```

4. Wait for “Heritage Hub ready on port 3000”. Open [the local website](http://127.0.0.1:3000). Leave this terminal running. Don't open index.html directly or use Live Server. The browser needs the Express server to handle requests.
5. Select Explore, filter by Gujarat and open Garba. Follow the source and film links. Create a student account with Sign in → Create account. Use a unique practice password of at least 10 characters. Open the lesson again, download its PDF and take its quiz. Open My progress. Refresh to see the saved best score.
6. Press Ctrl+C in the terminal to stop the server. If asked whether to terminate the batch job type Y and press Enter.

## 2. Create the first administrator

Already registered locally? Stop the server with Ctrl+C. Run `node admin.js`, enter the existing account email, verify the displayed identity and type YES. Restart with `npm.cmd start` and sign in again. Only use this command on your own development database.

Public registration creates students. The first administrator needs an invitation. Stop the app first. In PowerShell run these three lines. The first generates a private, temporary code and the second copies it to your clipboard.

```powershell
$env:ADMIN_CODE = node -p "require('crypto').randomBytes(32).toString('hex')"
Set-Clipboard -Value $env:ADMIN_CODE
npm.cmd start
```

Sign out. Select Sign in → Create account. Use a **different email**. Expand Administrator invitation and paste the code with Ctrl+V. Register. You should see Admin. An empty invitation creates a student. An incorrect code blocks registration. Never share this code or include it in a screenshot. Once successful stop with Ctrl+C and run

```powershell
Remove-Item Env:ADMIN_CODE
Set-Clipboard -Value 'cleared'
npm.cmd start
```

The admin remains in the local database. For a teacher, register a third account and sign out. Sign in as admin, open Admin → Users & categories and change that account to teacher after verifying who owns it. Refresh any already-open tabs after a role change.

## 3. Practice a complete review

As a teacher, select Studio → Edit. Improve a classroom activity, keep the source and submit. Check that the published lesson still shows the original. As admin, expand the pending revision, verify the source, media permissions, text and quiz key, then approve. Refresh the student's page to see the change. For a completely new lesson use New lesson. Image links must point directly to a permitted HTTPS image. Alternatively use one of the four decorative motifs. The eight original topics display a credited local photograph when the default motif and source are unchanged. Video links open in a separate tab. Delete removes associated scores and drafts permanently. A category must be unused before removal.

## 4. Learn how to build each layer

Use the existing files as worked examples. Work through one exercise at a time. Press Ctrl+S to save. For JavaScript changes stop and restart the server, then refresh. CSS only needs a refresh.

| Order | File and purpose | Small exercise |
|---|---|---|
|1|package.json names the libraries and commands. npm is the tool that installs and runs them.|Find start, prestart and build. Follow the output path to public/app.js. That file is machine-generated.|
|2|public/index.html provides an empty root element. React fills it with components, which are functions that return pieces of a page.|Find createRoot at the bottom of app.jsx. Change the Explore lessons button text in App and verify it in the browser.|
|3|public/style.css defines the appearance. art.jsx draws the original illustrations with SVG shapes.|Change the hero background and undo with Ctrl+Z. Resize the window and inspect the grid rules.|
|4|app.jsx handles links, forms and search. A hash like #lesson/1 identifies the screen and lesson.|Find Library. Add l.category to the searchable text and try searching Monument.|
|5|server.js runs Express. An API is the set of URLs that the browser calls to read or change data.|Press F12 → Network → Fetch/XHR. Reload and open home → Response. Find the lesson titles. Observe the quiz request after submitting. Never share cookies or passwords.|
|6|init creates PostgreSQL tables. seed.js supplies the first four lessons and collection.js supplies another four. atlas.js adds 22 more. PGlite saves local data in data/.|Trace one lesson from seed.js through /api/home into Library. Use the admin form for later changes. Changing the seed won't overwrite a running database.|
|7|test.js exercises the server in a separate temporary database.|Run `npm.cmd test`. Expect one passing workflow. Change a test expectation locally, read the failure, undo and rerun.|

To reproduce the setup from an empty practice directory, run `npm.cmd init -y`, then `npm.cmd install express helmet express-rate-limit react react-dom esbuild pdfkit pg @electric-sql/pglite prettier`. Copy the scripts section of this project's package.json. Create public/index.html and a minimal app.jsx rendering a heading, then run `npm.cmd run build`. Start server.js with express.static, init and /api/home. Add the catalogue, authentication, progress, teacher drafts and review endpoints in that order. Use the working project beside your practice directory to compare each feature. Keep the working copy intact.

### Trace one quiz answer

React sends a lesson ID and option number to POST /api/quiz. Express finds the account through a session cookie, reads the correct answer from PostgreSQL and compares it with the choice. The progress table retains the best score for the current quiz length and records the previous score when length changes. React displays the current attempt and reloads the best score. Signing out removes the session. Hiding the Admin link is only a visual convenience. The server checks the role on every protected action.

## 5. Put the source on GitHub

Skip this section if you already have a GitHub remote. Check with git remote -v.

Only share your own work and follow your internship's rules on AI assistance. Review and understand the changes first. Stop the app and run these commands from the project folder.

```powershell
git init
git add .
git status
```

Check that data/, node_modules/, .env files, credentials and public/app.js are absent from staged files. The .gitignore file excludes them. Then run

```powershell
git commit -m "Build Heritage Learning Hub"
git branch -M main
```

If Git requests your identity, configure `git config user.name "Your Name"` and `git config user.email "your GitHub email"` with your details and retry the commit. On GitHub create an empty private repository called heritage-hub without a README. Replace YOUR_USERNAME below. Sign in through the Git prompt.

```powershell
git remote add origin https://github.com/YOUR_USERNAME/heritage-hub.git
git push -u origin main
```

## 6. Deploy on Render

This uses one web service for the frontend and backend plus a separate PostgreSQL database. Review pricing before provisioning. [Free plans](https://render.com/docs/free) can sleep after 15 minutes and free databases expire after 30 days. Pick a persistent database and always-on service if the link needs to remain available during evaluation.

1. Sign in to [Render](https://dashboard.render.com/). Choose New → Postgres. Pick a name and region. Wait until ready. Copy the internal database URL privately. [Database guide](https://render.com/docs/databases)
2. Choose New → Web Service, connect GitHub, grant access to your repository and select main. Choose the same region and Node runtime. Leave Root Directory blank when package.json is at the repository root.
3. Set Build Command to `npm ci && npm run build` and Start Command to `node server.js`. [Express deployment guide](https://render.com/docs/deploy-node-express-app)
4. In Environment add NODE_ENV with value production, DATABASE_URL with your internal URL and ADMIN_CODE with a new long random secret generated in a password manager. Keep these values out of Git. Leave PORT to Render. Set the health check path to /health. Use a single instance during first setup.
5. Create the service. Look at Logs, wait for Live and open the HTTPS onrender.com address. Local accounts and edits stay on your computer. The hosted database starts with 30 initial lessons.
6. Register the production administrator using the new invitation. Remove ADMIN_CODE in Render and redeploy. Sign in again to verify. Create and promote teachers only after checking their identity.
7. Test from a private window on another device. Complete a quiz, download a PDF, reload after redeployment and verify the score persists. Check source and film links. Use Chrome DevTools Lighthouse on the hosted homepage, record load times on mobile and desktop and compare with the three-second goal. Record cold starts separately. Do not claim availability or performance without measurements.
8. For updates use git add, review git status, commit and push again. Check the deployment logs. Back up PostgreSQL before schema changes. A code rollback does not undo database changes.

## Troubleshooting and submission

- Missing package.json means the wrong folder is open. Check `Get-Location` and `Get-ChildItem`.
- If PowerShell blocks npm.ps1 use npm.cmd as shown.
- EADDRINUSE means another server is using that port. Stop the previous terminal before restarting. Run only one server against the local data folder.
- If deployment fails, check that the build generated public/app.js and the database URL belongs to the same region. Never paste secret values into support messages.
- Submit the tested HTTPS link, repository access, PRD.md, WIREFRAMES.md and screenshots of student, teacher and admin workflows. Record a short demo if requested. Avoid exposing credentials or user records.
- Before accepting real student data, arrange a privacy and security review, account verification and recovery, backups, monitoring and appropriate institutional approval. This version is for an internship demonstration.


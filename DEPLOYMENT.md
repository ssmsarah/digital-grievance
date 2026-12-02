# Deploying to Vercel

The website and the API run as **one Vercel project**: the React app is served as static files and
the Express API runs as a serverless function (`api/index.js`). Because both live on the same
address, login cookies and `/api` calls work with no extra configuration.

Uploaded photos and documents are stored **in MongoDB** on Vercel (it has no permanent disk).

## 1. MongoDB Atlas (database)
1. Create a free cluster at <https://cloud.mongodb.com>.
2. **Database Access**: create a user with a password.
3. **Network Access**: add `0.0.0.0/0`. Vercel's IP addresses change, so a fixed list won't work.
4. **Connect > Drivers**: copy the connection string, e.g.
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/digital_grievance`
   (put the database name `digital_grievance` before the `?`).

## 2. Create the admin account (once, from your computer)
In `server/.env`, set `MONGO_URI` to the Atlas string and choose your own `ADMIN_PASSWORD`, then:

```powershell
cd server
npm run seed
```

The admin email is `ADMIN_EMAIL` (default `admin@portal.gov`).
Keep `.env` private; it is already in `.gitignore`.

## 3. Deploy on Vercel
1. Push this repository to GitHub.
2. At <https://vercel.com/new>, import the repository. **Leave the Root Directory as the repo root and
   the framework preset as "Other"**. `vercel.json` already contains the install and build commands.
3. Under **Environment Variables** add:

   | Name | Value |
   |---|---|
   | `MONGO_URI` | the Atlas connection string |
   | `JWT_SECRET` | a long random string (e.g. `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |

   Do **not** set `CLIENT_URL` (not needed when everything is on one address).
4. Click **Deploy**.

## 4. Check it works
- Open `https://<your-project>.vercel.app/api/health`. You should see `{"success":true,"status":"ok"}`.
  If you see "Server is not configured", an environment variable is missing; add it and redeploy.
- Sign up, file a grievance with a photo, then log in at `/admin/login` to review it.

## Limits to know about
- **Uploads are capped at 4 MB per image and 2 MB per document** (Vercel rejects requests over 4.5 MB).
- Files are stored in your Atlas database; the free tier has 512 MB.
- The login rate limit is kept in memory, so on serverless it is per running instance, not global.
- There is no password-reset email yet.
- Maps use OpenStreetMap's free servers, which suit a portfolio but not heavy traffic.

## Running locally
Nothing changes: run `npm run dev` in `server/` and in `client/`. Uploads go to `server/uploads/`.
To test the database-backed uploads locally, set `UPLOAD_STORAGE=mongo` in `server/.env`.

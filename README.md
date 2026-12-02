# Digital Grievance & Notice Board System

A full-stack web portal where citizens report local problems, follow each case from **Pending** to **Resolved**, and stay informed through official notices and job listings. An admin panel lets staff review grievances, post updates and manage content. Citizens can also share an issue on a public **community board**, where neighbours back it with a "Me too" vote.

**Live demo:** https://digital-grievance.vercel.app

> This is a demo project and is not an official government service.

![Home page](docs/screenshots/home.png)

## Features

**For citizens**
- Sign up and log in securely (password hashing, httpOnly session cookie)
- File a grievance with a category, description, priority, photo and a pin on an interactive map
- Track every grievance on a status timeline, with remarks from the office at each step
- Edit or withdraw a grievance while it is still Pending
- Read notices and job listings, and save the ones you want to keep
- In-app notifications, with preferences for what to be told about
- Edit your profile and change your password (this signs out your other sessions)

**Community board**
- Citizens can ask to make a grievance public; an admin approves it before it appears
- Neighbours tap **Me too** instead of filing a duplicate; issues are sorted by support
- A public map shows where issues are. Names, contact details and exact locations are never shown (positions are rounded to about 1 km)
- Corruption and police grievances can never be made public

**For admins**
- Dashboard with totals by status, grievances by category and most viewed notices
- Review, filter and search every grievance; change status and priority; send a remark to the citizen
- Approve or decline community-board requests
- Create, edit and delete notices (with an image) and job listings (with up to two documents)

**For visitors who are not logged in**
- A home page that explains how to submit a grievance, with short previews of the latest notices and open jobs. Full details need a free account.

![Community board](docs/screenshots/community.png)

| Filing a grievance | Tracking a grievance |
|---|---|
| ![Grievance form](docs/screenshots/grievance-form.png) | ![Tracking a grievance](docs/screenshots/track-grievance.png) |

![Admin dashboard](docs/screenshots/admin-dashboard.png)

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React 19, React Router, Vite, Tailwind CSS 4, Leaflet (OpenStreetMap) |
| Backend | Node.js, Express 4, Mongoose |
| Database | MongoDB (Atlas) |
| Security | bcrypt password hashing, JWT in an httpOnly cookie, Helmet, rate-limited login, express-validator input checks, upload type and size limits |
| Hosting | Vercel (static site + serverless API) |

## How it fits together

```
client/   React single-page app (Vite)
server/   Express API: routes -> controllers -> Mongoose models
api/      Vercel entry point that runs the Express app as a serverless function
docs/     Screenshots used in this README
```

- The browser always calls relative `/api/...` and `/uploads/...` URLs. In development Vite proxies them to the Express server; on Vercel one rewrite sends them to the serverless function. Either way the site and API share one origin, so the login cookie needs no CORS setup.
- Uploaded photos and documents are saved to `server/uploads/` locally. On Vercel, which has no permanent disk, they are stored in MongoDB and served from the same `/uploads/...` URLs.

## Run it locally

You need **Node.js 20.19 or newer** and a MongoDB database (a free [Atlas](https://www.mongodb.com/atlas) cluster, or a local MongoDB).

```bash
git clone https://github.com/ssmsarah/digital-grievance.git
cd digital-grievance
```

**1. Server**

```bash
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

Edit `.env`:

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign login tokens |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The admin account created by the seed script. Choose your own password |
| `PORT` | API port (default 5000) |
| `CLIENT_URL` | Only needed if the site is served from a different address than the API |
| `UPLOAD_STORAGE` | Set to `mongo` to keep uploads in the database instead of `server/uploads/` |

```bash
npm run seed              # creates the admin account (safe to run again)
npm run dev               # API on http://localhost:5000
```

**2. Client** (in a second terminal)

```bash
cd client
npm install
npm run dev               # site on http://localhost:5173
```

Open <http://localhost:5173>. Citizens sign up on the site; the admin logs in at `/admin/login` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

## Deploy

The project deploys to Vercel as a single project. Follow the step-by-step guide in [DEPLOYMENT.md](DEPLOYMENT.md).

## API overview

| Route | What it does |
|---|---|
| `/api/auth` | Sign up, log in (citizen and admin), log out, profile, change password |
| `/api/grievances` | Citizens create, edit, withdraw and view their grievances; admins list, update status and decide on public requests |
| `/api/community` | Public list, map and detail of approved issues; "Me too" voting |
| `/api/notices`, `/api/jobs` | Browse and search (login required); admins manage them |
| `/api/saved`, `/api/notifications` | Saved notices and jobs; notifications and preferences |
| `/api/public/home` | Short previews and totals for the logged-out home page |
| `/api/carousel` | Home-page slides (admin management; not currently shown on the home page) |
| `/api/check` | Email and username availability |

## Known limitations

- There is no password-reset email yet; a forgotten password needs admin help.
- Uploads are limited to 4 MB per image and 2 MB per document, because of Vercel's request size limit.
- The login rate limit is held in memory, so on serverless hosting it applies per running instance.
- Maps and address search use OpenStreetMap's free public servers, which suit a demo but not heavy traffic.
- `/proto` is a separate admin-panel design prototype that runs on sample data only.

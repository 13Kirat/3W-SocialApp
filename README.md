# Social: a mini social post app

3W Full Stack Internship, Task 1. Users sign up, post text and/or images, browse
a public feed, and like and comment. The layout is inspired by the TaskPlanet
social page.

| Folder | What it is | Stack |
| --- | --- | --- |
| [`backend/`](backend) | REST API | Node.js, Express, MongoDB (Mongoose), JWT |
| [`web/`](web) | Web app | React, Vite, Material UI |
| [`mobile/`](mobile) | Android/iOS app | React Native CLI |

## Features

- Email and password signup and login (bcrypt hashes, JWT sessions)
- Posts with text, an image, or both
- Public feed with username, content, like and comment counts
- Likes and comments that appear instantly, storing the usernames involved
- Cursor pagination with infinite scroll
- Filters (Following, Most Liked, Most Commented, My Posts) and search
- Follow users, share posts, delete your own posts
- Dark and light themes, responsive layout

## Run locally

Requires Node 22+. No database install is needed for development.

```bash
# Terminal 1: API on http://localhost:5000 with a temporary in-memory MongoDB
cd backend
npm install
npm run dev:memory

# Terminal 2: web app on http://localhost:5173
cd web
npm install
npm run dev
```

Optional demo data: `npm run seed` in `backend/` (logins are listed in
[`scripts/seed.js`](backend/scripts/seed.js)). To keep data between restarts, copy
`backend/.env.example` to `backend/.env`, set `MONGODB_URI`, and use `npm run dev`.

For the mobile app see [`mobile/README.md`](mobile/README.md).

## Tests

`npm test` in `backend/` (API tests on a real MongoDB engine) and in `mobile/`.

## Deploy

1. **MongoDB Atlas**: create a free cluster and a database user, allow access from
   `0.0.0.0/0` (Render's free plan has no fixed IP), and copy the connection string.
2. **Render** (backend): New > Blueprint, pick this repo ([`render.yaml`](render.yaml)),
   and set `MONGODB_URI`. `JWT_SECRET` is generated for you.
3. **Vercel** (web): import the repo, set the root directory to `web`, and add
   `VITE_API_URL=https://<your-service>.onrender.com`.
4. In Render set `CLIENT_ORIGIN=https://<your-app>.vercel.app` and redeploy.

Render's free plan sleeps when idle, so the first request can take up to a minute.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup`, `/api/auth/login` | Create account, log in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/posts?sort=&filter=&q=&cursor=&limit=` | Paginated feed |
| POST | `/api/posts` | Create post (`text`, `image`) |
| DELETE | `/api/posts/:id` | Delete own post |
| GET | `/api/posts/:id/image` | Post image |
| PUT, DELETE | `/api/posts/:id/like` | Like, unlike |
| GET | `/api/posts/:id/likes` | Usernames who liked |
| GET, POST | `/api/posts/:id/comments` | List, add comments |
| PUT, DELETE | `/api/users/:id/follow` | Follow, unfollow |

## Design notes

- **Two collections only:** `users` and `posts`. Likes and comments are embedded in
  the post, with stored counters so "most liked/commented" can use an index.
- **Images** are resized on the device (up to 1280 px, 3 MB limit) and stored in the
  post document. They are excluded from feed queries and served from their own
  cached URL, so no extra storage service is needed. A larger product would move
  them to object storage.
- **Pagination** seeks from a cursor instead of using `skip`, so deep pages stay fast.
- **Scale limit:** embedded likes and comments are bounded by MongoDB's 16 MB
  document size, which is ample here.

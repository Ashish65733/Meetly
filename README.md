# Meetly

[![Live demo](https://img.shields.io/badge/Live-Demo-7c3aed)](https://meetly-vc.vercel.app/) [![React](https://img.shields.io/badge/React-19-087ea4)](https://react.dev/) [![Vite](https://img.shields.io/badge/Vite-8-646cff)](https://vite.dev/) [![Express](https://img.shields.io/badge/Express-5-000000)](https://expressjs.com/) [![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101)](https://socket.io/) [![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47a248)](https://www.mongodb.com/)

A Zoom-style video conferencing app built with the MERN stack, WebRTC and Socket.IO. Host a meeting, share the link, and talk face to face in the browser with camera, microphone, screen sharing and chat.

**Live demo:** https://meetly-vc.vercel.app

> The backend runs on free hosting, which sleeps when nobody uses it. If the app shows "Starting the server…", wait up to a minute and it continues by itself.

## Features

- **Video meetings for up to 6 people.** Camera, microphone, screen sharing and in-meeting chat.
- **Responsive video layout.** Tiles adapt to 1 to 6 participants on desktop and on phones.
- **Real meeting rules.** Only live meetings can be joined, only signed-in users can host, and the host leaving ends the meeting for everyone.
- **Waiting room.** Guests wait until the host admits or declines them.
- **Scheduling.** Plan a meeting with a title and time, edit or cancel it, copy the link, and add it to Google Calendar or download an `.ics` file.
- **Dashboard.** Start or join a meeting, see upcoming meetings and recent activity.
- **History.** Search your past meetings and export them as CSV.
- **Accounts.** Register and sign in, edit your profile, change your password or delete your account.
- **Settings.** Choose whether your camera and microphone start on or off.
- **Local time everywhere.** Times show in each viewer's own browser time zone.
- **Cold-start friendly.** A "starting the server" screen covers the wait while a sleeping free host wakes up.

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Axios |
| Real-time | WebRTC (peer to peer media), Socket.IO (signalling and chat) |
| Backend | Node.js, Express 5, Socket.IO |
| Database | MongoDB with Mongoose |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## How it works

- **Media goes directly between browsers.** Each person connects to every other person (a mesh), which is why a meeting is limited to 6 people.
- **The server only handles signalling.** Socket.IO carries the WebRTC offers, answers and ICE candidates, the chat messages and the waiting-room requests. It runs inside the same Express server as the API, so there is one backend to deploy.
- **Meeting lifecycle.**
  1. A signed-in user creates a meeting. It is `pending` and has a code like `abc-def-ghj`.
  2. The meeting goes `live` when the host enters it. From then on others can join.
  3. It becomes `ended` when the host leaves, is cancelled, or expires. An ended code can never be used again.
- **Expiry.** A meeting whose host never shows up closes 30 minutes after it was created, or after its scheduled time for a scheduled meeting.
- **Waiting room.** Guests (people who are not signed in) wait for the host to admit them. Signed-in users join directly. This is controlled by `WAITING_ROOM_FOR` in `backend/src/controllers/socketManager.js`.
- **Limits.** 6 participants in a meeting, 20 people waiting, and 50 upcoming scheduled meetings per host.
- **Authentication.** Signing in returns a random token that is stored on the user and sent as `Authorization: Bearer <token>`.

## Project structure

```
meetly/
├── backend/
│   ├── server.js                 # starts the HTTP + Socket.IO server
│   └── src/
│       ├── app.js                # Express app, routes, /api/health
│       ├── config/               # env config, database connection
│       ├── controllers/          # user, room and socket handlers
│       ├── middleware/           # requireAuth / optionalAuth
│       ├── models/               # User, Meeting (history), Room
│       ├── routes/               # /api/user and /api/rooms
│       └── services/             # room rules and the live-room registry
└── frontend/
    └── src/
        ├── api/                  # Axios client and API calls
        ├── components/           # UI (meeting, dashboard, schedule, about...)
        ├── config/               # nav, author info, WebRTC settings
        ├── contexts/             # auth and backend-status providers
        ├── hooks/                # media, peers, socket, chat, session...
        ├── pages/                # one file per page
        └── utils/                # time, calendar, layout helpers
```

## Getting started

### Prerequisites

- A current Node.js LTS (20.19 or newer, 22 recommended) and npm
- A MongoDB database: local, or a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas)

### 1. Clone and install

```bash
git clone https://github.com/Ashish65733/Meetly.git
cd Meetly

cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure the environment

Copy each `.env.example` and fill in the values.

**`backend/.env`**

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URI` | yes | MongoDB connection string, with the database name at the end |
| `PORT` | no | Defaults to `3000`. Hosts like Render set it for you |

**`frontend/.env.local`**

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | yes | Backend address. It must end in `/api`, for example `http://localhost:3000/api` |
| `VITE_SOCKET_URL` | no | Only if the Socket.IO server is on a different host from the API. By default it is worked out from `VITE_API_BASE_URL` |

Everything in the frontend `.env` ends up in the browser bundle, so never put secrets there.

### 3. Run it

```bash
# terminal 1
cd backend
npm run dev        # http://localhost:3000

# terminal 2
cd frontend
npm run dev        # http://localhost:5173
```

To try a meeting alone, open the app in two browser windows (one normal, one private) and sign in as two different users.

### Scripts

| Where | Command | What it does |
| --- | --- | --- |
| backend | `npm run dev` | Start with auto-restart (nodemon) |
| backend | `npm start` | Start for production |
| frontend | `npm run dev` | Vite dev server |
| frontend | `npm run build` | Production build into `dist/` |
| frontend | `npm run preview` | Serve the production build locally |
| frontend | `npm run lint` | Run ESLint |

## API overview

All routes are under `/api`. "Auth" means a signed-in user (Bearer token).

**Health**

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | no | `{ ok, ready }`. `ready` is true once the database is connected |

**Users** (`/api/user`)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/register` | no | Create an account |
| POST | `/login` | no | Sign in, returns a token |
| POST | `/logout` | yes | Sign out |
| GET | `/me` | yes | Current user |
| PATCH | `/me` | yes | Update display name |
| DELETE | `/me` | yes | Delete account (needs password) |
| POST | `/change-password` | yes | Change password |
| POST | `/add-to-activity` | yes | Record a meeting in history |
| GET | `/get-all-activity` | yes | List meeting history |

**Rooms** (`/api/rooms`)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/` | yes | Create a meeting, optionally with `title` and `scheduledFor` |
| GET | `/scheduled` | yes | Your upcoming scheduled meetings |
| GET | `/:code` | optional | Can this meeting be joined? Returns state, title and schedule |
| PATCH | `/:code` | host | Edit title or time before it starts |
| DELETE | `/:code` | host | Cancel a meeting that has not started |

**Socket.IO events**

| Direction | Event | Purpose |
| --- | --- | --- |
| client to server | `join-call` | Enter a meeting (or the waiting room) |
| client to server | `admit-guest`, `decline-guest` | Host answers a waiting guest |
| client to server | `signal` | WebRTC offer, answer or ICE candidate for one peer |
| client to server | `chat-message` | Send a chat message |
| client to server | `leave-call` | Leave the meeting |
| server to client | `user-joined`, `user-left` | Someone entered or left |
| server to client | `join-request`, `request-cancelled` | A guest is waiting, or gave up (host only) |
| server to client | `waiting:admitted`, `join-declined` | Result for a waiting guest |
| server to client | `meeting-ended` | The host ended the meeting |

## Deployment

The app is split into three free services.

1. **Database: MongoDB Atlas.** Create a free cluster and a database user. Under Network Access allow `0.0.0.0/0`, because Render's free tier has no fixed IP. Copy the connection string as `MONGO_URI`.
2. **Backend: Render (Web Service).** Root directory `backend`, build command `npm install`, start command `npm start`. Add the `MONGO_URI` environment variable. Check `https://<your-service>.onrender.com/api/health`.
3. **Frontend: Vercel.** Root directory `frontend`. Add `VITE_API_BASE_URL=https://<your-service>.onrender.com/api` and deploy. `frontend/vercel.json` rewrites every path to `index.html` so refreshes and direct links work.

The backend needs a host that keeps a Node process running. Socket.IO cannot run on Vercel's serverless functions.

## Known limitations

- **No TURN relay yet.** Calls use Google's free STUN server only, so people on very strict networks (some mobile data or office networks) may not connect. Adding a TURN service fixes this.
- **Free hosting sleeps.** The first request after a quiet period can take about a minute, and a server restart ends live meetings.
- **One server instance.** Live rooms are kept in the server's memory, so the backend cannot be scaled across several instances as it is.
- **Mesh calls.** Every participant sends video to every other participant, so quality drops on weak connections as the meeting grows. That is why the limit is 6.
- **CORS is open** to all origins. Restrict it to your frontend URL for production use.

## Author

**Ashish Vanakar**, final-year B.E. Computer Engineering student at LDRP Institute of Technology and Research, Gandhinagar.

- GitHub: [@Ashish65733](https://github.com/Ashish65733)
- Project repository: https://github.com/Ashish65733/Meetly

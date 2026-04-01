# MERN Realtime Chat App

Full-stack real-time chat application built with:

- React + Vite
- Tailwind CSS
- Axios
- Socket.io Client
- Node.js + Express
- MongoDB + Mongoose
- Socket.io
- Google OAuth + GitHub OAuth
- JWT authentication in HTTP-only cookies

## Project Structure

```text
backend/
  app.js
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  sockets/
  utils/
  server.js

frontend/
  src/
    components/
    context/
    hooks/
    pages/
    services/
    utils/
```

## Features

- Google and GitHub OAuth login
- First-login username setup with unique usernames
- JWT-based protected APIs using HTTP-only cookies
- User search by username
- One-to-one chat creation
- Real-time messaging with Socket.io rooms
- Online user tracking
- Typing indicator
- Responsive Tailwind UI

## Backend Environment

Copy `backend/.env.example` to `backend/.env` and fill in:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/mern_realtime_chat
JWT_SECRET=replace_with_a_long_random_secret
FRONTEND_URL=http://localhost:5173

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/auth/github/callback
```

## Frontend Environment

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

## OAuth Setup

### Google OAuth

- Create OAuth credentials in Google Cloud Console.
- Add `http://localhost:5000/auth/google/callback` as an authorized redirect URI.
- Add `http://localhost:5173` as an authorized JavaScript origin if needed.

### GitHub OAuth

- Create an OAuth app in GitHub Developer Settings.
- Set the callback URL to `http://localhost:5000/auth/github/callback`.

## Install Dependencies

Run these from the project root:

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Run the App

Start backend:

```bash
cd backend
npm run dev
```

Start frontend:

```bash
cd frontend
npm run dev
```

Open the frontend at `http://localhost:5173`.

## Run With Docker

This project includes:

- `backend/Dockerfile`
- `frontend/Dockerfile`
- `docker-compose.yml`

Before starting, make sure `backend/.env` exists. The compose file will override:

- `MONGO_URI` to use the MongoDB container
- `FRONTEND_URL` to `http://localhost:8080`

Run everything from the project root:

```bash
docker compose up --build
```

Open the app at `http://localhost:8080`.

The backend API will be available at `http://localhost:5000`.

## Main API Endpoints

### Auth

- `GET /auth/google`
- `GET /auth/github`
- `GET /auth/me`
- `POST /auth/username`
- `POST /auth/logout`

### Users

- `GET /api/users/search?query=username`

### Chats

- `GET /api/chats`
- `POST /api/chats/create`

### Messages

- `GET /api/messages/:chatId`
- `POST /api/messages`

## Socket Events

- `connection`
- `join_chat`
- `send_message`
- `receive_message`
- `typing_start`
- `typing_stop`
- `online_users`

## Notes

- Tokens are stored in HTTP-only cookies, so the frontend never reads JWTs directly.
- Protected REST routes and Socket.io connections both use the same cookie session.
- The frontend redirects new users to username setup if `username` is still empty.

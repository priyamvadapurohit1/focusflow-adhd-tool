# FocusFlow — ADHD-Friendly Organizer

A full-stack productivity app built specifically for people with ADHD. Clean, calm, distraction-free design with everything you need to stay organized.

## Features

- 📋 **Tasks** — Kanban board + list view, subtasks, priorities, due dates, categories
- ⭐ **Habits** — Daily habit tracking with streaks and custom icons
- 💡 **Notes** — Color-coded sticky notes, pinnable, quick capture
- 🎯 **Focus Timer** — Pomodoro timer with session history
- 🏠 **Dashboard** — Daily overview, urgent tasks, quick actions
- 😊 **Mood Tracker** — Quick daily mood check-in

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express |
| Database | **MongoDB + Mongoose** |
| Frontend | React 18 + Vite |
| Styling | Custom CSS (Nunito font) |

## Prerequisites

You need **MongoDB** installed and running on your machine.

### Install MongoDB (Windows)
1. Go to https://www.mongodb.com/try/download/community
2. Download MongoDB Community Server
3. Run the installer (use defaults)
4. MongoDB will run as a Windows service automatically

### Install MongoDB (Mac)
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

## Setup

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Install backend dependencies
npm install

# 3. Install and build frontend
cd client && npm install && npm run build && cd ..

# 4. Start the server
npm start
```

Open **http://localhost:3003**

## Development (hot reload)

```bash
# Terminal 1 — backend
npm start

# Terminal 2 — frontend with hot reload
cd client && npm run dev
# Open http://localhost:5173
```

## Environment Variables (.env)

```
MONGO_URI=mongodb://localhost:27017/adhd-tool
PORT=3003
```

For MongoDB Atlas (cloud): replace MONGO_URI with your Atlas connection string.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET/POST | /api/tasks | List / Create tasks |
| PUT/DELETE | /api/tasks/:id | Update / Delete task |
| PATCH | /api/tasks/:id/subtasks/:subId | Toggle subtask |
| GET/POST | /api/habits | List / Create habits |
| POST | /api/habits/:id/complete | Toggle habit completion |
| GET/POST | /api/notes | List / Create notes |
| GET/POST | /api/focus | Focus sessions |
| GET | /api/stats | Dashboard stats |

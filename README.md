# Real-Time Collaborative Code Editor

A **real-time collaborative code editor** built with **React, Monaco Editor, Socket.IO, and Node.js**.
Multiple users can join the same room and edit code simultaneously with live synchronization.

---

## Features

- ⚡ **Real-time collaborative editing**
- 👥 **Room-based collaboration**
- 🔄 **Instant code synchronization**
- 🧑‍🤝‍🧑 **Live peer count**
- ✨ **Live cursor tracking**
- 🎨 **Monaco Editor (VSCode editor engine)**
- 🚀 **Fast Vite + React frontend**
- 🌐 **Socket.IO powered backend**

---

## Project Structure

```
project-root
│
├── client                # React + Vite frontend
│   ├── src
│   │   ├── pages
│   │   │   ├── RoomEntry.jsx
│   │   │   └── Editor.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server                # Node.js + Socket.IO backend
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## Tech Stack

### Frontend

- React
- Vite
- Monaco Editor
- Socket.IO Client

### Backend

- Node.js
- Express
- Socket.IO
- CORS

---

## Installation

Clone the repository:

```bash
git clone https://github.com/yourusername/collab-editor.git
cd collab-editor
```

---

## Setup Server

Navigate to the server folder:

```bash
cd server
npm install
```

Start the server:

```bash
node server.js
```

Server runs on:

```
http://localhost:3000
```

---

## Setup Client

Open another terminal and navigate to the client folder:

```bash
cd client
npm install
```

Start the frontend:

```bash
npm run dev
```

Client runs on:

```
http://localhost:5173
```

---

## Environment Variables

Inside `client/.env`

```
VITE_SOCKET_URL=http://localhost:3000
```

---

## How It Works

1. A user enters a **Room ID**.
2. The frontend connects to the **Socket.IO server**.
3. Users with the same room ID join the same session.
4. Code updates are broadcast to all users in that room.
5. Cursor positions are shared in real-time.

---

## Socket Events

### Client → Server

```
join_room
code_update
cursor_move
```

### Server → Client

```
code_update
cursor_move
room_peers
```

---

## Future Improvements

- Usernames & colored cursors
- Code execution environment
- File system support
- Chat system
- Operational Transform / CRDT syncing
- Deployment (Docker + VPS)

---

## Author

Arjun Agnihotri

---

## License

MIT License

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  // Join room
  socket.on("join_room", (roomId) => {
    socket.join(roomId);

    const room = io.sockets.adapter.rooms.get(roomId);
    const count = room ? room.size : 0;

    io.to(roomId).emit("room_peers", { count });
  });

  // Code updates
  socket.on("code_update", (data) => {
    socket.to(data.roomId).emit("code_update", data);
  });

  socket.on("cursor_move", (data) => {
    socket.to(data.roomId).emit("cursor_move", data);
  });

  // Handle disconnect
  socket.on("disconnecting", () => {
    socket.rooms.forEach((room) => {
      if (room !== socket.id) {
        const r = io.sockets.adapter.rooms.get(room);
        const count = r ? r.size - 1 : 0;
        io.to(room).emit("room_peers", { count });
      }
    });
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});

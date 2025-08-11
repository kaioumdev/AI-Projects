const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static files from the workspace root
app.use(express.static(path.join(__dirname)));

io.on('connection', (socket) => {
  console.log('a user connected:', socket.id);
  // Let the newly connected client know their id
  socket.emit('you', socket.id.slice(0, 4));

  // Broadcast that a user joined
  socket.broadcast.emit('chat message', {
    user: 'system',
    text: `User ${socket.id.slice(0, 4)} joined`,
    timestamp: Date.now(),
  });

  socket.on('chat message', (msg) => {
    const message = {
      user: socket.id.slice(0, 4),
      text: String(msg).slice(0, 1000),
      timestamp: Date.now(),
    };
    io.emit('chat message', message);
  });

  socket.on('disconnect', () => {
    console.log('user disconnected:', socket.id);
    socket.broadcast.emit('chat message', {
      user: 'system',
      text: `User ${socket.id.slice(0, 4)} left`,
      timestamp: Date.now(),
    });
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
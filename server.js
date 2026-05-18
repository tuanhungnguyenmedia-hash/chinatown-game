import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const rooms = {};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_room', ({ roomId, playerName }) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = {
        players: [],
        gameState: null
      };
    }

    const room = rooms[roomId];
    
    const existingPlayerIndex = room.players.findIndex(p => p.socketId === socket.id);
    if (existingPlayerIndex === -1) {
       room.players.push({
         socketId: socket.id,
         name: playerName,
         id: room.players.length + 1
       });
    }

    socket.roomId = roomId;

    socket.emit('room_joined', { 
      roomPlayers: room.players,
      playerId: room.players[room.players.length - 1].id,
      gameState: room.gameState 
    });

    socket.to(roomId).emit('player_joined', room.players);
  });

  socket.on('update_state', ({ roomId, newState }) => {
    if (rooms[roomId]) {
      rooms[roomId].gameState = newState;
      socket.to(roomId).emit('state_updated', newState);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    const roomId = socket.roomId;
    if (roomId && rooms[roomId]) {
      const room = rooms[roomId];
      room.players = room.players.filter(p => p.socketId !== socket.id);
      socket.to(roomId).emit('player_joined', room.players);
      if (room.players.length === 0) {
        delete rooms[roomId];
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.io Server running on port ${PORT}`);
});

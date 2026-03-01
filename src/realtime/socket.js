const { Server } = require('socket.io');
const { verifyAccessToken } = require('../utils/jwt');

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, { cors: { origin: '*' } });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
    if (!token) return next(new Error('Unauthorized'));
    try {
      const payload = verifyAccessToken(token);
      socket.user = payload;
      return next();
    } catch {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.user.sub}`);

    socket.on('chat:send', ({ chatId, payload }) => {
      io.to(`chat:${chatId}`).emit('chat:new', payload);
    });

    socket.on('chat:join', ({ chatId }) => socket.join(`chat:${chatId}`));
    socket.on('chat:leave', ({ chatId }) => socket.leave(`chat:${chatId}`));

    socket.on('emergency:join', ({ emergencyId }) => socket.join(`emergency:${emergencyId}`));
    socket.on('typing:start', ({ chatId }) => io.to(`chat:${chatId}`).emit('typing:start', { userId: socket.user.sub }));
    socket.on('typing:stop', ({ chatId }) => io.to(`chat:${chatId}`).emit('typing:stop', { userId: socket.user.sub }));
  });

  return io;
};

const getIo = () => io;

module.exports = { initSocket, getIo };

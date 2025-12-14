import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

let io: SocketIOServer | null = null;

export function initSocketServer(httpServer: HTTPServer) {
  if (io) return io;

  io = new SocketIOServer(httpServer, {
    path: '/api/socket',
    cors: {
      origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    // Unirse a sala de usuario específico
    socket.on('join', (userId: string) => {
      socket.join(`user:${userId}`);
      console.log(`Usuario ${userId} unido a sala`);
    });

    // Unirse a sala de ticket específico
    socket.on('join-ticket', (ticketId: string) => {
      socket.join(`ticket:${ticketId}`);
      console.log(`Socket unido a ticket ${ticketId}`);
    });

    // Salir de sala de ticket
    socket.on('leave-ticket', (ticketId: string) => {
      socket.leave(`ticket:${ticketId}`);
    });

    socket.on('disconnect', () => {
      console.log('Cliente desconectado:', socket.id);
    });
  });

  return io;
}

export function getSocketServer() {
  return io;
}

// Funciones de utilidad para emitir eventos

export function emitToUser(userId: string, event: string, data: unknown) {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
}

export function emitToTicket(ticketId: string, event: string, data: unknown) {
  if (io) {
    io.to(`ticket:${ticketId}`).emit(event, data);
  }
}

export function emitNewNotification(userId: string, notification: unknown) {
  emitToUser(userId, 'new-notification', notification);
}

export function emitNewComment(ticketId: string, comment: unknown) {
  emitToTicket(ticketId, 'new-comment', comment);
}

export function emitTicketUpdate(ticketId: string, update: unknown) {
  emitToTicket(ticketId, 'ticket-updated', update);
}


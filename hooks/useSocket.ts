'use client';

import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useSession } from 'next-auth/react';

let socket: Socket | null = null;

export function useSocket() {
  const { data: session } = useSession();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;

    // Conectar al servidor de WebSockets
    if (!socket) {
      socket = io({
        path: '/api/socket',
        autoConnect: true,
      });
    }

    socket.on('connect', () => {
      setIsConnected(true);
      // Unirse a la sala del usuario
      socket?.emit('join', session.user.id);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    return () => {
      // No desconectar al desmontar, mantener conexión
    };
  }, [session?.user?.id]);

  const joinTicket = useCallback((ticketId: string) => {
    socket?.emit('join-ticket', ticketId);
  }, []);

  const leaveTicket = useCallback((ticketId: string) => {
    socket?.emit('leave-ticket', ticketId);
  }, []);

  const onNewNotification = useCallback((callback: (data: unknown) => void) => {
    socket?.on('new-notification', callback);
    return () => {
      socket?.off('new-notification', callback);
    };
  }, []);

  const onNewComment = useCallback((callback: (data: unknown) => void) => {
    socket?.on('new-comment', callback);
    return () => {
      socket?.off('new-comment', callback);
    };
  }, []);

  const onTicketUpdate = useCallback((callback: (data: unknown) => void) => {
    socket?.on('ticket-updated', callback);
    return () => {
      socket?.off('ticket-updated', callback);
    };
  }, []);

  return {
    socket,
    isConnected,
    joinTicket,
    leaveTicket,
    onNewNotification,
    onNewComment,
    onTicketUpdate,
  };
}


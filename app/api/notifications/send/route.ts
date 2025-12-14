import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Notification from '@/lib/models/Notification';
import User from '@/lib/models/User';
import { auth } from '@/lib/auth';

// POST - Enviar notificación (solo admin)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });
    }

    const body = await request.json();
    const { userId, userIds, title, message, type } = body;

    if (!title || !message) {
      return NextResponse.json(
        { error: 'Título y mensaje son requeridos' },
        { status: 400 }
      );
    }

    await dbConnect();

    const notifications = [];

    // Enviar a un usuario específico
    if (userId) {
      const user = await User.findById(userId);
      if (!user) {
        return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
      }

      notifications.push({
        userId,
        title,
        message,
        type: type || 'reminder',
      });
    }
    // Enviar a múltiples usuarios
    else if (userIds && Array.isArray(userIds)) {
      for (const id of userIds) {
        notifications.push({
          userId: id,
          title,
          message,
          type: type || 'reminder',
        });
      }
    }
    // Enviar a todos los usuarios
    else if (body.broadcast) {
      const users = await User.find({ isActive: true }).select('_id');
      for (const user of users) {
        notifications.push({
          userId: user._id,
          title,
          message,
          type: type || 'reminder',
        });
      }
    }

    if (notifications.length === 0) {
      return NextResponse.json(
        { error: 'Debe especificar al menos un destinatario' },
        { status: 400 }
      );
    }

    await Notification.insertMany(notifications);

    return NextResponse.json({ 
      success: true, 
      count: notifications.length 
    }, { status: 201 });
  } catch (error) {
    console.error('Error enviando notificación:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}


import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db';
import { Notification } from '@/lib/models';

// PUT /api/notifications/read-all - Marcar todas como leídas
export async function PUT() {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    await connectDB();

    await Notification.updateMany(
      { userId: session.user.id, read: false },
      { read: true }
    );

    return NextResponse.json({ message: 'Todas las notificaciones marcadas como leídas' });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}


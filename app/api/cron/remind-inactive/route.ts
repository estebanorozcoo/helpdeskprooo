import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Ticket, User, Notification, Comment } from '@/lib/models';

// Esta ruta debería ser llamada por un cron job externo
// Recuerda tickets inactivos y cierra los muy viejos

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticación del cron
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    await connectDB();

    const now = new Date();
    
    // Tickets sin actividad en 3 días (para recordatorio)
    const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    // Tickets sin actividad en 14 días (para cierre automático)
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    let remindersCreated = 0;
    let ticketsClosed = 0;

    // Buscar tickets inactivos para recordatorio
    const inactiveTickets = await Ticket.find({
      status: { $in: ['open', 'in_progress', 'on_hold'] },
      updatedAt: { $lt: threeDaysAgo, $gte: fourteenDaysAgo },
    }).populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    for (const ticket of inactiveTickets) {
      // Verificar si hay comentarios recientes
      const recentComment = await Comment.findOne({
        ticketId: ticket._id,
        createdAt: { $gte: threeDaysAgo },
      });

      if (recentComment) continue; // Tiene actividad reciente

      // Verificar si ya enviamos recordatorio recientemente
      const existingReminder = await Notification.findOne({
        ticketId: ticket._id,
        type: 'ticket_updated',
        message: { $regex: /inactividad/i },
        createdAt: { $gte: threeDaysAgo },
      });

      if (existingReminder) continue;

      // Crear recordatorio para el creador
      const creator = ticket.createdBy as unknown as { _id: string; name: string; email: string };
      
      await Notification.create({
        userId: creator._id,
        message: `Tu ticket "${ticket.title}" ha estado inactivo por 3 días`,
        type: 'ticket_updated',
        ticketId: ticket._id,
      });

      // Si tiene agente asignado, notificarle también
      if (ticket.assignedTo) {
        const agent = ticket.assignedTo as unknown as { _id: string; name: string; email: string };
        
        await Notification.create({
          userId: agent._id,
          message: `Ticket "${ticket.title}" inactivo por 3 días`,
          type: 'ticket_updated',
          ticketId: ticket._id,
        });
      }

      remindersCreated++;
    }

    // Cerrar tickets muy inactivos (14 días sin actividad)
    const veryInactiveTickets = await Ticket.find({
      status: { $in: ['resolved'] }, // Solo cerrar resueltos que no se han cerrado
      updatedAt: { $lt: fourteenDaysAgo },
    });

    for (const ticket of veryInactiveTickets) {
      ticket.status = 'closed';
      ticket.closedAt = now;
      await ticket.save();

      // Notificar al creador
      await Notification.create({
        userId: ticket.createdBy,
        message: `Tu ticket "${ticket.title}" fue cerrado automáticamente`,
        type: 'ticket_closed',
        ticketId: ticket._id,
      });

      ticketsClosed++;
    }

    return NextResponse.json({
      message: 'Verificación de inactividad completada',
      remindersCreated,
      ticketsClosed,
    });
  } catch (error) {
    console.error('Error in remind-inactive cron:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

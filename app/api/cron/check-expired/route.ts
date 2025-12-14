import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Ticket, User, Notification } from '@/lib/models';
import { sendSLAWarningEmail } from '@/lib/email';

// Esta ruta debería ser llamada por un cron job externo (ej: Vercel Cron)
// Se recomienda configurar un header secreto para autenticación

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
    
    // Buscar tickets próximos a vencer (1 hora o menos)
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

    const ticketsNearExpiry = await Ticket.find({
      status: { $nin: ['resolved', 'closed'] },
      slaDeadline: { $gt: now, $lte: oneHourFromNow },
    }).populate('assignedTo', 'name email');

    let notificationsSent = 0;

    for (const ticket of ticketsNearExpiry) {
      // Si tiene agente asignado, notificarle
      if (ticket.assignedTo) {
        const agent = ticket.assignedTo as unknown as { _id: string; name: string; email: string };
        
        // Calcular horas restantes
        const hoursRemaining = Math.max(
          1,
          Math.round((ticket.slaDeadline!.getTime() - now.getTime()) / (1000 * 60 * 60))
        );

        // Crear notificación en DB
        const existingNotification = await Notification.findOne({
          userId: agent._id,
          ticketId: ticket._id,
          type: 'sla_warning',
          createdAt: { $gte: new Date(now.getTime() - 2 * 60 * 60 * 1000) }, // Evitar duplicados en 2 horas
        });

        if (!existingNotification) {
          await Notification.create({
            userId: agent._id,
            message: `Ticket #${ticket._id} próximo a vencer (${hoursRemaining}h)`,
            type: 'sla_warning',
            ticketId: ticket._id,
          });

          // Enviar email
          try {
            await sendSLAWarningEmail(
              agent.email,
              agent.name,
              ticket._id.toString(),
              ticket.title,
              hoursRemaining
            );
            notificationsSent++;
          } catch (e) {
            console.error('Error enviando email SLA:', e);
          }
        }
      }
    }

    // Buscar tickets ya vencidos
    const expiredTickets = await Ticket.find({
      status: { $nin: ['resolved', 'closed'] },
      slaDeadline: { $lt: now },
    }).populate('assignedTo', 'name email');

    // Los tickets vencidos ya están identificados, no necesitamos marcarlos en historial

    return NextResponse.json({
      message: 'Verificación completada',
      ticketsNearExpiry: ticketsNearExpiry.length,
      expiredTickets: expiredTickets.length,
      notificationsSent,
    });
  } catch (error) {
    console.error('Error in check-expired cron:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

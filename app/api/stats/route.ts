import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Ticket from '@/lib/models/Ticket';
import User from '@/lib/models/User';
import { auth } from '@/lib/auth';

// GET - Obtener estadísticas para dashboard
export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Solo admin y agentes pueden ver estadísticas completas
    if (session.user.role === 'client') {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });
    }

    await dbConnect();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));

    // Estadísticas generales
    const totalTickets = await Ticket.countDocuments();
    const totalUsers = await User.countDocuments();
    
    // Tickets por estado
    const ticketsByStatus = await Ticket.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Tickets por prioridad
    const ticketsByPriority = await Ticket.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    // Tickets vencidos (SLA)
    const expiredTickets = await Ticket.countDocuments({
      slaDeadline: { $lt: new Date() },
      status: { $in: ['open', 'in_progress'] },
    });

    // Tickets este mes
    const ticketsThisMonth = await Ticket.countDocuments({
      createdAt: { $gte: startOfMonth },
    });

    // Tickets resueltos este mes
    const resolvedThisMonth = await Ticket.countDocuments({
      resolvedAt: { $gte: startOfMonth },
    });

    // Promedio de primera respuesta (en horas)
    const avgFirstResponse = await Ticket.aggregate([
      {
        $match: {
          firstResponseAt: { $exists: true, $ne: null },
        },
      },
      {
        $project: {
          responseTime: {
            $divide: [
              { $subtract: ['$firstResponseAt', '$createdAt'] },
              1000 * 60 * 60, // Convertir a horas
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgHours: { $avg: '$responseTime' },
        },
      },
    ]);

    // Promedio de resolución (en horas)
    const avgResolution = await Ticket.aggregate([
      {
        $match: {
          resolvedAt: { $exists: true, $ne: null },
        },
      },
      {
        $project: {
          resolutionTime: {
            $divide: [
              { $subtract: ['$resolvedAt', '$createdAt'] },
              1000 * 60 * 60,
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgHours: { $avg: '$resolutionTime' },
        },
      },
    ]);

    // Rendimiento por agente
    const agentPerformance = await Ticket.aggregate([
      {
        $match: {
          assignedTo: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: '$assignedTo',
          total: { $sum: 1 },
          resolved: {
            $sum: {
              $cond: [{ $in: ['$status', ['resolved', 'closed']] }, 1, 0],
            },
          },
          avgResponseTime: {
            $avg: {
              $cond: [
                { $ne: ['$firstResponseAt', null] },
                {
                  $divide: [
                    { $subtract: ['$firstResponseAt', '$createdAt'] },
                    1000 * 60 * 60,
                  ],
                },
                null,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'agent',
        },
      },
      {
        $unwind: '$agent',
      },
      {
        $project: {
          agentName: '$agent.name',
          agentEmail: '$agent.email',
          total: 1,
          resolved: 1,
          avgResponseTime: { $round: ['$avgResponseTime', 1] },
          resolutionRate: {
            $round: [{ $multiply: [{ $divide: ['$resolved', '$total'] }, 100] }, 1],
          },
        },
      },
    ]);

    // Tickets por día (últimos 7 días)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const ticketsPerDay = await Ticket.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return NextResponse.json({
      overview: {
        totalTickets,
        totalUsers,
        expiredTickets,
        ticketsThisMonth,
        resolvedThisMonth,
      },
      ticketsByStatus: ticketsByStatus.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {} as Record<string, number>),
      ticketsByPriority: ticketsByPriority.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {} as Record<string, number>),
      averages: {
        firstResponse: avgFirstResponse[0]?.avgHours?.toFixed(1) || 0,
        resolution: avgResolution[0]?.avgHours?.toFixed(1) || 0,
      },
      agentPerformance,
      ticketsPerDay,
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}


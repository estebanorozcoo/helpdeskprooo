import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db';
import { User, Ticket } from '@/lib/models';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (session.user.role !== 'admin' ) {
      return NextResponse.json({ error: 'Sin permiso' }, { status: 403 });
    }

    await connectDB();

    const now = new Date();

    const [
      totalUsers,
      totalTickets,
      openTickets,
      inProgressTickets,
      onHoldTickets,
      resolvedTickets,
      closedTickets,
      expiredSLA,
    ] = await Promise.all([
      User.countDocuments(),
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'open' }),
      Ticket.countDocuments({ status: 'in_progress' }),
      Ticket.countDocuments({ status: 'on_hold' }),
      Ticket.countDocuments({ status: 'resolved' }),
      Ticket.countDocuments({ status: 'closed' }),
      Ticket.countDocuments({
        slaDeadline: { $lt: now },
        status: { $nin: ['resolved', 'closed'] },
      }),
    ]);

    return NextResponse.json({
      totalUsers,
      totalTickets,
      openTickets,
      inProgressTickets,
      onHoldTickets,
      resolvedTickets,
      closedTickets,
      expiredSLA,
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}


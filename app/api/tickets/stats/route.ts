import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db';
import { Ticket } from '@/lib/models';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    await connectDB();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = {};

    // Filtrar según rol
    if (session.user.role === 'client') {
      query.createdBy = session.user.id;
    }
    {
      query.$or = [
        { assignedTo: session.user.id },
        { assignedTo: null, status: 'open' },
      ];
    }

    const [totalTickets, openTickets, inProgressTickets, resolvedTickets] = await Promise.all([
      Ticket.countDocuments(query),
      Ticket.countDocuments({ ...query, status: 'open' }),
      Ticket.countDocuments({ ...query, status: 'in_progress' }),
      Ticket.countDocuments({ ...query, status: { $in: ['resolved', 'closed'] } }),
    ]);

    return NextResponse.json({
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
    });
  } catch (error) {
    console.error('Error fetching ticket stats:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}


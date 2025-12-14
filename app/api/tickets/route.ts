import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db';
import { Ticket, User } from '@/lib/models';
import { createTicketSchema, ticketQuerySchema } from '@/lib/validations';
import { sendTicketCreatedEmail } from '@/lib/email';

// GET /api/tickets - Listar tickets
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const queryParams = ticketQuerySchema.parse({
      page: searchParams.get('page') ?? undefined,
      limit: searchParams.get('limit') ?? undefined,
      status: searchParams.get('status') ?? undefined,
      priority: searchParams.get('priority') ?? undefined,
      assignedTo: searchParams.get('assignedTo') ?? undefined,
      search: searchParams.get('search') ?? undefined,
      sortBy: searchParams.get('sortBy') ?? undefined,
      sortOrder: searchParams.get('sortOrder') ?? undefined,
      expiredSLA: searchParams.get('expiredSLA') ?? undefined,
      });

    const { page, limit, status, priority, assignedTo, search, sortBy, sortOrder, expiredSLA } = queryParams;

    // Construir query según rol
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = {};

    // Clientes solo ven sus tickets
    if (session.user.role === 'client') {
      query.createdBy = session.user.id;
    }
    // Admin ve todo

    // Aplicar filtros
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    
    // Filtro para SLA vencido
    if (expiredSLA === 'true') {
      const now = new Date();
      query.slaDeadline = { $lt: now };
      // Solo excluir resolved y closed si no hay un filtro de status específico
      if (!status) {
        query.status = { $nin: ['resolved', 'closed'] };
      }
    }

    // Búsqueda por texto
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const sortOptions: Record<string, 1 | -1> = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    };

    const [tickets, total] = await Promise.all([
      Ticket.find(query)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      Ticket.countDocuments(query),
    ]);

    return NextResponse.json({
      tickets,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

// POST /api/tickets - Crear ticket
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createTicketSchema.parse(body);

    await connectDB();

    const ticket = await Ticket.create({
      ...validatedData,
      createdBy: session.user.id,
    });

    // Obtener datos del usuario para el email
    const user = await User.findById(session.user.id);
    
    if (user) {
      try {
        await sendTicketCreatedEmail(
          user.email,
          user.name,
          ticket._id.toString(),
          ticket.title
        );
      } catch (emailError) {
        console.error('Error enviando email:', emailError);
      }
    }

    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    console.error('Error creating ticket:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Datos inválidos', details: error }, { status: 400 });
    }
    
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

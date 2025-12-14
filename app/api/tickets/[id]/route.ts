import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db';
import { Ticket, User } from '@/lib/models';
import { updateTicketSchema } from '@/lib/validations';
import { sendStatusChangedEmail, sendTicketAssignedEmail } from '@/lib/email';
import { isValidObjectId } from '@/lib/utils';

// GET /api/tickets/:id - Obtener ticket
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    }

    await connectDB();

    const ticket = await Ticket.findById(id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .lean();

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket no encontrado' }, { status: 404 });
    }

    // Verificar permisos
    const isOwner = ticket.createdBy._id.toString() === session.user.id;
    const isAssigned = ticket.assignedTo?._id.toString() === session.user.id;
    const isAdminOrAgent = session.user.role === 'admin' ;

    if (!isOwner && !isAssigned && !isAdminOrAgent) {
      return NextResponse.json({ error: 'Sin permiso' }, { status: 403 });
    }

    return NextResponse.json(ticket);
  } catch (error) {
    console.error('Error fetching ticket:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

// PUT /api/tickets/:id - Actualizar ticket
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    }

    const body = await request.json();
    const validatedData = updateTicketSchema.parse(body);

    await connectDB();

    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket no encontrado' }, { status: 404 });
    }

    // Verificar permisos - Solo administradores pueden modificar tickets
    const isAdmin = session.user.role === 'admin';

    if (!isAdmin) {
      return NextResponse.json({ error: 'Sin permiso. Solo los administradores pueden modificar tickets.' }, { status: 403 });
    }

    const oldStatus = ticket.status;
    const oldAssignedTo = ticket.assignedTo?.toString();

    // Actualizar fechas especiales
    if (validatedData.status && validatedData.status !== oldStatus) {
      if (validatedData.status === 'resolved' && !ticket.resolvedAt) {
        ticket.resolvedAt = new Date();
      }
      if (validatedData.status === 'closed') {
        ticket.closedAt = new Date();
      }
    }

    // Aplicar cambios
    Object.assign(ticket, validatedData);
    
    await ticket.save();

    // Enviar notificaciones por email
    const creator = await User.findById(ticket.createdBy);

    // Notificar cambio de estado al creador
    if (validatedData.status && validatedData.status !== oldStatus && creator) {
      try {
        await sendStatusChangedEmail(
          creator.email,
          creator.name,
          ticket._id.toString(),
          ticket.title,
          validatedData.status
        );
      } catch (e) {
        console.error('Error enviando email de estado:', e);
      }
    }

    // Notificar nueva asignación al agente
    if (validatedData.assignedTo && validatedData.assignedTo !== oldAssignedTo) {
      const assignedAgent = await User.findById(validatedData.assignedTo);
      if (assignedAgent) {
        try {
          await sendTicketAssignedEmail(
            assignedAgent.email,
            assignedAgent.name,
            ticket._id.toString(),
            ticket.title
          );
        } catch (e) {
          console.error('Error enviando email de asignación:', e);
        }
      }

      // Primera respuesta registrada
      if (!ticket.firstResponseAt) {
        ticket.firstResponseAt = new Date();
        await ticket.save();
      }
    }

    const updatedTicket = await Ticket.findById(id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .lean();

    return NextResponse.json(updatedTicket);
  } catch (error) {
    console.error('Error updating ticket:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Datos inválidos', details: error }, { status: 400 });
    }
    
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

// DELETE /api/tickets/:id - Eliminar ticket
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Solo admin puede eliminar
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Sin permiso' }, { status: 403 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    }

    await connectDB();

    const ticket = await Ticket.findByIdAndDelete(id);

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Ticket eliminado' });
  } catch (error) {
    console.error('Error deleting ticket:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

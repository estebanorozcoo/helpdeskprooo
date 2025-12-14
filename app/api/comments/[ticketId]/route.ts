import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db';
import { Comment, Ticket } from '@/lib/models';
import { isValidObjectId } from '@/lib/utils';

// GET /api/comments/:ticketId - Obtener comentarios de un ticket
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ ticketId: string }> }
) {
  try {
    const { ticketId } = await params;
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!isValidObjectId(ticketId)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    }

    await connectDB();

    // Verificar que el ticket existe y el usuario tiene acceso
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket no encontrado' }, { status: 404 });
    }

    // Verificar permisos
    const isOwner = ticket.createdBy.toString() === session.user.id;
    const isAssigned = ticket.assignedTo?.toString() === session.user.id;
    const isAdminOrAgent = session.user.role === 'admin' ;

    if (!isOwner && !isAssigned && !isAdminOrAgent) {
      return NextResponse.json({ error: 'Sin permiso' }, { status: 403 });
    }

    const comments = await Comment.find({ ticketId })
      .populate('userId', 'name email')
      .sort({ createdAt: 1 })
      .lean();

    return NextResponse.json({ comments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

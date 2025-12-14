import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db';
import { Comment, Ticket, User, Notification } from '@/lib/models';
import { createCommentSchema } from '@/lib/validations';
import { sendNewCommentEmail } from '@/lib/email';

// POST /api/comments - Crear comentario
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createCommentSchema.parse(body);

    await connectDB();

    // Verificar que el ticket existe y el usuario tiene acceso
    const ticket = await Ticket.findById(validatedData.ticketId)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket no encontrado' }, { status: 404 });
    }

    // Verificar permisos
    const isOwner = ticket.createdBy._id.toString() === session.user.id;
    const isAssigned = ticket.assignedTo?._id.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin';

    if (!isOwner && !isAssigned && !isAdmin) {
      return NextResponse.json({ error: 'Sin permiso' }, { status: 403 });
    }

    // Solo admin puede marcar como oficial
    const official = isAdmin ? validatedData.official : false;

    // Crear comentario
    const comment = await Comment.create({
      ticketId: validatedData.ticketId,
      userId: session.user.id,
      message: validatedData.message,
      file: validatedData.file,
      official,
    });

    // Registrar primera respuesta si es admin
    if (isAdmin && !ticket.firstResponseAt) {
      ticket.firstResponseAt = new Date();
      await ticket.save();
    }

    // Obtener info del comentarista
    const commenter = await User.findById(session.user.id);

    // Notificar a los participantes
    const notifyUsers = new Set<string>();

    // Si el comentario es del creador, notificar al asignado
    if (isOwner && ticket.assignedTo) {
      notifyUsers.add(ticket.assignedTo._id.toString());
    }
    // Si es de un admin, notificar al creador
    if (isAdmin) {
      notifyUsers.add(ticket.createdBy._id.toString());
    }

    // Crear notificaciones y enviar emails
    for (const userId of notifyUsers) {
      if (userId === session.user.id) continue; // No notificar a sí mismo

      const userToNotify = await User.findById(userId);
      if (!userToNotify) continue;

      // Crear notificación en DB
      await Notification.create({
        userId,
        message: `${commenter?.name || 'Usuario'} comentó en ticket: ${ticket.title}`,
        type: 'comment_added',
        ticketId: ticket._id,
      });

      // Enviar email
      try {
        await sendNewCommentEmail(
          userToNotify.email,
          userToNotify.name,
          ticket._id.toString(),
          ticket.title,
          commenter?.name || 'Usuario'
        );
      } catch (e) {
        console.error('Error enviando email:', e);
      }
    }

    // Populate el comentario para retornar
    const populatedComment = await Comment.findById(comment._id)
      .populate('userId', 'name email')
      .lean();

    return NextResponse.json(populatedComment, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Datos inválidos', details: error }, { status: 400 });
    }
    
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

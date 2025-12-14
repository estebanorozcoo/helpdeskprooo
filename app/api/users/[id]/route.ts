import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db';
import { User } from '@/lib/models';
import { updateUserSchema } from '@/lib/validations';
import { isValidObjectId } from '@/lib/utils';

// GET /api/users/:id - Obtener usuario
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

    // Solo admin o el propio usuario
    if (session.user.role !== 'admin' && session.user.id !== id) {
      return NextResponse.json({ error: 'Sin permiso' }, { status: 403 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    }

    await connectDB();

    const user = await User.findById(id).select('-password').lean();

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

// PUT /api/users/:id - Actualizar usuario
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

    // Solo admin o el propio usuario
    if (session.user.role !== 'admin' && session.user.id !== id) {
      return NextResponse.json({ error: 'Sin permiso' }, { status: 403 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    }

    const body = await request.json();
    const validatedData = updateUserSchema.parse(body);

    await connectDB();

    const user = await User.findById(id);

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    // Solo admin puede cambiar rol
    if (validatedData.role && session.user.role !== 'admin') {
      delete validatedData.role;
    }

    // Solo admin puede cambiar isActive
    if (validatedData.isActive !== undefined && session.user.role !== 'admin') {
      delete validatedData.isActive;
    }

    // Verificar email único si se está cambiando
    if (validatedData.email && validatedData.email !== user.email) {
      const existing = await User.findOne({ email: validatedData.email });
      if (existing) {
        return NextResponse.json({ error: 'El email ya está en uso' }, { status: 400 });
      }
    }

    // Aplicar cambios
    Object.assign(user, validatedData);
    await user.save();

    return NextResponse.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      updatedAt: user.updatedAt,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Datos inválidos', details: error }, { status: 400 });
    }
    
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

// DELETE /api/users/:id - Eliminar usuario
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

    // No puede eliminarse a sí mismo
    if (session.user.id === id) {
      return NextResponse.json({ error: 'No puedes eliminarte a ti mismo' }, { status: 400 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    }

    await connectDB();

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Usuario eliminado' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

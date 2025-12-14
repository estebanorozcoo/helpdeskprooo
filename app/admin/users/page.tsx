'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  User,
  Shield,
  UserCog,
  MoreVertical,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { PageLoader } from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import { formatDate, roleLabels } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

interface UserItem {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function UsersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteModal, setDeleteModal] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/admin/users');
    } else if (status === 'authenticated') {
      if (session?.user?.role !== 'admin') {
        router.push('/');
      } else {
        fetchUsers();
      }
    }
  }, [status, session, currentPage, search]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
      });
      if (search) params.set('search', search);

      const res = await fetch(`/api/users?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
        setTotalPages(data.totalPages);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/users/${deleteModal}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        showToast('Usuario eliminado correctamente', 'success');
        setUsers((prev) => prev.filter((u) => u._id !== deleteModal));
      } else {
        const data = await res.json();
        showToast(data.error || 'Error al eliminar usuario', 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    } finally {
      setDeleting(false);
      setDeleteModal(null);
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (res.ok) {
        showToast(
          `Usuario ${!currentStatus ? 'activado' : 'desactivado'}`,
          'success'
        );
        setUsers((prev) =>
          prev.map((u) =>
            u._id === userId ? { ...u, isActive: !currentStatus } : u
          )
        );
      }
    } catch {
      showToast('Error al actualizar usuario', 'error');
    }
    setOpenMenu(null);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Shield size={16} className="text-red-500" />;
      case 'agent':
        return <UserCog size={16} className="text-blue-500" />;
      default:
        return <User size={16} className="text-gray-500" />;
    }
  };

  if (status === 'loading' || (loading && users.length === 0)) {
    return <PageLoader />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestión de Usuarios</h1>
          <p className="text-foreground-secondary mt-1">
            Administra los usuarios del sistema
          </p>
        </div>
        <Link href="/admin/users/new" className="btn-primary inline-flex items-center gap-2 shrink-0">
          <Plus size={20} />
          Nuevo Usuario
        </Link>
      </div>

      {/* Search */}
      <div className="card p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-tertiary" size={20} />
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field pl-11"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden">
        <div className="table-container">
          <table className="w-full table-responsive">
            <thead className="bg-background-secondary border-b border-border">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Usuario</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Rol</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Estado</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Creado</th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-foreground">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-6 py-4">
                      <div className="h-12 bg-background-tertiary rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-foreground-secondary">
                    No se encontraron usuarios
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="hover:bg-background-secondary transition-colors">
                    <td className="px-6 py-4" data-label="Usuario">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary text-secondary flex items-center justify-center font-semibold">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{user.name}</p>
                          <p className="text-sm text-foreground-secondary">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4" data-label="Rol">
                      <span className="inline-flex items-center gap-2">
                        {getRoleIcon(user.role)}
                        {roleLabels[user.role] || user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4" data-label="Estado">
                      {user.isActive ? (
                        <span className="inline-flex items-center gap-1 text-green-600">
                          <CheckCircle size={16} />
                          Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-600">
                          <XCircle size={16} />
                          Inactivo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-foreground-secondary" data-label="Creado">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right" data-label="Acciones">
                      <div className="relative inline-block">
                        <button
                          onClick={() => setOpenMenu(openMenu === user._id ? null : user._id)}
                          className="p-2 hover:bg-background-tertiary rounded-lg transition-colors"
                        >
                          <MoreVertical size={20} className="text-foreground-secondary" />
                        </button>

                        {openMenu === user._id && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setOpenMenu(null)}
                            />
                            <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-border z-20 animate-fadeIn">
                              <Link
                                href={`/admin/users/${user._id}`}
                                className="flex items-center gap-2 px-4 py-2 hover:bg-background-secondary text-sm"
                                onClick={() => setOpenMenu(null)}
                              >
                                <Edit2 size={16} />
                                Editar
                              </Link>
                              <button
                                onClick={() => toggleUserStatus(user._id, user.isActive)}
                                className="w-full flex items-center gap-2 px-4 py-2 hover:bg-background-secondary text-sm"
                              >
                                {user.isActive ? (
                                  <>
                                    <XCircle size={16} />
                                    Desactivar
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle size={16} />
                                    Activar
                                  </>
                                )}
                              </button>
                              {user._id !== session?.user?.id && (
                                <button
                                  onClick={() => {
                                    setOpenMenu(null);
                                    setDeleteModal(user._id);
                                  }}
                                  className="w-full flex items-center gap-2 px-4 py-2 hover:bg-red-50 text-red-600 text-sm"
                                >
                                  <Trash2 size={16} />
                                  Eliminar
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Eliminar Usuario"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 size={32} className="text-red-600" />
          </div>
          <p className="text-foreground-secondary mb-6">
            ¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setDeleteModal(null)}
              className="btn-outline"
              disabled={deleting}
            >
              Cancelar
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
            >
              {deleting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Eliminando...
                </>
              ) : (
                <>
                  <Trash2 size={18} />
                  Eliminar
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}


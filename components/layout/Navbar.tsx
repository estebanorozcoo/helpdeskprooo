'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  Ticket,
  Plus,
  User,
  LogOut,
  Menu,
  X,
  Settings,
  Users,
  ChevronDown,
} from 'lucide-react';
import Button from '../ui/Button';

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (path: string) => pathname === path;
  const isAdmin = session?.user?.role === 'admin';

  if (!session) {
    return (
      <nav className="bg-black text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#fbbf24] rounded-lg flex items-center justify-center">
                <Ticket className="w-6 h-6 text-black" />
              </div>
              <span className="text-xl font-bold">HelpDeskPro</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/auth/login">
                <Button variant="outline" size="sm" className="text-white border-white hover:bg-white/10">
                  Iniciar Sesión
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button variant="primary" size="sm">
                  Registrarse
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-black text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#fbbf24] rounded-lg flex items-center justify-center">
              <Ticket className="w-6 h-6 text-black" />
            </div>
            <span className="text-xl font-bold hidden sm:block">HelpDeskPro</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {session.user.role === 'client' && (
              <Link href="/tickets/new">
                <Button variant="primary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                  Crear Ticket
                </Button>
              </Link>
            )}
            
            <Link
              href="/tickets"
              className={`px-4 py-2 rounded-lg transition-colors ${
                isActive('/tickets')
                  ? 'bg-[#fbbf24] text-black'
                  : 'hover:bg-white/10'
              }`}
            >
              Mis Tickets
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                className={`px-4 py-2 rounded-lg transition-colors ${
                  pathname.startsWith('/admin')
                    ? 'bg-[#fbbf24] text-black'
                    : 'hover:bg-white/10'
                }`}
              >
                Panel Admin
              </Link>
            )}

          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {/* User Menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10"
              >
                <div className="w-8 h-8 bg-[#fbbf24] rounded-full flex items-center justify-center">
                  {session.user.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || ''}
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <User className="w-4 h-4 text-black" />
                  )}
                </div>
                <span className="hidden sm:block max-w-[120px] truncate">
                  {session.user.name}
                </span>
                <ChevronDown className="w-4 h-4 hidden sm:block" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden animate-slideUp">
                  <div className="px-4 py-3 border-b bg-gray-50">
                    <p className="font-medium text-gray-900">{session.user.name}</p>
                    <p className="text-sm text-gray-500">{session.user.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 bg-[#fbbf24] text-black text-xs font-semibold rounded-full">
                      {session.user.role === 'admin' ? 'Admin' : 'Cliente'}
                    </span>
                  </div>
                  
                  <div className="py-2">
                    {isAdmin && (
                      <>
                        <Link
                          href="/admin/users"
                          className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-100"
                        >
                          <Users className="w-4 h-4" />
                          Gestionar Usuarios
                        </Link>
                      </>
                    )}
                    <Link
                      href="/settings"
                      className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-100"
                    >
                      <Settings className="w-4 h-4" />
                      Configuración
                    </Link>
                  </div>
                  
                  <div className="border-t py-2">
                    <button
                      onClick={() => signOut({ callbackUrl: '/auth/login' })}
                      className="flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 w-full"
                    >
                      <LogOut className="w-4 h-4" />
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-black border-t border-gray-800 animate-slideUp">
          <div className="px-4 py-4 space-y-2">
            {session.user.role === 'client' && (
              <Link
                href="/tickets/new"
                className="flex items-center gap-3 px-4 py-3 bg-[#fbbf24] text-black rounded-lg font-semibold"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Plus className="w-5 h-5" />
                Crear Ticket
              </Link>
            )}
            
            <Link
              href="/tickets"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
                isActive('/tickets') ? 'bg-[#fbbf24] text-black' : 'hover:bg-white/10'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Ticket className="w-5 h-5" />
              Mis Tickets
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
                  pathname.startsWith('/admin') ? 'bg-[#fbbf24] text-black' : 'hover:bg-white/10'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Settings className="w-5 h-5" />
                Panel Admin
              </Link>
            )}

          </div>
        </div>
      )}
    </nav>
  );
}


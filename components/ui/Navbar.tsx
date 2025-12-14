'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { 
  Menu, 
  X,  
  Plus, 
  Ticket, 
  LayoutDashboard, 
  Users, 
  LogOut,
  LogIn,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isAdmin = session?.user?.role === 'admin';
  const isClient = session?.user?.role === 'client';

  return (
    <nav className="bg-secondary text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-primary"></span>
            <span>HelpDesk<span className="text-primary">Pro</span></span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {status === 'authenticated' && (
              <>
                {isClient && (
                  <Link 
                    href="/tickets/new" 
                    className="btn-primary flex items-center gap-2 text-sm"
                  >
                    <Plus size={18} />
                    Crear Ticket
                  </Link>
                )}
                
                <Link 
                  href="/tickets" 
                  className="flex items-center gap-2 hover:text-primary transition-colors"
                >
                  <Ticket size={18} />
                  {isClient ? 'Mis Tickets' : 'Tickets'}
                </Link>

                {(isAdmin ) && (
                  <Link 
                    href="/admin" 
                    className="flex items-center gap-2 hover:text-primary transition-colors"
                  >
                    <LayoutDashboard size={18} />
                    Panel
                  </Link>
                )}

                {isAdmin && (
                  <Link 
                    href="/admin/users" 
                    className="flex items-center gap-2 hover:text-primary transition-colors"
                  >
                    <Users size={18} />
                    Usuarios
                  </Link>
                )}


                {/* User Menu */}
                <div className="relative">
                  <button 
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 hover:text-primary transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary text-secondary flex items-center justify-center font-semibold">
                      {session.user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="hidden lg:block">{session.user?.name}</span>
                    <ChevronDown size={16} />
                  </button>

                  {userMenuOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-10" 
                        onClick={() => setUserMenuOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-20 animate-fadeIn">
                        <div className="px-4 py-2 border-b border-border">
                          <p className="text-sm font-medium text-foreground">{session.user?.name}</p>
                          <p className="text-xs text-foreground-secondary">{session.user?.email}</p>
                          <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-primary text-secondary font-medium">
                            {session.user?.role === 'admin' ? 'Admin' : 'Cliente'}
                          </span>
                        </div>
                        <button
                          onClick={() => signOut({ callbackUrl: '/auth/login' })}
                          className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <LogOut size={16} />
                          Cerrar sesión
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}

            {status === 'unauthenticated' && (
              <Link 
                href="/auth/login" 
                className="btn-primary flex items-center gap-2"
              >
                <LogIn size={18} />
                Iniciar sesión
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button 
            className="md:hidden p-2 hover:bg-secondary-hover rounded-lg"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-700 animate-slideUp">
            {status === 'authenticated' && (
              <div className="space-y-2">
                {isClient && (
                  <Link 
                    href="/tickets/new" 
                    className="flex items-center gap-3 px-4 py-3 hover:bg-secondary-hover rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Plus size={20} className="text-primary" />
                    Crear Ticket
                  </Link>
                )}
                
                <Link 
                  href="/tickets" 
                  className="flex items-center gap-3 px-4 py-3 hover:bg-secondary-hover rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Ticket size={20} className="text-primary" />
                  {isClient ? 'Mis Tickets' : 'Tickets'}
                </Link>

                {(isAdmin) && (
                  <Link 
                    href="/admin" 
                    className="flex items-center gap-3 px-4 py-3 hover:bg-secondary-hover rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <LayoutDashboard size={20} className="text-primary" />
                    Panel Admin
                  </Link>
                )}

                {isAdmin && (
                  <>
                    <Link 
                      href="/admin/users" 
                      className="flex items-center gap-3 px-4 py-3 hover:bg-secondary-hover rounded-lg"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Users size={20} className="text-primary" />
                      Gestión de Usuarios
                    </Link>
                  </>
                )}

                <div className="border-t border-gray-700 mt-4 pt-4">
                  <div className="px-4 py-2">
                    <p className="font-medium">{session.user?.name}</p>
                    <p className="text-sm text-gray-400">{session.user?.email}</p>
                  </div>
                  <button
                    onClick={() => signOut({ callbackUrl: '/auth/login' })}
                    className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-secondary-hover rounded-lg w-full"
                  >
                    <LogOut size={20} />
                    Cerrar sesión
                  </button>
                </div>
              </div>
            )}

            {status === 'unauthenticated' && (
              <Link 
                href="/auth/login" 
                className="flex items-center gap-3 px-4 py-3 hover:bg-secondary-hover rounded-lg"
                onClick={() => setMobileMenuOpen(false)}
              >
                <LogIn size={20} className="text-primary" />
                Iniciar sesión
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}


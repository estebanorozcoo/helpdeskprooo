import type { Metadata } from 'next';
import { SessionProvider } from 'next-auth/react';
import { ToastProvider } from '@/components/ui/Toast';
import Navbar
 from '@/components/ui/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'HelpDeskPro - Sistema de Tickets de Soporte',
  description: 'Sistema de gestión de tickets de soporte técnico profesional',
  keywords: ['helpdesk', 'tickets', 'soporte', 'atención al cliente'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-background">
        <SessionProvider>
          <ToastProvider>
            <div className="flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-1">
                {children}
              </main>
              <footer className="bg-secondary text-white py-6 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                  <p className="text-sm text-gray-400">
                    © {new Date().getFullYear()} <span className="text-primary font-semibold">HelpDeskPro</span>. Todos los derechos reservados.
                  </p>
                </div>
              </footer>
            </div>
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}

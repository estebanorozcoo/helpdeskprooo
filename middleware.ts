import { NextRequest, NextResponse } from 'next/server';

// Middleware simplificado que no requiere auth en Edge Runtime
// La autenticación se maneja en las páginas individuales
export default function middleware(req: NextRequest) {
  const { nextUrl } = req;
  const isAuthPage = nextUrl.pathname.startsWith('/auth');
  const isPublicPage = nextUrl.pathname === '/';
  const isApiRoute = nextUrl.pathname.startsWith('/api');
  const isPublicAsset = nextUrl.pathname.startsWith('/uploads') || 
                        nextUrl.pathname.startsWith('/_next') ||
                        nextUrl.pathname.includes('.');

  // Permitir rutas de API y assets públicos
  if (isApiRoute || isPublicAsset) {
    return NextResponse.next();
  }

  // Permitir páginas públicas y de auth (la autenticación se verifica en las páginas)
  if (isPublicPage || isAuthPage) {
    return NextResponse.next();
  }

  // Para otras rutas, permitir el acceso (la verificación de auth se hace en cada página)
  // Esto evita problemas con Edge Runtime
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|uploads).*)',
  ],
};


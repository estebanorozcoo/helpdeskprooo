import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import connectDB from '@/lib/db';
import User from '@/lib/models/User';
import { loginSchema } from '@/lib/validations';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        try {
          const { email, password } = loginSchema.parse(credentials);

          await connectDB();

          const user = await User.findOne({ email, isActive: true }).select('+password');

          if (!user) {
            throw new Error('Credenciales inválidas');
          }

          const isPasswordValid = await user.comparePassword(password);

          if (!isPasswordValid) {
            throw new Error('Credenciales inválidas');
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        try {
          await connectDB();

          const existingUser = await User.findOne({ email: user.email });

          if (!existingUser) {
            // Crear usuario nuevo desde Google
            const newUser = new User({
              name: user.name,
              email: user.email,
              password: Math.random().toString(36).slice(-16) + 'Aa1!', // Contraseña aleatoria
              role: 'client' as const,
              image: user.image,
            });
            await newUser.save();
            user.id = newUser._id.toString();
            user.role = newUser.role;
          } else {
            if (!existingUser.isActive) {
              return false;
            }
            user.id = existingUser._id.toString();
            user.role = existingUser.role;
          }
        } catch (error) {
          console.error('Error en signIn callback:', error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 días
  },
  secret: process.env.NEXTAUTH_SECRET,
});

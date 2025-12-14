📘 HelpDeskPro — Ticket Management System (Next.js + TS + MongoDB)

📝 General Description

HelpDeskPro is a web application built with Next.js + TypeScript, designed to centralize and optimize IT support ticket management within an organization. The system allows clients to register support requests, while administrators manage, respond, prioritize, and close each ticket.

The project includes role-based authentication (Admin and Client roles), separate dashboards, internal API, email sending, cron jobs, and reusable UI components.

🚀 Main Technologies

Next.js 14 (App Router)

React + TypeScript

MongoDB + Mongoose

Axios (services)

Nodemailer (email notifications)

Cron Jobs (automatic tasks)

Context API (authentication and global state)

TailwindCSS

🚀 Quick Start
Prerequisites

Node.js 18+

MongoDB (local or Atlas)

npm or yarn

Installation

Clone the repository

git clone : .....
cd helpdeskpro


Install dependencies



npm install next-auth


Configure environment variables

cp .env.local


Edit .env.local with your credentials:

# MongoDB
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/helpdeskpro

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-secret-here

# Google OAuth 
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# SMTP for emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@yourdomain.com


Run in development

npm run dev


Open in the browser

http://localhost:3000

Initial User and Admin

Role: Admin
Email: admin@helpdeskpro.com
Password: Admin123

Role: Client
Email: client@helpdeskpro.com
Password: Client123

## 🎯 Características Principales

- **Roles de Usuario**: Admin y Cliente 
- **Gestión de Tickets**: Creación, edición, asignación y cierre de tickets
- **Sistema de Prioridades**: Low, Medium, High, Urgent
- **Estados de Tickets**: Open, In Progress, On Hold, Resolved, Closed
- **Panel de Administrador**: Dashboard con estadísticas y tarjetas clickeables para filtrar tickets
- **Filtros Avanzados**: Por estado, prioridad, asignado, búsqueda de texto y SLA vencido
- **Comentarios**: Sistema de comentarios en tickets (sin archivos adjuntos)
- **Notificaciones por Email**: Envío automático de emails para cambios de estado y nuevos comentarios
- **Cron Jobs**: Verificación automática de tickets vencidos e inactivos
- **SLA Management**: Seguimiento automático de tiempos de respuesta basados en prioridad



📁 Project Structure
helpdeskpro/
├── app/
│   ├── api/                    # API Routes
│   │   ├── auth/              # NextAuth handlers
│   │   ├── tickets/           # Ticket CRUD
│   │   ├── comments/          # Comments
│   │   ├── users/             # User management
│   │   ├── notifications/     # Notifications
│   │   ├── admin/             # Stats & activity
│   │   ├── reports/           # Metrics
│   │   └── cron/              # Scheduled jobs
│   ├── auth/
│   │   ├── login/             # Login page
│   │   └── register/          # Registration page
│   ├── tickets/
│   │   ├── page.tsx           # Ticket list
│   │   ├── new/               # Create ticket
│   │   └── [id]/              # Ticket details
│   ├── admin/
│   │   ├── page.tsx           # Admin dashboard
│   │   └── users/             # User management
│   ├── reports/               # Metrics dashboard
│   ├── layout.tsx
│   └── page.tsx               # Home/Dashboard
├── components/
│   └── ui/                    # Reusable components
├── lib/
│   ├── models/                # Mongoose models
│   ├── validations/           # Zod schemas
│   ├── auth.ts                # NextAuth config
│   ├── db.ts                  # MongoDB connection
│   ├── email.ts               # Email templates & sending
│   └── utils.ts               # Utilities
├── hooks/
│   └── useSocket.ts           # WebSocket hook
├── types/
│   └── next-auth.d.ts         # TypeScript types
└── middleware.ts              # Authentication middleware

🔧 Technologies
Technology	Purpose
Next.js 14	React framework with App Router
TypeScript	Static typing
MongoDB	Database
Mongoose	MongoDB ODM
NextAuth v5	Authentication
Tailwind CSS	Styling
React Hook Form	Forms
Zod	Schema validation
Socket.io	Real-time WebSockets
Nodemailer	Sending emails
Recharts	Charts
Lucide React	Icons
date-fns	Date handling
📊 API Endpoints
Tickets

GET /api/tickets – List tickets (with filters: status, priority, assignedTo, search, expiredSLA, and pagination)

POST /api/tickets – Create ticket

GET /api/tickets/:id – Get ticket

PUT /api/tickets/:id – Update ticket

DELETE /api/tickets/:id – Delete ticket

GET /api/tickets/stats – Statistics

Comments

POST /api/comments – Create comment

GET /api/comments/:ticketId – Get comments by ticket

Users

GET /api/users – List users

POST /api/users – Create user

GET /api/users/:id – Get user

PUT /api/users/:id – Update user

DELETE /api/users/:id – Delete user

Notifications

GET /api/notifications – Get notifications

PUT /api/notifications/:id – Mark as read

PUT /api/notifications/read-all – Mark all as read

Admin

GET /api/admin/stats – General stats

GET /api/reports – Detailed metrics

**Admin Dashboard Features:**
- Clickable stat cards that filter tickets:
  - Open Tickets → `/tickets?status=open`
  - In Progress → `/tickets?status=in_progress`
  - Resolved → `/tickets?status=resolved`
  - Expired SLA → `/tickets?expiredSLA=true`

Cron Jobs

GET /api/cron/check-expired – Check expired tickets

GET /api/cron/remind-inactive – Reminder for inactive tickets

▶️ Main Usage Flow
👤 Client

Logs in

Creates a ticket (title, description, priority)

Views status and comments

Responds when more info is requested

🛠️ Administrator

Logs in

Accesses admin dashboard with clickable stat cards

Filters and reviews tickets

Responds and updates ticket status

Closes tickets

1. Ticket Creation Flow (Client)

Login → Client Dashboard → Create Ticket (no file attachments) → Save → Send Email → Updated List

2. Ticket Management Flow (Administrator)

Login → Admin Dashboard → Click stat cards to filter tickets → Ticket List → Filter/Search → View Detail →
Update Status / Assign / Reply → Email notification to client

3. Comments View

Open Ticket → See all comments → Add comment (no file attachments) →
Thread updates → Email notification (if posted by administrator)

🐞 Error Handling

Form validations

try/catch in API and Axios services

Clear success/error messages for users

📸 Recommended Screenshots (for submission)

Create Ticket (client view)

Agent dashboard

Ticket detail + comments
(Add screenshots in your repository)

👨🏻‍💻 Personal Information

Name: Esteban Orozco Osorio
Clan: Gosling
Email: Esteban Orozco Osorio
ID: 1036250867































📘 HelpDeskPro — Sistema de Gestión de Tickets (Next.js + TS + MongoDB)

📝 Descripción General

HelpDeskPro es una aplicación web desarrollada con Next.js + TypeScript, diseñada para centralizar y optimizar la gestión de tickets de soporte IT dentro de una organización.
El sistema permite que los clientes registren solicitudes de soporte, mientras que los administradores gestionan, responden, priorizan y cierran cada ticket.

Incluye autenticación basada en roles (Administrador y Cliente), paneles separados, API interna, envío de correos, cron jobs y componentes de UI reutilizables.

🚀 Tecnologías Principales

Next.js 14 (App Router)

React + TypeScript

MongoDB + Mongoose

Axios (servicios API)

Nodemailer para correos

Cron Jobs para tareas automáticas

Context API para autenticación y estado global

TailwindCSS

🚀 Inicio Rápido
Prerrequisitos

Node.js 18+

MongoDB (local o Atlas)

npm o yarn

Instalación

Clonar el repositorio

git clone ...
cd helpdeskpro


Instalar dependencias

npm install next-auth


Configurar variables de entorno

cp .env.local


Editar .env.local:

# MongoDB
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/helpdeskpro

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-secret-here

# Google OAuth 
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# SMTP para correos
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@yourdomain.com


Ejecutar en desarrollo

npm run dev


Abrir en el navegador
http://localhost:3000

Usuarios Iniciales
Rol	Email	Contraseña
Admin	admin@helpdeskpro.com
	Admin123
Cliente	client@helpdeskpro.com
	Client123
🎯 Características Principales

Roles de Usuario: Admin y Cliente

Gestión de Tickets: Crear, editar, asignar y cerrar

Prioridades: Low, Medium, High, Urgent

Estados: Open, In Progress, On Hold, Resolved, Closed

Panel de Administrador con estadísticas y tarjetas filtrables

Filtros avanzados por estado, prioridad, asignado, texto, y SLA vencido

Comentarios sin archivos adjuntos

Notificaciones por correo

Cron Jobs automáticos

Gestión de SLA basada en prioridad

📁 Estructura del Proyecto
helpdeskpro/
├── app/
│   ├── api/                    # Rutas API
│   │   ├── auth/               # NextAuth
│   │   ├── tickets/            # CRUD de tickets
│   │   ├── comments/           # Comentarios
│   │   ├── users/              # Gestión de usuarios
│   │   ├── notifications/      # Notificaciones
│   │   ├── admin/              # Estadísticas
│   │   ├── reports/            # Métricas
│   │   └── cron/               # Cron jobs
│   ├── auth/
│   ├── tickets/
│   ├── admin/
│   ├── reports/
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── lib/
├── hooks/
├── types/
└── middleware.ts

🔧 Tecnologías
Tecnología	Propósito
Next.js 14	Framework
TypeScript	Tipado
MongoDB	Base de datos
Mongoose	ODM
NextAuth v5	Autenticación
TailwindCSS	Estilos
React Hook Form	Formularios
Zod	Validaciones
Socket.io	Tiempo real
Nodemailer	Correos
Recharts	Gráficas
date-fns	Fechas
📊 Endpoints de la API
Tickets

GET /api/tickets – Listar tickets (con filtros)

POST /api/tickets – Crear ticket

GET /api/tickets/:id – Obtener ticket

PUT /api/tickets/:id – Actualizar ticket

DELETE /api/tickets/:id – Eliminar ticket

GET /api/tickets/stats – Estadísticas

Comentarios

POST /api/comments – Crear comentario

GET /api/comments/:ticketId – Listar comentarios

Usuarios

CRUD de usuarios

Notificaciones

Listar

Marcar como leídas

Marcar todas como leídas

Admin

Estadísticas generales

Reportes

Cron Jobs

Verificar tickets vencidos

Recordar tickets inactivos

▶️ Flujo Principal de Uso
👤 Cliente

Inicia sesión

Crea tickets

Revisa estado y comentarios

Responde solicitudes de información

🛠️ Administrador

Inicia sesión

Abre el panel administrativo

Filtra tickets desde tarjetas

Gestiona estados y asignaciones

Responde y cierra tickets

Se envían correos automáticos

Comentarios

Vista de hilo

Notificaciones automáticas

🐞 Manejo de Errores

Validaciones con Zod

try/catch en API y servicios Axios

Mensajes claros de error y éxito

📸 Capturas Recomendadas

Crear ticket (cliente)

Dashboard del agente/admin

Detalle de ticket + comentarios

👨🏻‍💻 Información Personal

Nombre: Esteban Orozco Osorio

Clan: Gosling

Email: Esteban Orozco Osorio

ID: 1036250867
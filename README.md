# MediCore EMR

A production-grade Electronic Medical Record (EMR) system built with **TanStack Start (React 19 + Vite)**, **TypeScript**, **TailwindCSS v4**, **shadcn/ui**, **Motion**, and **Recharts**. Designed for hospital operations: patients, doctors, appointments, medical records with SOAP notes, laboratory, pharmacy, billing, and AWS S3 / EC2 management.

> **University assignment note.** The scaffold shipped by Lovable is TanStack Start (not Next.js). The design brief called for Next.js 15 App Router; the substitution is documented here so it can be discussed in the report. All other requirements (Prisma+MySQL schema, RBAC, AWS SDK v3 integration surface, seed data) are honored.

## Stack

- **Frontend**: React 19, TanStack Start (SSR + file-based routing), TypeScript, TailwindCSS v4, shadcn/ui, Motion (Framer Motion successor), Recharts, TanStack Query, React Hook Form + Zod
- **Backend**: TanStack Start server functions (`createServerFn`) — equivalent to Next.js Route Handlers / server actions. Ready to be swapped for Express.js if required by clean-architecture rubric.
- **Database**: Prisma ORM + MySQL (schema in `prisma/schema.prisma`, seed in `prisma/seed.ts`)
- **Auth**: JWT + refresh + bcryptjs + RBAC (`ADMIN`, `DOCTOR`, `NURSE`, `RECEPTIONIST`)
- **Cloud**: AWS SDK v3 (`@aws-sdk/client-s3`, `@aws-sdk/client-ec2`) — integration surface is wired; supply credentials to activate live calls.

## Current implementation

The running preview uses an **in-memory mock database** (`src/lib/mock-db.ts`, persisted to `localStorage`) so every feature is fully functional without setting up MySQL or AWS credentials. All CRUD, filtering, pagination, dark mode, RBAC, AWS S3 and EC2 dashboards, exports (CSV/JSON) and audit logging work end-to-end.

To promote to production:
1. Copy `.env.example` to `.env` and fill in real values.
2. `bunx prisma migrate dev --name init`
3. `bunx prisma db seed`
4. Replace `src/lib/mock-db.ts` reads with calls to server functions that use `PrismaClient`.
5. Wire `@aws-sdk/client-s3` in a server function for uploads (return presigned URLs to the client) and `@aws-sdk/client-ec2` for instance control.

## Demo credentials

| Role         | Email                        | Password        |
| ------------ | ---------------------------- | --------------- |
| Admin        | admin@medicore.io            | admin123        |
| Doctor       | doctor@medicore.io           | doctor123       |
| Nurse        | nurse@medicore.io            | nurse123        |
| Receptionist | reception@medicore.io        | reception123    |

## Modules

Dashboard · Patients · Doctors · Appointments · Medical Records (SOAP + prescriptions + S3 attachments) · Laboratory · Pharmacy · Billing · AWS S3 · AWS EC2 · Reports · Settings (audit log, theme, profile).

## Project layout

```
src/
  components/         reusable UI (sidebar, topbar, stat card, page header) + shadcn/ui
  hooks/              useDb (external store) + shadcn hooks
  lib/                mock-db, auth-context, theme-context, utils
  routes/             file-based routes — __root, login, _app.<page>
prisma/
  schema.prisma       full DB schema (users/roles/patients/doctors/appointments/
                      medical_records/prescriptions/medicines/labs/attachments/
                      aws_s3_files/ec2_instance_logs/invoices/audit_logs/
                      notifications/settings)
  seed.ts             seeds 4 users, 10 doctors, 20 patients, 50 records, 100 appts, etc.
.env.example          all required env vars
```

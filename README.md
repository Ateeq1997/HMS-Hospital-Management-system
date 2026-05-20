# CareAxis HMS

Hospital Management System built with Next.js, TypeScript, Tailwind CSS, Framer Motion, and local backend auth APIs.

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Create local env file from template:

```bash
copy .env.example .env.local
```

3. Start the app:

```bash
npm run dev
```

Open http://localhost:3000 (or the port shown in terminal).

## Local Backend Auth

This app uses local Next.js API routes and signed cookie sessions:

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Dashboard access is protected server-side in `src/app/dashboard/page.tsx`.

## Vercel Deployment

Files included for Vercel:

- `vercel.json`
- `.vercelignore`
- `.env.example`

### Required Environment Variable

Set this in Vercel Project Settings > Environment Variables:

- `AUTH_SECRET`: long random secret used to sign auth cookies.

Example value generation (PowerShell):

```powershell
[guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
```

### Deploy Steps

1. Push this project to GitHub.
2. Import the repository into Vercel.
3. Add `AUTH_SECRET` in Vercel environment variables.
4. Deploy.

## Demo Credentials

- admin@careaxis.local / admin123
- doctor@careaxis.local / doctor123
- nurse@careaxis.local / nurse123
- reception@careaxis.local / reception123

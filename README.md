# FarmLink

FarmLink is a monorepo containing a Next.js frontend (`apps/web`) and an Express/Prisma backend (`apps/backend`).

## Prerequisites

- **Node.js**: v18 or newer recommended.
- **npm**: v9 or newer.
- **PostgreSQL**: A running PostgreSQL instance.

## Running Locally

The steps to run locally are generally the same for both Windows and Linux, utilizing `npm` workspaces.

### 1. Database Setup
Ensure you have a PostgreSQL server running.
- **Windows**: You can download the installer from the [PostgreSQL website](https://www.postgresql.org/download/windows/) or use Docker Desktop.
- **Linux**: Install via your package manager (e.g., `sudo apt install postgresql` on Ubuntu) or use Docker.

### 2. Environment Variables
Ensure there is an `.env` file in the `apps/backend` directory. A basic configuration looks like this:

```env
PORT=4000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/farmlink?schema=public"
JWT_SECRET="supersecretkey"
```
*(Make sure to update `DATABASE_URL` to match your local PostgreSQL credentials if they differ)*

### 3. Install Dependencies
From the root directory, install all workspace dependencies:
```bash
npm install
```

### 4. Database Migrations
Initialize your Prisma database schema. Navigate to the backend directory and push the schema:
```bash
cd apps/backend
npx prisma db push
cd ../..
```

### 5. Start the Application
You can run the web and backend development servers in separate terminal windows from the root directory:

**Terminal 1 (Backend):**
```bash
npm run dev:backend
```
The backend will be available at `http://localhost:4000`.

**Terminal 2 (Frontend):**
```bash
npm run dev:web
```
The frontend will be available at `http://localhost:3000`.

---

## Hosting

### Frontend (Netlify)

The Next.js frontend (`apps/web`) can be easily hosted on Netlify:

1. Push your repository to GitHub, GitLab, or Bitbucket.
2. Log in to [Netlify](https://app.netlify.com/) and click **Add new site** -> **Import an existing project**.
3. Connect your Git provider and select this repository.
4. Configure the build settings for the Next.js web app:
   - **Base directory**: `apps/web`
   - **Build command**: `npm run build`
   - **Publish directory**: `.next` (Netlify's Next.js runtime integration will handle this automatically)
5. Add any required frontend environment variables in the Netlify dashboard (e.g., an environment variable pointing to your deployed backend URL).
6. Click **Deploy site**.

### Backend Hosting Note
Netlify is optimized for static sites, frontend frameworks, and serverless functions. Because `apps/backend` is a standard Node.js/Express application using Prisma, it cannot be hosted directly as a long-running process on Netlify without refactoring it into serverless functions.

It is recommended to host the backend on a platform designed for continuous Node.js services and databases, such as:
- **Render**
- **Railway**
- **Heroku**
- **Fly.io**

You will also need a managed PostgreSQL database (often provided by the services above, or platforms like Supabase / Neon) and provide its connection string as the `DATABASE_URL` environment variable for your deployed backend.

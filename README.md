# Content Publishing/Dashboard App (Next.js + Express + MongoDB, JavaScript Only)

A production-ready starter for a content publishing dashboard with JWT auth (access+refresh), activity logs, analytics, CRUD (Blog Posts), and protected routes. Built for rapid development and clean architecture.

Tech:

- Frontend: Next.js (App Router, JavaScript), Tailwind CSS, Zustand, React Hook Form + Yup, Recharts, Axios (with refresh interceptors)
- Backend: Node.js, Express, MongoDB (Mongoose), bcrypt, JWT
- Security: HttpOnly refresh cookies, access tokens via Authorization header, rate limiting, CORS, Helmet, centralized error handling

NOTE: All example code is JavaScript (no TypeScript). Place the `server/` and `client/` folders into your project root when running locally.

## Project Structure

- server/
  - src/
    - config/ (env, db)
  - models/ (User, Post, Activity)
  - controllers/ (auth, users, posts, activity, analytics)
  - routes/ (auth, users, posts, activity, analytics)
    - middlewares/ (auth, error, rateLimit)
    - utils/ (jwt helpers)
    - app.js, index.js
  - package.json
- client/
  - app/ (Next.js App Router pages in JS)
    - layout.jsx, globals.css
    - (auth)/login/page.jsx, (auth)/register/page.jsx
    - (dashboard)/dashboard/layout.jsx
    - (dashboard)/dashboard/page.jsx
    - (dashboard)/dashboard/profile/page.jsx
    - (dashboard)/dashboard/settings/page.jsx
    - (dashboard)/dashboard/activity/page.jsx
    - (dashboard)/dashboard/analytics/page.jsx
    - (dashboard)/dashboard/posts/page.jsx
  - components/ (Navbar, Sidebar, PasswordStrength, DataTable, ChartCards)
  - lib/axios.js (axios instance + interceptors)
  - store/auth-store.js (Zustand store)
  - package.json
  - middleware.js (optional example, see note)

## Environment

Create a `.env` file in `server/`:

- PORT=5000
- MONGO_URI=mongodb://localhost:27017/content_dashboard
- JWT_ACCESS_SECRET=your_access_secret
- JWT_REFRESH_SECRET=your_refresh_secret
- CORS_ORIGIN=http://localhost:3000
- NODE_ENV=development

Client `.env.local` (optional):

- NEXT_PUBLIC_API_URL=http://localhost:5000

## Run

Backend:

- cd server
- npm install
- npm run dev (or npm start)

Frontend:

- cd client
- npm install
- npm run dev
- Open http://localhost:3000

## Security Notes

- Refresh tokens are stored in HttpOnly secure cookies.
- Access tokens are short-lived, stored in memory or localStorage based on “Remember Me”.
- Axios interceptors refresh tokens on 401, then retry.
- Use Helmet, rate limiter, CORS with allowlist, and sanitized inputs on server.

## Quick Features

- Signup/Login/Logout with bcrypt hashed passwords
- Remember Me + Password strength meter
- Protected dashboard routes with Zustand-based session bootstrap (via refresh)
- CRUD Posts with search + pagination
- Activity logs for auth/post actions
- Analytics (sample data + charts via Recharts)
- Profile and Settings (dark mode + dummy toggles)

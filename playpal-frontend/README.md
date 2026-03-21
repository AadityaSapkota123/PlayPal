# PlayPal Frontend (React + Vite)

React app for PlayPal with Login, Signup, and Home pages.

## Prerequisites
- Node.js 18+
- npm

## Install & Run
```
cd playpal-frontend
npm install
npm run dev
```
- Opens at `http://localhost:5173/` by default (auto-switches to `5174` if `5173` is used).

## API Configuration
The app calls the backend at `http://localhost:8000/api` (see `src/lib/api.js`). If your backend runs elsewhere, update `API_BASE`.

## Pages & Components
- `LoginPage` — logs in via `POST /api/auth/login-email/`; redirects to Home on success.
- `SignupPage` — registers a user via `POST /api/auth/register/`; redirects to Login on success.
- `HomePage` — hero/search, quick stats, turf grid; consumes local sample data.
- UI: `Card`, `Badge`, `Button`, `Input`, `Label`, `ImageWithFallback`.

## Common Issues
- Port conflicts: Close other Vite servers or use the auto-switched port.
- CORS errors: Ensure backend allows your `http://localhost:<port>` origin.
# Cloudflare Workers React Template

[![Deploy to Cloudflare][![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/dnguyen76/ecti-sketch)]

A production-ready full-stack template for building scalable applications with Cloudflare Workers, Durable Objects, and React. Features a type-safe API for managing users and chat boards with real-time messaging, powered by a single Durable Object namespace for efficient storage and indexing.

## Features

- **Durable Objects**: Single namespace for entities (Users, ChatBoards) with built-in indexing for listing/pagination.
- **Type-Safe API**: Shared types between frontend and backend; Hono-based routing.
- **Modern React Stack**: TanStack Query, React Router, Shadcn/UI, Tailwind CSS, Framer Motion.
- **Serverless & Edge-Native**: Zero-cold-start backend, global replication.
- **Mock Data Seeding**: Pre-populated with sample users/chats/messages.
- **Error Handling & Logging**: Client error reporting, structured logging.
- **Theme Support**: Light/dark mode with persistence.
- **Responsive Design**: Mobile-first with sidebar layout.

## Tech Stack

- **Backend**: Cloudflare Workers, Hono, Durable Objects, TypeScript
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Shadcn/UI, Lucide Icons
- **Data**: Durable Objects (SQLite-backed storage)
- **State**: TanStack Query, Zustand, Immer
- **UI/UX**: Framer Motion, Sonner (toasts), Headless UI
- **Dev Tools**: Bun, ESLint, Wrangler
- **Other**: React Hook Form, Zod, Recharts

## Quick Start

1. **Clone & Install**:
   ```bash
   git clone <your-repo>
   cd <your-repo>
   bun install
   ```

2. **Development**:
   ```bash
   bun dev
   ```
   Opens at `http://localhost:3000` (or `$PORT`).

3. **Type Generation** (after `wrangler login`):
   ```bash
   bun cf-typegen
   ```

4. **Build & Preview**:
   ```bash
   bun build
   bun preview
   ```

## API Endpoints

All endpoints under `/api/*`. Responses follow `{ success: boolean; data?: T; error?: string }`.

### Users
- `GET /api/users?cursor=&limit=` - List users (paginated)
- `POST /api/users` - `{ name: string }` → Create user
- `DELETE /api/users/:id` - Delete user
- `POST /api/users/deleteMany` - `{ ids: string[] }` → Bulk delete

### Chats
- `GET /api/chats?cursor=&limit=` - List chats (paginated)
- `POST /api/chats` - `{ title: string }` → Create chat
- `DELETE /api/chats/:id` - Delete chat
- `POST /api/chats/deleteMany` - `{ ids: string[] }` → Bulk delete

### Messages
- `GET /api/chats/:chatId/messages` - List messages
- `POST /api/chats/:chatId/messages` - `{ userId: string; text: string }` → Send message

Test with `curl` or frontend integration via `api()` helper.

## Development Workflow

- **Add Entities**: Extend `IndexedEntity` in `worker/entities.ts`. Update `user-routes.ts`.
- **Frontend**: Replace `src/pages/HomePage.tsx`. Use `api()` from `@/lib/api-client`.
- **Shared Types**: Edit `shared/types.ts`; auto-synced.
- **Linting**: `bun lint`
- **Hot Reload**: Full-stack HMR during `bun dev`.

**Customize Sidebar**: Edit `src/components/app-sidebar.tsx` or remove from `AppLayout`.

## Deployment

1. **Login**:
   ```bash
   bunx wrangler login
   bunx wrangler deploy --dry-run  # Verify
   ```

2. **Deploy**:
   ```bash
   bun deploy
   ```

   Deploys Worker + static assets to Cloudflare Pages/Workers Sites.

[![Deploy to Cloudflare][![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/dnguyen76/ecti-sketch)]

**Bindings**: Auto-configured `GlobalDurableObject` namespace via `wrangler.jsonc`.

## Customizing

- **Routes**: Add to `worker/user-routes.ts` (dynamic import in `index.ts`).
- **UI Components**: `npx shadcn@latest add <component>`.
- **Env Vars**: Add to `wrangler.toml`.
- **Migrations**: Update `wrangler.jsonc` for new DO classes.

## License

MIT. See [LICENSE](LICENSE) for details.

---

⭐ &nbsp; Star on GitHub · 🐙 &nbsp; Fork it · 📦 &nbsp; Deploy instantly with the button above
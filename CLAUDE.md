# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev          # Start dev server with Turbo
npm run build        # Production build
npm run start        # Start production server
npm run preview      # Build and start (combined)

# Code quality
npm run check        # Run lint and typecheck
npm run lint         # ESLint only
npm run lint:fix     # ESLint with auto-fix
npm run typecheck    # TypeScript check only
npm run format:check # Check formatting
npm run format:write # Fix formatting

# Database
./start-database.sh  # Start PostgreSQL in Docker
npm run db:push      # Push schema to database (dev)
npm run db:generate  # Create migration
npm run db:migrate   # Apply migrations (production)
npm run db:studio    # Open Prisma Studio
```

## Architecture

This is a T3 Stack application: Next.js 15 (App Router) + tRPC + Prisma + Tailwind CSS.

### Key Patterns

**tRPC Setup (type-safe API layer)**
- `src/server/api/trpc.ts` - tRPC initialization, context creation, procedure definitions
- `src/server/api/root.ts` - Root router that combines all sub-routers
- `src/server/api/routers/*.ts` - Individual API routers (add new routers here)
- New routers must be added to `appRouter` in `root.ts`

**Client/Server tRPC Usage**
- `src/trpc/react.tsx` - Client-side tRPC hooks (`api.post.create.useMutation()`)
- `src/trpc/server.ts` - Server-side tRPC for React Server Components (`api.post.getLatest()`)
- Use `HydrateClient` from `server.ts` for RSC hydration

**Database**
- `prisma/schema.prisma` - Schema definition (PostgreSQL)
- `src/server/db.ts` - Prisma client singleton
- Generated client outputs to `generated/prisma/`

**Environment**
- `src/env.js` - Type-safe env validation with `@t3-oss/env-nextjs`
- Required: `DATABASE_URL`
- Use `SKIP_ENV_VALIDATION=1` for Docker builds
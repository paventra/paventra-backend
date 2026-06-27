# Paventra Backend

Express + Prisma + PostgreSQL API for the Paventra Architects CMS.

See `/docs` at the repository root for full setup instructions. Quick
reference once you've already been through that:

```bash
npm install
npx prisma generate      # required before anything else will type-check
npx prisma migrate dev   # creates tables in your database
npm run seed              # loads real site content + creates first admin user
npm run dev                # starts on http://localhost:4000
```

## Folder structure

```
src/
  app.ts            Express app setup (middleware, routes mounted)
  server.ts          Entry point — connects to DB, starts listening
  routes.ts          Combines every module's router under /api
  config/            env loading, Prisma client singleton, Cloudinary config
  middleware/        auth, error handling, rate limiting, validation, uploads
  modules/           one folder per resource (auth, projects, services, ...)
    <name>.routes.ts       Express routes
    <name>.controller.ts   Request/response handling
    <name>.service.ts      Business logic + Prisma queries
    <name>.validators.ts   Zod schemas for request validation
  utils/             AppError, async handler, response helpers, image resolution
prisma/
  schema.prisma      Database schema
  seed.ts            Loads real site content into a fresh database
```

Every module follows the same four-file pattern, so once you understand
one (e.g. `services/`), every other module reads the same way.

## Adding a new field to an existing entity

1. Add the field to the relevant model in `prisma/schema.prisma`.
2. Run `npx prisma migrate dev --name add_my_field`.
3. Add it to the corresponding Zod schema in `<module>.validators.ts`.
4. If it needs hybrid image resolution, see how `coverImage`/`imageQuery`
   pairs are handled in `services.controller.ts` as a template.
5. Update the admin panel's form for that module to expose the new field.
6. Update the frontend integration's `lib/<module>.ts` to pass it through.

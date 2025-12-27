import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

const personInputSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(100),
  lastName: z.string().min(1, "Last name is required").max(100),
  email: z.string().email("Invalid email format").max(255).nullish().or(z.literal("")),
  phone: z.string().max(20).nullish().or(z.literal("")),
  birthDate: z.string().nullish(),
});

export const personRouter = createTRPCRouter({
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const person = await ctx.db.person.findUnique({
        where: { id: BigInt(input.id) },
      });

      if (!person) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Person not found",
        });
      }

      return {
        ...person,
        id: person.id.toString(),
        birthDate: person.birthDate?.toISOString().split("T")[0] ?? null,
      };
    }),

  create: publicProcedure
    .input(personInputSchema)
    .mutation(async ({ ctx, input }) => {
      const person = await ctx.db.person.create({
        data: {
          firstName: input.firstName,
          lastName: input.lastName,
          // Empty strings should become null - intentional || usage
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          email: input.email || null,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          phone: input.phone || null,
          birthDate: input.birthDate ? new Date(input.birthDate) : null,
        },
      });

      return {
        ...person,
        id: person.id.toString(),
      };
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: personInputSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.person.findUnique({
        where: { id: BigInt(input.id) },
      });

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Person not found",
        });
      }

      const person = await ctx.db.person.update({
        where: { id: BigInt(input.id) },
        data: {
          firstName: input.data.firstName,
          lastName: input.data.lastName,
          // Empty strings should become null - intentional || usage
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          email: input.data.email || null,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          phone: input.data.phone || null,
          birthDate: input.data.birthDate ? new Date(input.data.birthDate) : null,
        },
      });

      return {
        ...person,
        id: person.id.toString(),
      };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.person.findUnique({
        where: { id: BigInt(input.id) },
      });

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Person not found",
        });
      }

      await ctx.db.person.delete({
        where: { id: BigInt(input.id) },
      });

      return { success: true };
    }),

  list: publicProcedure
    .input(
      z.object({
        search: z.string().optional(),
        page: z.number().min(1).default(1),
        pageSize: z.number().min(1).max(100).default(20),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { search, page, pageSize } = input;
      const skip = (page - 1) * pageSize;

      const where = search
        ? {
            OR: [
              { firstName: { contains: search, mode: "insensitive" as const } },
              { lastName: { contains: search, mode: "insensitive" as const } },
              { email: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {};

      const [people, total] = await Promise.all([
        ctx.db.person.findMany({
          where,
          orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
          skip,
          take: pageSize,
        }),
        ctx.db.person.count({ where }),
      ]);

      return {
        people,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      };
    }),
});

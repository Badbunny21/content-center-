import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import {
  findBusinessesByUser,
  findBusinessById,
  createBusiness,
  updateBusiness,
  deleteBusiness,
} from "./queries/businesses";
import { scanBusiness } from "./lib/ai";
import { TRPCError } from "@trpc/server";

export const businessRouter = createRouter({
  list: authedQuery.query(({ ctx }) => findBusinessesByUser(ctx.user.id)),

  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const business = await findBusinessById(input.id, ctx.user.id);
      if (!business) throw new TRPCError({ code: "NOT_FOUND" });
      return business;
    }),

  create: authedQuery
    .input(
      z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        url: z.string().url().optional().or(z.literal("")),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const business = await createBusiness({
        userId: ctx.user.id,
        name: input.name,
        description: input.description,
        url: input.url || undefined,
      });
      return business;
    }),

  scan: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const business = await findBusinessById(input.id, ctx.user.id);
      if (!business) throw new TRPCError({ code: "NOT_FOUND" });

      const scan = await scanBusiness(
        business.name,
        business.description ?? undefined,
        business.url ?? undefined,
      );

      const updated = await updateBusiness(input.id, ctx.user.id, {
        industry: scan.industry,
        tone: scan.tone,
        targetAudience: scan.targetAudience,
        keyTopics: JSON.stringify(scan.keyTopics),
      });

      return updated;
    }),

  update: authedQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        url: z.string().url().optional().or(z.literal("")),
        industry: z.string().optional(),
        tone: z.string().optional(),
        targetAudience: z.string().optional(),
        keyTopics: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const cleaned: Partial<typeof data> = {};
      if (data.name !== undefined) cleaned.name = data.name;
      if (data.description !== undefined) cleaned.description = data.description;
      if (data.url !== undefined) cleaned.url = data.url || undefined;
      if (data.industry !== undefined) cleaned.industry = data.industry;
      if (data.tone !== undefined) cleaned.tone = data.tone;
      if (data.targetAudience !== undefined) cleaned.targetAudience = data.targetAudience;
      if (data.keyTopics !== undefined) cleaned.keyTopics = data.keyTopics;

      return updateBusiness(id, ctx.user.id, cleaned);
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await deleteBusiness(input.id, ctx.user.id);
      return { success: true };
    }),
});

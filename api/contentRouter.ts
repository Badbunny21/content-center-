import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import {
  findBusinessById,
  findContentByBusiness,
  createContentGeneration,
  deleteContentGeneration,
  findRecentContentByUser,
} from "./queries/businesses";
import { generateContent } from "./lib/ai";
import { TRPCError } from "@trpc/server";

export const contentRouter = createRouter({
  listAll: authedQuery.query(({ ctx }) =>
    findRecentContentByUser(ctx.user.id, 50),
  ),

  listByBusiness: authedQuery
    .input(z.object({ businessId: z.number() }))
    .query(async ({ ctx, input }) => {
      return findContentByBusiness(input.businessId, ctx.user.id);
    }),

  generate: authedQuery
    .input(
      z.object({
        businessId: z.number(),
        platform: z.enum(["instagram", "twitter", "reddit", "tiktok"]),
        topic: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const business = await findBusinessById(input.businessId, ctx.user.id);
      if (!business) throw new TRPCError({ code: "NOT_FOUND", message: "Business not found" });

      const keyTopics = business.keyTopics ? JSON.parse(business.keyTopics) as string[] : [];

      // Get previous topics to avoid repetition
      const previousContent = await findContentByBusiness(input.businessId, ctx.user.id);
      const previousTopics = previousContent
        .map((c) => c.topic)
        .filter((t): t is string => !!t);

      const result = await generateContent({
        platform: input.platform,
        businessName: business.name,
        businessDescription: business.description ?? undefined,
        industry: business.industry ?? "General",
        tone: business.tone ?? "Professional",
        targetAudience: business.targetAudience ?? "General audience",
        keyTopics,
        previousTopics,
        topic: input.topic,
      });

      const saved = await createContentGeneration({
        businessId: input.businessId,
        platform: input.platform,
        topic: result.topic,
        content: result.content,
        hashtags: result.hashtags,
      });

      return saved;
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const success = await deleteContentGeneration(input.id, ctx.user.id);
      if (!success) throw new TRPCError({ code: "NOT_FOUND", message: "Content not found" });
      return { success: true };
    }),
});

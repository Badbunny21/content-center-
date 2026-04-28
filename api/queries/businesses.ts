import { getDb } from "./connection";
import { businesses, contentGenerations, type InsertBusiness, type InsertContentGeneration } from "@db/schema";
import { eq, desc, and } from "drizzle-orm";

// ─── Business Queries ────────────────────────────────────────
export async function findBusinessesByUser(userId: number) {
  return getDb().query.businesses.findMany({
    where: eq(businesses.userId, userId),
    orderBy: desc(businesses.updatedAt),
  });
}

export async function findBusinessById(id: number, userId: number) {
  return getDb().query.businesses.findFirst({
    where: and(eq(businesses.id, id), eq(businesses.userId, userId)),
  });
}

export async function createBusiness(data: InsertBusiness) {
  const [{ id }] = await getDb().insert(businesses).values(data).$returningId();
  return getDb().query.businesses.findFirst({ where: eq(businesses.id, id) });
}

export async function updateBusiness(id: number, userId: number, data: Partial<InsertBusiness>) {
  await getDb()
    .update(businesses)
    .set(data)
    .where(and(eq(businesses.id, id), eq(businesses.userId, userId)));
  return findBusinessById(id, userId);
}

export async function deleteBusiness(id: number, userId: number) {
  await getDb()
    .delete(businesses)
    .where(and(eq(businesses.id, id), eq(businesses.userId, userId)));
}

// ─── Content Generation Queries ──────────────────────────────
export async function findContentByBusiness(businessId: number, userId: number) {
  // First verify business belongs to user
  const business = await getDb().query.businesses.findFirst({
    where: and(eq(businesses.id, businessId), eq(businesses.userId, userId)),
  });
  if (!business) return [];

  return getDb().query.contentGenerations.findMany({
    where: eq(contentGenerations.businessId, businessId),
    orderBy: desc(contentGenerations.createdAt),
  });
}

export async function findRecentContentByUser(userId: number, limit: number = 10) {
  const userBusinesses = await findBusinessesByUser(userId);
  const businessIds = userBusinesses.map((b) => b.id);
  if (businessIds.length === 0) return [];

  return getDb()
    .select()
    .from(contentGenerations)
    .where(
      businessIds.length === 1
        ? eq(contentGenerations.businessId, businessIds[0])
        : undefined
    )
    .orderBy(desc(contentGenerations.createdAt))
    .limit(limit);
}

export async function createContentGeneration(data: InsertContentGeneration) {
  const [{ id }] = await getDb().insert(contentGenerations).values(data).$returningId();
  return getDb().query.contentGenerations.findFirst({ where: eq(contentGenerations.id, id) });
}

export async function deleteContentGeneration(id: number, userId: number) {
  // Verify ownership through business
  const content = await getDb().query.contentGenerations.findFirst({
    where: eq(contentGenerations.id, id),
    with: { business: true },
  });
  if (!content || content.business.userId !== userId) return false;

  await getDb().delete(contentGenerations).where(eq(contentGenerations.id, id));
  return true;
}

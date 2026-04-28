import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

// ─── Users (from auth) ───────────────────────────────────────
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Businesses ──────────────────────────────────────────────
export const businesses = mysqlTable("businesses", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  url: varchar("url", { length: 500 }),
  industry: varchar("industry", { length: 100 }),
  tone: varchar("tone", { length: 100 }),
  targetAudience: varchar("target_audience", { length: 255 }),
  keyTopics: text("key_topics"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = typeof businesses.$inferInsert;

// ─── Content Generations ─────────────────────────────────────
export const contentGenerations = mysqlTable("content_generations", {
  id: serial("id").primaryKey(),
  businessId: bigint("businessId", { mode: "number", unsigned: true })
    .notNull()
    .references(() => businesses.id, { onDelete: "cascade" }),
  platform: mysqlEnum("platform", ["instagram", "twitter", "reddit", "tiktok"])
    .notNull(),
  topic: varchar("topic", { length: 255 }).notNull(),
  content: text("content").notNull(),
  hashtags: text("hashtags"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ContentGeneration = typeof contentGenerations.$inferSelect;
export type InsertContentGeneration = typeof contentGenerations.$inferInsert;

// ─── Relations ───────────────────────────────────────────────
export const usersRelations = relations(users, ({ many }) => ({
  businesses: many(businesses),
}));

export const businessesRelations = relations(businesses, ({ one, many }) => ({
  owner: one(users, { fields: [businesses.userId], references: [users.id] }),
  contentGenerations: many(contentGenerations),
}));

export const contentGenerationsRelations = relations(
  contentGenerations,
  ({ one }) => ({
    business: one(businesses, {
      fields: [contentGenerations.businessId],
      references: [businesses.id],
    }),
  })
);

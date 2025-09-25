import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const siteStats = pgTable("site_stats", {
  id: serial("id").primaryKey(),
  totalVisits: integer("total_visits").default(0).notNull(),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertSiteStatsSchema = createInsertSchema(siteStats).pick({
  totalVisits: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertSiteStats = z.infer<typeof insertSiteStatsSchema>;
export type SiteStats = typeof siteStats.$inferSelect;

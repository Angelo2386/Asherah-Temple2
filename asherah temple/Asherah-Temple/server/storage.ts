import { users, siteStats, type User, type InsertUser, type SiteStats } from "@shared/schema";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getSiteStats(): Promise<SiteStats | undefined>;
  incrementVisitCount(): Promise<SiteStats>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getSiteStats(): Promise<SiteStats | undefined> {
    const [stats] = await db.select().from(siteStats).limit(1);
    if (!stats) {
      // Initialize stats if none exist
      const [newStats] = await db
        .insert(siteStats)
        .values({ totalVisits: 0 })
        .returning();
      return newStats;
    }
    return stats;
  }

  async incrementVisitCount(): Promise<SiteStats> {
    const existingStats = await this.getSiteStats();
    if (!existingStats) {
      // This shouldn't happen due to getSiteStats creating if none exist
      throw new Error("Failed to get or create site stats");
    }

    const [updatedStats] = await db
      .update(siteStats)
      .set({ 
        totalVisits: sql`${siteStats.totalVisits} + 1`,
        lastUpdated: new Date()
      })
      .where(eq(siteStats.id, existingStats.id))
      .returning();

    return updatedStats;
  }
}

export const storage = new DatabaseStorage();

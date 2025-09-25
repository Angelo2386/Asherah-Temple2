import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { replitAnalytics } from "./analytics";

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  // Get site statistics from Replit Analytics
  app.get("/api/site-stats", async (req, res) => {
    try {
      const analyticsData = await replitAnalytics.getAnalyticsData();
      res.json({
        id: 1,
        totalVisits: analyticsData.totalVisits,
        lastUpdated: analyticsData.lastUpdated
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get site statistics" });
    }
  });

  // Increment visit count in Replit Analytics
  app.post("/api/site-stats/visit", async (req, res) => {
    try {
      const newCount = await replitAnalytics.incrementVisits();
      res.json({
        id: 1,
        totalVisits: newCount,
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to increment visit count" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

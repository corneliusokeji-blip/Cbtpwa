import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.test.getSample.path, async (_req, res) => {
    const sample = await storage.getSampleTest();
    res.json(sample);
  });

  return httpServer;
}

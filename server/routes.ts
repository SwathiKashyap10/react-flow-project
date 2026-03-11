import type { Express } from "express";
import type { Server } from "http";
// import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Frontend-only application, no API routes required.
  return httpServer;
}

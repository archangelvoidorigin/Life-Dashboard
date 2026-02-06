import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // Protected API Routes
  
  // PREFERENCES
  app.get(api.preferences.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const prefs = await storage.getUserPreferences(userId);
    res.json(prefs);
  });

  app.patch(api.preferences.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.preferences.update.input.parse(req.body);
      const prefs = await storage.updateUserPreferences(userId, input);
      res.json(prefs);
    } catch (err) {
      res.status(400).json({ message: "Invalid preferences" });
    }
  });

  // TASKS
  app.get(api.tasks.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const tasks = await storage.getUserTasks(userId);
    res.json(tasks);
  });

  app.post(api.tasks.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.tasks.create.input.parse(req.body);
      const task = await storage.createTask(userId, input);
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.tasks.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const input = api.tasks.update.input.parse(req.body);
      const task = await storage.updateTask(userId, id, input);
      res.json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(404).json({ message: "Task not found" });
    }
  });

  app.post(api.tasks.reorder.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.tasks.reorder.input.parse(req.body);
      await storage.reorderTasks(userId, input);
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ message: "Invalid reorder request" });
    }
  });

  app.delete(api.tasks.delete.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      await storage.deleteTask(userId, id);
      res.status(204).end();
    } catch (err) {
      res.status(404).json({ message: "Task not found" });
    }
  });

  // NOTES
  app.get(api.notes.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const notes = await storage.getUserNotes(userId);
    res.json(notes);
  });

  app.post(api.notes.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.notes.create.input.parse(req.body);
      const note = await storage.createNote(userId, input);
      res.status(201).json(note);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.notes.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const input = api.notes.update.input.parse(req.body);
      const note = await storage.updateNote(userId, id, input);
      res.json(note);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(404).json({ message: "Note not found" });
    }
  });

  app.post(api.notes.reorder.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.notes.reorder.input.parse(req.body);
      await storage.reorderNotes(userId, input);
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ message: "Invalid reorder request" });
    }
  });

  app.delete(api.notes.delete.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      await storage.deleteNote(userId, id);
      res.status(204).end();
    } catch (err) {
      res.status(404).json({ message: "Note not found" });
    }
  });

  return httpServer;
}

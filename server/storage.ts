import { db } from "./db";
import {
  tasks, notes, users, userPreferences,
  type Task, type InsertTask, type UpdateTaskRequest,
  type Note, type InsertNote, type UpdateNoteRequest,
  type User, type UpsertUser, type ReorderRequest,
  type UserPreferences, type UpdateUserPreferencesRequest
} from "@shared/schema";
import { eq, and, asc } from "drizzle-orm";
import { authStorage, type IAuthStorage } from "./replit_integrations/auth/storage";

export interface IStorage extends IAuthStorage {
  // Tasks
  getUserTasks(userId: string): Promise<Task[]>;
  createTask(userId: string, task: InsertTask): Promise<Task>;
  updateTask(userId: string, id: number, updates: UpdateTaskRequest): Promise<Task>;
  reorderTasks(userId: string, reorder: ReorderRequest): Promise<void>;
  deleteTask(userId: string, id: number): Promise<void>;
  getTask(userId: string, id: number): Promise<Task | undefined>;

  // Notes
  getUserNotes(userId: string): Promise<Note[]>;
  createNote(userId: string, note: InsertNote): Promise<Note>;
  updateNote(userId: string, id: number, updates: UpdateNoteRequest): Promise<Note>;
  reorderNotes(userId: string, reorder: ReorderRequest): Promise<void>;
  deleteNote(userId: string, id: number): Promise<void>;
  getNote(userId: string, id: number): Promise<Note | undefined>;

  // Preferences
  getUserPreferences(userId: string): Promise<UserPreferences>;
  updateUserPreferences(userId: string, updates: UpdateUserPreferencesRequest): Promise<UserPreferences>;
}

export class DatabaseStorage implements IStorage {
  getUser = authStorage.getUser;
  upsertUser = authStorage.upsertUser;

  // Tasks
  async getUserTasks(userId: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(asc(tasks.order));
  }

  async createTask(userId: string, task: InsertTask): Promise<Task> {
    const [newTask] = await db
      .insert(tasks)
      .values({ ...task, userId })
      .returning();
    return newTask;
  }

  async updateTask(userId: string, id: number, updates: UpdateTaskRequest): Promise<Task> {
    const [updated] = await db
      .update(tasks)
      .set(updates)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .returning();
    
    if (!updated) throw new Error("Task not found or unauthorized");
    return updated;
  }

  async reorderTasks(userId: string, reorder: ReorderRequest): Promise<void> {
    await db.transaction(async (tx) => {
      for (const item of reorder) {
        await tx
          .update(tasks)
          .set({ order: item.order })
          .where(and(eq(tasks.id, item.id), eq(tasks.userId, userId)));
      }
    });
  }

  async deleteTask(userId: string, id: number): Promise<void> {
    await db
      .delete(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)));
  }

  async getTask(userId: string, id: number): Promise<Task | undefined> {
    const [task] = await db
      .select()
      .from(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)));
    return task;
  }

  // Notes
  async getUserNotes(userId: string): Promise<Note[]> {
    return await db.select().from(notes).where(eq(notes.userId, userId)).orderBy(asc(notes.order));
  }

  async createNote(userId: string, note: InsertNote): Promise<Note> {
    const [newNote] = await db
      .insert(notes)
      .values({ ...note, userId })
      .returning();
    return newNote;
  }

  async updateNote(userId: string, id: number, updates: UpdateNoteRequest): Promise<Note> {
    const [updated] = await db
      .update(notes)
      .set(updates)
      .where(and(eq(notes.id, id), eq(notes.userId, userId)))
      .returning();
      
    if (!updated) throw new Error("Note not found or unauthorized");
    return updated;
  }

  async reorderNotes(userId: string, reorder: ReorderRequest): Promise<void> {
    await db.transaction(async (tx) => {
      for (const item of reorder) {
        await tx
          .update(notes)
          .set({ order: item.order })
          .where(and(eq(notes.id, item.id), eq(notes.userId, userId)));
      }
    });
  }

  async deleteNote(userId: string, id: number): Promise<void> {
    await db
      .delete(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, userId)));
  }

  async getNote(userId: string, id: number): Promise<Note | undefined> {
    const [note] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, userId)));
    return note;
  }

  // Preferences
  async getUserPreferences(userId: string): Promise<UserPreferences> {
    const [prefs] = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId));
    if (!prefs) {
      const [newPrefs] = await db.insert(userPreferences).values({ userId }).returning();
      return newPrefs;
    }
    return prefs;
  }

  async updateUserPreferences(userId: string, updates: UpdateUserPreferencesRequest): Promise<UserPreferences> {
    const [updated] = await db
      .update(userPreferences)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userPreferences.userId, userId))
      .returning();
    
    if (!updated) {
      const [newPrefs] = await db.insert(userPreferences).values({ userId, ...updates }).returning();
      return newPrefs;
    }
    return updated;
  }
}

export const storage = new DatabaseStorage();

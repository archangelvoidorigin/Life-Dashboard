import { db } from "./db";
import {
  tasks, notes, users,
  type Task, type InsertTask, type UpdateTaskRequest,
  type Note, type InsertNote, type UpdateNoteRequest,
  type User, type UpsertUser
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { authStorage, type IAuthStorage } from "./replit_integrations/auth/storage";

export interface IStorage extends IAuthStorage {
  // Tasks
  getUserTasks(userId: string): Promise<Task[]>;
  createTask(userId: string, task: InsertTask): Promise<Task>;
  updateTask(userId: string, id: number, updates: UpdateTaskRequest): Promise<Task>;
  deleteTask(userId: string, id: number): Promise<void>;
  getTask(userId: string, id: number): Promise<Task | undefined>;

  // Notes
  getUserNotes(userId: string): Promise<Note[]>;
  createNote(userId: string, note: InsertNote): Promise<Note>;
  updateNote(userId: string, id: number, updates: UpdateNoteRequest): Promise<Note>;
  deleteNote(userId: string, id: number): Promise<void>;
  getNote(userId: string, id: number): Promise<Note | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Re-export auth storage methods
  getUser = authStorage.getUser;
  upsertUser = authStorage.upsertUser;

  // Tasks
  async getUserTasks(userId: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.userId, userId));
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
    return await db.select().from(notes).where(eq(notes.userId, userId));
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
}

export const storage = new DatabaseStorage();

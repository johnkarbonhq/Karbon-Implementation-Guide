import { users, implementationSteps, userProgress, migrationUploads, type User, type InsertUser, type ImplementationStep, type UserProgress, type MigrationUpload, type InsertUserProgress } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Implementation Steps
  getImplementationSteps(): Promise<ImplementationStep[]>;
  seedImplementationSteps(steps: any[]): Promise<void>;

  // User Progress
  getUserProgress(userId: string): Promise<(UserProgress & { step: ImplementationStep })[]>;
  updateUserProgress(userId: string, progress: InsertUserProgress): Promise<UserProgress>;

  // Migration Uploads
  getMigrationUploads(userId: string): Promise<MigrationUpload[]>;
  createMigrationUpload(upload: any): Promise<MigrationUpload>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Implementation Steps
  async getImplementationSteps(): Promise<ImplementationStep[]> {
    return await db.select().from(implementationSteps).orderBy(implementationSteps.order);
  }

  async seedImplementationSteps(steps: any[]): Promise<void> {
    const existing = await this.getImplementationSteps();
    if (existing.length === 0) {
      await db.insert(implementationSteps).values(steps);
    }
  }

  // User Progress
  async getUserProgress(userId: string): Promise<(UserProgress & { step: ImplementationStep })[]> {
    // Left join progress with steps to ensure we get all steps, even if not started? 
    // Actually, let's just query progress joined with steps.
    // If we want "all steps with status", we might need a different query logic or handle it in application logic.
    // For now, let's return all progress records joined with steps.
    
    // Ideally, we want to return ALL implementation steps, with the user's progress attached if it exists.
    // This is a bit complex with just one query if using relations purely.
    // Let's do a left join approach manually or just fetch steps and map progress.
    // Since we want to display the checklist, let's fetch all steps and their progress for this user.
    
    const allSteps = await this.getImplementationSteps();
    const progressRecords = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    
    // Map progress to steps
    return allSteps.map(step => {
      const progress = progressRecords.find(p => p.stepId === step.id);
      return {
        ...(progress || {
          id: 0, // dummy id
          userId,
          stepId: step.id,
          status: 'pending',
          completedAt: null,
          notes: null
        }),
        step
      };
    });
  }

  async updateUserProgress(userId: string, progress: InsertUserProgress): Promise<UserProgress> {
    // Check if exists
    const [existing] = await db.select().from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.stepId, progress.stepId)));

    if (existing) {
      const [updated] = await db.update(userProgress)
        .set({
          status: progress.status,
          notes: progress.notes,
          completedAt: progress.status === 'completed' ? new Date() : null
        })
        .where(eq(userProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(userProgress)
        .values({
          ...progress,
          userId,
          completedAt: progress.status === 'completed' ? new Date() : null
        })
        .returning();
      return created;
    }
  }

  // Migration Uploads
  async getMigrationUploads(userId: string): Promise<MigrationUpload[]> {
    return await db.select().from(migrationUploads).where(eq(migrationUploads.userId, userId));
  }

  async createMigrationUpload(upload: any): Promise<MigrationUpload> {
    const [created] = await db.insert(migrationUploads).values(upload).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();

import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import Auth and Chat models to export them from here
export * from "./models/auth";
export * from "./models/chat";

// Import user table reference for foreign keys
import { users } from "./models/auth";

// === IMPLEMENTATION STEPS ===
export const implementationSteps = pgTable("implementation_steps", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // 'Configuration', 'Data Migration', 'Integration'
  order: integer("order").notNull(),
  estimatedTime: text("estimated_time"), // e.g. "15 mins"
  docUrl: text("doc_url"), // Link to official Karbon docs
});

// === USER PROGRESS ===
export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Matches auth user id type (varchar)
  stepId: integer("step_id").notNull().references(() => implementationSteps.id),
  status: text("status").notNull().default("pending"), // 'pending', 'in_progress', 'completed', 'skipped'
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
});

// === MIGRATION FILES ===
export const migrationUploads = pgTable("migration_uploads", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  filename: text("filename").notNull(),
  fileType: text("file_type").notNull(), // 'contacts', 'work_templates', 'other'
  status: text("status").notNull().default("processing"), // 'processing', 'valid', 'invalid'
  validationResults: jsonb("validation_results"), // JSON object with errors/warnings
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===
export const insertStepSchema = createInsertSchema(implementationSteps);
export const insertProgressSchema = createInsertSchema(userProgress).omit({ 
  id: true, 
  completedAt: true 
});
export const insertUploadSchema = createInsertSchema(migrationUploads).omit({ 
  id: true, 
  createdAt: true,
  status: true,
  validationResults: true
});

// === TYPES ===
export type ImplementationStep = typeof implementationSteps.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type MigrationUpload = typeof migrationUploads.$inferSelect;

export type InsertUserProgress = z.infer<typeof insertProgressSchema>;

// Progress with Step details
export type ProgressWithStep = UserProgress & { step: ImplementationStep };

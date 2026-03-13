import { pgTable, serial, text, timestamp, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const clearanceRequestsTable = pgTable("clearance_requests", {
  id: serial("id").primaryKey(),
  trackingCode: text("tracking_code").notNull().unique(),
  researcherName: text("researcher_name").notNull(),
  researcherId: integer("researcher_id").notNull(),
  department: text("department").notNull(),
  researchTopic: text("research_topic").notNull(),
  description: text("description").notNull(),
  budget: numeric("budget", { precision: 12, scale: 2 }).notNull(),
  status: text("status").notNull().default("Pending Payment"),
  adviserId: integer("adviser_id"),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertClearanceSchema = createInsertSchema(clearanceRequestsTable).omit({ id: true, trackingCode: true, submittedAt: true, updatedAt: true });
export type InsertClearance = z.infer<typeof insertClearanceSchema>;
export type ClearanceRequest = typeof clearanceRequestsTable.$inferSelect;

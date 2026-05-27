import { bigint, boolean, integer, pgTable, text } from "drizzle-orm/pg-core"

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  name: text("name"),
  avatar_url: text("avatar_url"),
  theme: text("theme").notNull().default("light"),
  created_at: bigint("created_at", { mode: "number" }).notNull(),
  updated_at: bigint("updated_at", { mode: "number" }).notNull(),
})

export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  user_id: text("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  color: text("color").notNull().default("#6366F1"),
  emoji: text("emoji").default("📁"),
  is_archived: boolean("is_archived").notNull().default(false),
  created_at: bigint("created_at", { mode: "number" }).notNull(),
  updated_at: bigint("updated_at", { mode: "number" }).notNull(),
})

export const tasks = pgTable("tasks", {
  id: text("id").primaryKey(),
  user_id: text("user_id").notNull().references(() => users.id),
  project_id: text("project_id").references(() => projects.id),
  title: text("title").notNull(),
  description: text("description"),
  priority: text("priority").notNull().default("medium"),
  status: text("status").notNull().default("todo"),
  due_date: bigint("due_date", { mode: "number" }),
  completed_at: bigint("completed_at", { mode: "number" }),
  order: integer("order").notNull().default(0),
  created_at: bigint("created_at", { mode: "number" }).notNull(),
  updated_at: bigint("updated_at", { mode: "number" }).notNull(),
})

export const tags = pgTable("tags", {
  id: text("id").primaryKey(),
  user_id: text("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  color: text("color").notNull().default("#6366F1"),
  created_at: bigint("created_at", { mode: "number" }).notNull(),
})

export const task_tags = pgTable("task_tags", {
  task_id: text("task_id").notNull().references(() => tasks.id),
  tag_id: text("tag_id").notNull().references(() => tags.id),
})
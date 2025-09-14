import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Categories table
export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  color: text("color").default("#6B7280"),
});

// Pages table (multilingual support)
export const pages = pgTable("pages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  language: text("language").notNull().default("en"),
  categoryId: varchar("category_id").references(() => categories.id),
  tags: text("tags").array(),
  isPublished: boolean("is_published").default(true),
  views: integer("views").default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdBy: text("created_by").notNull(),
});

// Page revisions for version history
export const pageRevisions = pgTable("page_revisions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pageId: varchar("page_id").notNull().references(() => pages.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  editSummary: text("edit_summary"),
  revisionNumber: integer("revision_number").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: text("created_by").notNull(),
});

// Internal links between pages
export const pageLinks = pgTable("page_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromPageId: varchar("from_page_id").notNull().references(() => pages.id),
  toPageId: varchar("to_page_id").notNull().references(() => pages.id),
  linkText: text("link_text"),
});

// Schema validations
export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export const insertPageSchema = createInsertSchema(pages).omit({
  id: true,
  views: true,
  lastUpdated: true,
});

export const insertPageRevisionSchema = createInsertSchema(pageRevisions).omit({
  id: true,
  createdAt: true,
});

export const insertPageLinkSchema = createInsertSchema(pageLinks).omit({
  id: true,
});

// Types
export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Page = typeof pages.$inferSelect;
export type InsertPage = z.infer<typeof insertPageSchema>;

export type PageRevision = typeof pageRevisions.$inferSelect;
export type InsertPageRevision = z.infer<typeof insertPageRevisionSchema>;

export type PageLink = typeof pageLinks.$inferSelect;
export type InsertPageLink = z.infer<typeof insertPageLinkSchema>;

// Extended types for API responses
export type PageWithCategory = Page & {
  category?: Category;
  revisionCount: number;
};

export type SearchResult = {
  page: Page;
  category?: Category;
  score: number;
};

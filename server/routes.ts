import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPageSchema, insertCategorySchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid category data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create category" });
      }
    }
  });

  // Pages
  app.get("/api/pages", async (req, res) => {
    try {
      const { language, categoryId } = req.query;
      const pages = await storage.getPages(
        language as string | undefined,
        categoryId as string | undefined
      );
      res.json(pages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pages" });
    }
  });

  // Popular pages (must come before /:id route)
  app.get("/api/pages/popular", async (req, res) => {
    try {
      const { limit = "10", language } = req.query;
      const pages = await storage.getPopularPages(
        parseInt(limit as string, 10),
        language as string | undefined
      );
      res.json(pages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch popular pages" });
    }
  });

  app.get("/api/pages/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const page = await storage.getPage(id);
      
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }

      // Increment view count
      await storage.incrementPageViews(id);
      
      res.json(page);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch page" });
    }
  });

  app.get("/api/pages/slug/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const { language = "en" } = req.query;
      const page = await storage.getPageBySlug(slug, language as string);
      
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }

      // Increment view count
      await storage.incrementPageViews(page.id);
      
      res.json(page);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch page" });
    }
  });

  app.post("/api/pages", async (req, res) => {
    try {
      const pageData = insertPageSchema.parse(req.body);
      const page = await storage.createPage(pageData);
      res.status(201).json(page);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid page data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create page" });
      }
    }
  });

  app.put("/api/pages/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = insertPageSchema.partial().parse(req.body);
      const page = await storage.updatePage(id, updateData);
      
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      res.json(page);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid page data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update page" });
      }
    }
  });

  app.delete("/api/pages/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deletePage(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete page" });
    }
  });

  // Page revisions
  app.get("/api/pages/:id/revisions", async (req, res) => {
    try {
      const { id } = req.params;
      const revisions = await storage.getPageRevisions(id);
      res.json(revisions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch page revisions" });
    }
  });

  // Search
  app.get("/api/search", async (req, res) => {
    try {
      const { q: query, language } = req.query;
      
      if (!query || typeof query !== "string") {
        return res.status(400).json({ message: "Search query is required" });
      }

      const results = await storage.searchPages(query, language as string | undefined);
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Search failed" });
    }
  });


  const httpServer = createServer(app);
  return httpServer;
}

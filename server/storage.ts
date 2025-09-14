import {
  type Category,
  type InsertCategory,
  type Page,
  type InsertPage,
  type PageRevision,
  type InsertPageRevision,
  type PageLink,
  type InsertPageLink,
  type PageWithCategory,
  type SearchResult,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Categories
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Pages
  getPages(language?: string, categoryId?: string): Promise<PageWithCategory[]>;
  getPage(id: string): Promise<PageWithCategory | undefined>;
  getPageBySlug(slug: string, language?: string): Promise<PageWithCategory | undefined>;
  createPage(page: InsertPage): Promise<Page>;
  updatePage(id: string, page: Partial<InsertPage>): Promise<Page | undefined>;
  deletePage(id: string): Promise<boolean>;
  incrementPageViews(id: string): Promise<void>;

  // Page Revisions
  getPageRevisions(pageId: string): Promise<PageRevision[]>;
  getPageRevision(id: string): Promise<PageRevision | undefined>;
  createPageRevision(revision: InsertPageRevision): Promise<PageRevision>;

  // Page Links
  getPageLinks(pageId: string): Promise<PageLink[]>;
  createPageLink(link: InsertPageLink): Promise<PageLink>;

  // Search
  searchPages(query: string, language?: string): Promise<SearchResult[]>;

  // Popular pages
  getPopularPages(limit?: number, language?: string): Promise<PageWithCategory[]>;
}

export class MemStorage implements IStorage {
  private categories: Map<string, Category> = new Map();
  private pages: Map<string, Page> = new Map();
  private pageRevisions: Map<string, PageRevision> = new Map();
  private pageLinks: Map<string, PageLink> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed categories
    const techCategory: Category = {
      id: "tech-1",
      name: "Technology",
      slug: "technology",
      description: "Articles about technology and software development",
      color: "#3B82F6",
    };

    const scienceCategory: Category = {
      id: "science-1",
      name: "Science",
      slug: "science",
      description: "Scientific articles and research",
      color: "#10B981",
    };

    this.categories.set(techCategory.id, techCategory);
    this.categories.set(scienceCategory.id, scienceCategory);

    // Seed pages
    const reactPage: Page = {
      id: "page-1",
      slug: "react-framework-guide",
      title: "React Framework Guide",
      content: `# React Framework Guide

## Introduction

React is a popular JavaScript library for building user interfaces, particularly for web applications. Developed by Facebook (now Meta), React has revolutionized how developers approach front-end development by introducing concepts like component-based architecture and virtual DOM.

This comprehensive guide will walk you through the essential concepts of React development, from basic components to advanced patterns and best practices used in modern web applications.

## Getting Started

To begin with React development, you'll need to set up your development environment. The easiest way is to use Create React App, which provides a modern build setup with no configuration.

\`\`\`bash
npx create-react-app my-app
cd my-app
npm start
\`\`\`

## Components

Components are the building blocks of React applications. They let you split the UI into independent, reusable pieces, and think about each piece in isolation.

### Function Components

\`\`\`jsx
function Welcome(props) {
  return <h1>Hello, {props.name}</h1>;
}
\`\`\`

## Hooks

React Hooks allow you to use state and other React features without writing a class component.

### useState

\`\`\`jsx
import React, { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={() => setCount(count + 1)}>
        Click me
      </button>
    </div>
  );
}
\`\`\`

## Best Practices

1. Keep components small and focused
2. Use props for data flow
3. Implement proper error boundaries
4. Optimize performance with React.memo
5. Follow naming conventions`,
      summary: "A comprehensive guide to React framework covering components, hooks, and best practices",
      language: "en",
      categoryId: techCategory.id,
      tags: ["react", "javascript", "frontend", "web-development"],
      isPublished: true,
      views: 1234,
      lastUpdated: new Date("2024-01-15T10:00:00Z"),
      createdBy: "admin",
    };

    this.pages.set(reactPage.id, reactPage);
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(cat => cat.slug === slug);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { 
      ...insertCategory, 
      id,
      description: insertCategory.description || null,
      color: insertCategory.color || null
    };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: string, updateData: Partial<InsertCategory>): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;
    
    const updated = { ...category, ...updateData };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Pages
  async getPages(language?: string, categoryId?: string): Promise<PageWithCategory[]> {
    let pages = Array.from(this.pages.values());
    
    if (language) {
      pages = pages.filter(page => page.language === language);
    }
    
    if (categoryId) {
      pages = pages.filter(page => page.categoryId === categoryId);
    }

    return Promise.all(pages.map(async page => {
      const category = page.categoryId ? await this.getCategory(page.categoryId) : undefined;
      const revisionCount = Array.from(this.pageRevisions.values())
        .filter(rev => rev.pageId === page.id).length;
      
      return {
        ...page,
        category,
        revisionCount,
      };
    }));
  }

  async getPage(id: string): Promise<PageWithCategory | undefined> {
    const page = this.pages.get(id);
    if (!page) return undefined;

    const category = page.categoryId ? await this.getCategory(page.categoryId) : undefined;
    const revisionCount = Array.from(this.pageRevisions.values())
      .filter(rev => rev.pageId === page.id).length;

    return {
      ...page,
      category,
      revisionCount,
    };
  }

  async getPageBySlug(slug: string, language = "en"): Promise<PageWithCategory | undefined> {
    const page = Array.from(this.pages.values())
      .find(p => p.slug === slug && p.language === language);
    
    if (!page) return undefined;
    return this.getPage(page.id);
  }

  async createPage(insertPage: InsertPage): Promise<Page> {
    const id = randomUUID();
    const page: Page = {
      ...insertPage,
      id,
      views: 0,
      lastUpdated: new Date(),
      language: insertPage.language || "en",
      summary: insertPage.summary || null,
      categoryId: insertPage.categoryId || null,
      tags: insertPage.tags || null,
      isPublished: insertPage.isPublished || true,
    };
    this.pages.set(id, page);

    // Create initial revision
    const revision: PageRevision = {
      id: randomUUID(),
      pageId: id,
      title: page.title,
      content: page.content,
      summary: page.summary,
      editSummary: "Initial creation",
      revisionNumber: 1,
      createdAt: new Date(),
      createdBy: page.createdBy,
    };
    this.pageRevisions.set(revision.id, revision);

    return page;
  }

  async updatePage(id: string, updateData: Partial<InsertPage>): Promise<Page | undefined> {
    const page = this.pages.get(id);
    if (!page) return undefined;

    const updated = { ...page, ...updateData, lastUpdated: new Date() };
    this.pages.set(id, updated);

    // Create new revision if content changed
    if (updateData.content && updateData.content !== page.content) {
      const existingRevisions = Array.from(this.pageRevisions.values())
        .filter(rev => rev.pageId === id);
      const nextRevisionNumber = Math.max(...existingRevisions.map(r => r.revisionNumber), 0) + 1;

      const revision: PageRevision = {
        id: randomUUID(),
        pageId: id,
        title: updated.title,
        content: updated.content,
        summary: updated.summary,
        editSummary: updateData.summary || "Page updated",
        revisionNumber: nextRevisionNumber,
        createdAt: new Date(),
        createdBy: updateData.createdBy || page.createdBy,
      };
      this.pageRevisions.set(revision.id, revision);
    }

    return updated;
  }

  async deletePage(id: string): Promise<boolean> {
    const deleted = this.pages.delete(id);
    
    // Delete related revisions
    Array.from(this.pageRevisions.entries())
      .filter(([_, rev]) => rev.pageId === id)
      .forEach(([revId, _]) => this.pageRevisions.delete(revId));
    
    // Delete related links
    Array.from(this.pageLinks.entries())
      .filter(([_, link]) => link.fromPageId === id || link.toPageId === id)
      .forEach(([linkId, _]) => this.pageLinks.delete(linkId));

    return deleted;
  }

  async incrementPageViews(id: string): Promise<void> {
    const page = this.pages.get(id);
    if (page) {
      page.views = (page.views || 0) + 1;
      this.pages.set(id, page);
    }
  }

  // Page Revisions
  async getPageRevisions(pageId: string): Promise<PageRevision[]> {
    return Array.from(this.pageRevisions.values())
      .filter(rev => rev.pageId === pageId)
      .sort((a, b) => b.revisionNumber - a.revisionNumber);
  }

  async getPageRevision(id: string): Promise<PageRevision | undefined> {
    return this.pageRevisions.get(id);
  }

  async createPageRevision(insertRevision: InsertPageRevision): Promise<PageRevision> {
    const id = randomUUID();
    const revision: PageRevision = {
      ...insertRevision,
      id,
      createdAt: new Date(),
      summary: insertRevision.summary || null,
      editSummary: insertRevision.editSummary || null,
    };
    this.pageRevisions.set(id, revision);
    return revision;
  }

  // Page Links
  async getPageLinks(pageId: string): Promise<PageLink[]> {
    return Array.from(this.pageLinks.values())
      .filter(link => link.fromPageId === pageId);
  }

  async createPageLink(insertLink: InsertPageLink): Promise<PageLink> {
    const id = randomUUID();
    const link: PageLink = { 
      ...insertLink, 
      id,
      linkText: insertLink.linkText || null
    };
    this.pageLinks.set(id, link);
    return link;
  }

  // Search
  async searchPages(query: string, language?: string): Promise<SearchResult[]> {
    const lowercaseQuery = query.toLowerCase();
    const pages = Array.from(this.pages.values())
      .filter(page => {
        if (language && page.language !== language) return false;
        return page.title.toLowerCase().includes(lowercaseQuery) ||
               page.content.toLowerCase().includes(lowercaseQuery) ||
               page.tags?.some(tag => tag.toLowerCase().includes(lowercaseQuery));
      });

    return Promise.all(pages.map(async page => {
      const category = page.categoryId ? await this.getCategory(page.categoryId) : undefined;
      
      // Simple scoring algorithm
      let score = 0;
      if (page.title.toLowerCase().includes(lowercaseQuery)) score += 10;
      if (page.summary?.toLowerCase().includes(lowercaseQuery)) score += 5;
      if (page.content.toLowerCase().includes(lowercaseQuery)) score += 1;
      if (page.tags?.some(tag => tag.toLowerCase().includes(lowercaseQuery))) score += 3;

      return {
        page,
        category,
        score,
      };
    })).then(results => results.sort((a, b) => b.score - a.score));
  }

  // Popular pages
  async getPopularPages(limit = 10, language?: string): Promise<PageWithCategory[]> {
    let pages = Array.from(this.pages.values())
      .filter(page => language ? page.language === language : true)
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, limit);

    return Promise.all(pages.map(async page => {
      const category = page.categoryId ? await this.getCategory(page.categoryId) : undefined;
      const revisionCount = Array.from(this.pageRevisions.values())
        .filter(rev => rev.pageId === page.id).length;
      
      return {
        ...page,
        category,
        revisionCount,
      };
    }));
  }
}

export const storage = new MemStorage();

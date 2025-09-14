# Overview

This is a modern multilingual wiki application built with React and Express.js. The application allows users to create, edit, and view wiki articles with full version history tracking. It features a Wikipedia-like interface with category organization, search functionality, and support for multiple languages. The system is designed to be a collaborative knowledge base where users can contribute articles and maintain their revision history.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern React features
- **Routing**: Wouter for lightweight client-side routing with page-based navigation structure
- **State Management**: TanStack Query for server state management with caching and background updates
- **UI Framework**: Tailwind CSS with shadcn/ui components for consistent, accessible design system
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Styling**: CSS variables for theming with dark/light mode support via CSS custom properties

The frontend uses a component-based architecture with clear separation between pages, UI components, and business logic. The application supports internationalization with context-based language switching and persistent language preferences.

## Backend Architecture
- **Framework**: Express.js with TypeScript for API development
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **API Design**: RESTful APIs with structured error handling and request/response logging
- **Data Storage**: Pluggable storage interface with in-memory implementation for development
- **Development Server**: Vite integration for hot module replacement and development workflow

The backend implements a layered architecture with clear separation between routes, storage, and business logic. The storage layer uses an interface pattern allowing for different implementations.

## Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM for schema management and migrations
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment
- **Schema Management**: Type-safe schema definitions with automatic TypeScript type generation
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple

The database schema supports multilingual content with separate tables for categories, pages, page revisions, and internal linking between pages.

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL storage for persistence
- **User Context**: Basic user tracking for article creation and editing attribution
- **Access Control**: Simple authentication model with creator attribution for content

The current implementation uses a basic authentication model focused on content attribution rather than complex permission systems.

## External Dependencies
- **Database**: Neon Database (@neondatabase/serverless) for serverless PostgreSQL hosting
- **UI Components**: Radix UI primitives for accessible, unstyled component foundations
- **Form Validation**: Zod for runtime type validation and schema definition
- **Date Handling**: date-fns for date formatting and manipulation
- **Rich Text**: Planned rich text editor integration for content editing
- **Development Tools**: Replit-specific plugins for development environment integration
# Brutal Knights Chat Application

## Overview

Brutal Knights is a character-based chat application that allows users to interact with AI-powered fantasy warriors from a dark medieval world. The application features multiple pre-defined characters, each with unique personalities and backstories, powered by Claude AI for realistic character interactions. Users can create multiple conversations with different characters and engage in immersive roleplay experiences.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with a custom dark medieval theme
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Mobile Support**: Responsive design with mobile-first approach using custom hooks for device detection

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for chat and message management
- **Development Server**: Custom Vite integration for hot module replacement in development
- **Error Handling**: Centralized error middleware with structured JSON responses

### Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM
- **Schema Management**: Drizzle Kit for migrations and schema synchronization
- **Development Storage**: In-memory storage implementation for rapid development
- **Production Storage**: Neon Database serverless PostgreSQL integration

### Database Schema
- **Chats Table**: Stores conversation metadata (id, title, character_id, timestamps)
- **Messages Table**: Stores individual messages with role-based structure (user/assistant)
- **Relationships**: Foreign key constraints with cascade delete for data integrity

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Security**: CORS configuration and credential handling for cross-origin requests
- **Development**: Simplified authentication flow for rapid prototyping

## External Dependencies

### AI Integration
- **Anthropic Claude API**: Primary AI service for character responses using Claude Sonnet 4 model
- **API Configuration**: Environment-based API key management with fallback handling
- **Character Prompting**: Dynamic system prompt generation based on character lore and personality

### Database Services
- **Neon Database**: Serverless PostgreSQL for production deployments
- **Connection Management**: Environment-based database URL configuration
- **Migration System**: Automated schema deployment through Drizzle Kit

### Development Tools
- **Replit Integration**: Custom Vite plugins for Replit environment compatibility
- **Hot Reload**: Development banner and error overlay for enhanced debugging
- **Build System**: ESBuild for server-side bundling and Vite for client-side builds

### UI and Styling
- **Radix UI**: Comprehensive primitive components for accessibility and functionality
- **Lucide Icons**: Icon library for consistent visual elements
- **Font Integration**: Google Fonts (Inter) for typography
- **CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer

### Utility Libraries
- **Date Handling**: date-fns for timestamp formatting and manipulation
- **Validation**: Zod for runtime type checking and API request validation
- **Class Management**: clsx and class-variance-authority for dynamic styling
- **Development**: tsx for TypeScript execution and hot reloading
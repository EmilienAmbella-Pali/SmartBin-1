# SmartBin - Waste Collection Management App

## Overview

SmartBin is a comprehensive web application designed to help households and organizations manage waste bin collections efficiently. The system supports multiple profiles per account (e.g., per property/household), automated reminder notifications via email and SMS, and features an AI-powered calendar scanning capability to import collection schedules from paper calendars.

The application provides a Google Calendar-style interface for viewing collection schedules, supports full internationalization (i18n), and includes sophisticated bin management with color-coding and recurrence scheduling. Users can create and manage multiple bin types with customizable notification preferences and collection schedules.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for build tooling
- **UI Framework**: Tailwind CSS with shadcn/ui component library for consistent design system
- **State Management**: Zustand for client-side state (language preferences), TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Internationalization**: Custom i18n implementation with translation files and language context provider
- **Form Handling**: React Hook Form with Zod validation schemas for type-safe form management
- **Date Management**: date-fns library for date manipulation and formatting

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Database ORM**: Drizzle ORM with PostgreSQL as the primary database
- **Authentication**: Replit OAuth integration with session-based authentication using express-session
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple
- **API Design**: RESTful API endpoints with centralized error handling and request logging middleware

### Database Design
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Schema Management**: Drizzle migrations with schema definitions in TypeScript
- **Key Tables**: 
  - Users (authentication and profile data)
  - Profiles (household/property management)
  - Bins (waste container definitions with colors and types)
  - Collection Schedules (recurring collection dates)
  - Contacts (notification recipients)
  - Sessions (authentication session storage)

### Authentication & Authorization
- **Primary Auth**: Replit OAuth with OpenID Connect integration
- **Session Management**: Secure HTTP-only cookies with configurable TTL (7 days default)
- **Token Strategy**: Server-side session validation with passport.js integration
- **Security**: CSRF protection through session validation and secure cookie configuration

### Component Architecture
- **Design System**: shadcn/ui components with custom theming and CSS variables
- **Component Structure**: Atomic design principles with reusable UI components
- **Form Components**: Specialized form components for bin creation, profile management, and settings
- **Calendar Components**: Custom calendar view with month/week toggle and event visualization
- **Modal System**: Dialog-based forms for bin creation and calendar scanning workflows

### Development & Build System
- **Build Tool**: Vite with React plugin for fast development and optimized production builds
- **Development Server**: Express.js with Vite middleware integration for full-stack development
- **Static Assets**: Vite-managed asset pipeline with path resolution aliases
- **TypeScript**: Strict TypeScript configuration with path mapping for clean imports
- **Code Quality**: ESLint and TypeScript compiler for code quality and type safety

## External Dependencies

### Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling via @neondatabase/serverless
- **Drizzle ORM**: Type-safe database operations with automatic schema generation and migrations

### Authentication Services
- **Replit OAuth**: Primary authentication provider using OpenID Connect
- **Additional OAuth**: Configurable support for Google, GitHub, Facebook, Twitter, and Yahoo OAuth providers

### Communication Services
- **SendGrid**: Transactional email service for automated bin collection reminders and notifications
- **Twilio**: SMS service for text message notifications with E.164 phone number formatting and regulatory compliance

### AI & Computer Vision
- **Tesseract.js**: Client-side OCR for paper calendar scanning and text extraction
- **OpenCV**: Server-side computer vision for advanced image processing and color detection
- **Custom AI Pipeline**: Automated detection of colored dates on paper calendars for schedule import

### UI & Styling
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives
- **Radix UI**: Headless UI components for accessibility and customization
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **React Icons**: Icon library with FontAwesome and Lucide icon sets

### Development Tools
- **Replit Integration**: Development environment integration with replit-specific plugins and error overlays
- **Vite Plugins**: Development tooling including runtime error modals and cartographer for replit
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer plugins
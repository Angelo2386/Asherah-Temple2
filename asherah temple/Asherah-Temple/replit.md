# The Asherah Temple - Replit Agent Guide

## Overview
This React-based single-page application, "Asherah Temple: Sacred Mysteries of Creation" at asherah-temple.app, is a mystical storytelling website. It features the sacred narrative of Asherah and cosmic creation with a minimalist red and black theme, unified hamburger navigation, and a clean mystical aesthetic. Designed as a spiritual digital experience, it offers a fully responsive design optimized for desktop and mobile devices.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom cosmic theme variables
- **UI Components**: Radix UI primitives with shadcn/ui
- **Routing**: Wouter
- **State Management**: TanStack Query
- **Fonts**: Google Fonts (Playfair Display, Inter, Crimson Text)
- **UI/UX Decisions**: Minimalist red and black theme, clean interface with red accents and gray text on black cards, unified hamburger navigation for both desktop and mobile, full responsiveness with a mobile-first approach.
- **Key Components**: Cosmic Background, Chapter Section, Sidebar Navigation, Progress Indicator.
- **Custom Hooks**: `useScrollProgress`, `useIsMobile`, `useToast`.

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript
- **API**: RESTful API structure (minimal implementation)
- **Session Management**: connect-pg-simple for PostgreSQL session storage

### Data Storage
- **Database**: PostgreSQL (configured)
- **ORM**: Drizzle ORM with Neon Database serverless driver
- **Migrations**: Drizzle Kit
- **Current Storage**: In-memory for development (MemStorage class), transitioning to persistent PostgreSQL.

### Data Flow
Static story content embedded in React components. User interaction drives smooth scrolling navigation. Visual feedback includes progress tracking and animated elements. Responsive behavior adapts layout and navigation to different screen sizes.

## External Dependencies

### Core
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: UI primitive components
- **drizzle-orm & drizzle-kit**: Database ORM and migration tools
- **wouter**: Lightweight client-side routing

### Development Tools
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Replit-specific tooling
- **tsx**: TypeScript execution for development server

### UI and Styling
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx & tailwind-merge**: Conditional class name utilities
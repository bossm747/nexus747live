# Team VJLAI Transaction Management System

## Overview

The Team VJLAI Transaction Management System (formerly Team Pachinko) is an automated web-based platform designed to streamline player chip top-ups and withdrawals for 747 Online Casino. The system replaces manual screenshot-based transaction processing with an automated solution that integrates payment gateways and casino dashboard automation, reducing processing times from 15-30 minutes to 2-5 minutes while enhancing security and eliminating fraud risks.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens

**Design Decisions:**
- **Component-based architecture**: Modular UI components stored in `client/src/components/ui/` following shadcn/ui patterns for consistency and reusability
- **Path aliasing**: Configured TypeScript paths (`@/`, `@shared/`, `@assets/`) for clean imports across the application
- **Responsive design**: Mobile-first approach with breakpoint utilities and mobile detection hooks
- **Theme system**: CSS variables-based theming with support for light/dark modes and brand colors (primary red #DC2626)

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js for the REST API server
- TypeScript for type safety across the stack
- Drizzle ORM for database interactions
- Neon serverless PostgreSQL as the database
- OpenID Connect (via Replit) for authentication
- Express session management with PostgreSQL storage

**Design Decisions:**
- **Monorepo structure**: Shared schema definitions in `shared/` folder accessible to both client and server
- **Type-safe API**: Zod schemas for runtime validation of transaction data and API requests
- **Session-based authentication**: Secure cookie-based sessions stored in PostgreSQL with 1-week TTL
- **Middleware pattern**: Request logging, JSON parsing with raw body capture, and authentication guards
- **Storage abstraction**: Interface-based storage layer (`IStorage`) for database operations, allowing easy mocking and testing

### Database Schema

**Core Tables:**
- **users**: Stores user profiles with casino credentials, contact info, balance tracking, and admin flags
- **transactions**: Records all financial transactions with status tracking, payment details, and metadata
- **transactionLogs**: Audit trail for transaction state changes and processing steps
- **sessions**: Persistent session storage for authentication (Replit Auth requirement)

**Key Design Patterns:**
- UUID primary keys for security and scalability
- Enum-based transaction status (`pending`, `processing`, `completed`, `failed`, `cancelled`, `refunded`)
- JSONB metadata fields for flexible data storage
- Timestamp tracking for created/updated dates
- Decimal precision for monetary values (12,2)

### Authentication & Authorization

**Authentication Flow:**
- Replit OpenID Connect (OIDC) integration for secure user authentication
- Passport.js strategy for OIDC handling
- Session persistence using connect-pg-simple with PostgreSQL backend
- User profile synchronization on login (upsert pattern)

**Security Measures:**
- HTTP-only secure cookies for session tokens
- CSRF protection through session validation
- Route-level authentication middleware (`isAuthenticated`)
- Admin role checking for privileged operations

### Transaction Processing System

**Transaction Lifecycle:**
1. User initiates transaction (top-up or withdrawal)
2. Server validates and creates transaction record with `pending` status
3. Async processing updates status to `processing`
4. External integrations (NexusPay/747 Casino automation) execute
5. Final status update to `completed`, `failed`, or other terminal state
6. Transaction logs track each state transition

**Business Logic:**
- Fee calculation and validation
- Balance verification for withdrawals
- Payment method routing (GCash, bank transfer, etc.)
- Reference number generation and tracking
- Automated status progression with simulated delays (demo mode)

## External Dependencies

### Third-Party Services

**Payment Gateway:**
- NexusPay integration planned for secure payment processing
- Multiple payment methods supported (GCash, bank transfers)

**Casino Integration:**
- Browser automation (Puppeteer/Playwright) to interact with 747 Casino agent dashboard
- Automated chip loading/unloading operations

**Database:**
- Neon serverless PostgreSQL for production database hosting
- WebSocket connections via `@neondatabase/serverless` driver

**Authentication:**
- Replit OIDC provider for user authentication and identity management
- OpenID Client library for protocol implementation

### Key NPM Packages

**UI Components:**
- @radix-ui/* - Unstyled, accessible component primitives (30+ components)
- class-variance-authority - Type-safe component variants
- tailwindcss - Utility-first CSS framework
- lucide-react - Icon library

**Data Management:**
- @tanstack/react-query - Server state and caching
- drizzle-orm - Type-safe SQL query builder
- drizzle-zod - Schema validation integration
- zod - Runtime type validation

**Development Tools:**
- tsx - TypeScript execution for development
- esbuild - Fast JavaScript bundler for production builds
- vite - Frontend build tool with HMR
- @replit/vite-plugin-* - Replit-specific development enhancements
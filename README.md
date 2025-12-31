# Memtime Integration Task

A React application for managing time entries with a hierarchical view of Clients, Projects, and Tasks.

## Tech Stack

- **React 19** with TypeScript
- **Vite** for fast development and building
- **TailwindCSS** for styling
- **React Query** for data fetching and caching
- **Lucide React** for icons

## Features

### Task 1: Hierarchical Tree View
- Displays Clients → Projects → Tasks in an expandable tree structure
- Lazy-loads data on expand to minimize API calls
- Error handling for nested queries with visual feedback
- Accessible with proper ARIA attributes

### Task 2: Time Entries List
- Paginated list view of time entries
- Displays: ID, Task ID, Comment, Start, End, Created At
- Edit button to modify existing entries
- Responsive table with overflow handling

### Task 3: Create/Update Time Entry Form
- Create new time entries with Task ID, Comment, Start/End times
- Edit existing entries (click Edit in the list)
- Client-side validation with clear error messages
- Proper timezone handling for datetime-local inputs
- Success/error feedback

## Rate Limiting & Backoff

The API allows **15 requests per 60 seconds**. This app includes:

- **Request queue**: Enforces the 15/60 limit locally with proper async tracking
- **Automatic retry**: On 429, retries up to 3 times with exponential backoff
- **Visual banner**: Shows countdown when rate limit is exceeded
- **Smart caching**: React Query caches data to reduce redundant requests

## Getting Started

```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Then edit .env and set VITE_API_KEY

# Start development server
npm run dev

# Run linting
npm run lint

# Build for production
npm run build
```

## Project Structure

```
src/
├── vite-env.d.ts           # Vite environment variable typings
├── api/
│   └── client.ts           # API client with rate limiting and typed errors
├── components/
│   ├── ui/                  # Reusable UI components
│   │   ├── LoadingSpinner.tsx
│   │   ├── ErrorMessage.tsx
│   │   ├── EmptyState.tsx
│   │   └── index.ts
│   ├── TreeView.tsx         # Hierarchical client/project/task view
│   ├── TimeEntriesList.tsx  # Paginated time entries table
│   ├── TimeEntryForm.tsx    # Create/update form with validation
│   └── RateLimitBanner.tsx  # Rate limit warning banner
├── context/
│   ├── rateLimitState.ts    # Context definition
│   └── RateLimitContext.tsx # Provider component
├── hooks/
│   └── useRateLimit.ts      # Rate limit hook
├── lib/
│   ├── constants.ts         # Application constants
│   └── utils.ts             # Shared utility functions
├── types/
│   └── index.ts             # TypeScript interfaces with proper types
├── App.tsx                  # Main app with providers and routing
└── main.tsx                 # Entry point
```

## Architecture Decisions

### 1. Separation of Concerns
- **API layer**: Handles all HTTP communication, rate limiting, and error handling
- **Components**: Pure UI with minimal logic
- **Hooks**: Reusable stateful logic
- **Context**: Global state management for cross-cutting concerns
- **Utils**: Pure utility functions

### 2. Type Safety
- Union types for entity status instead of generic strings
- Base interfaces for common entity fields
- Typed error class for API errors
- Proper TypeScript strict mode compliance

### 3. Rate Limit Handling
- Request queue properly tracks in-flight async requests
- Exponential backoff on 429 responses
- React context for UI feedback instead of global callbacks
- Cleanup function to prevent memory leaks

### 4. Error Handling
- Component-level error UI states
- Visual feedback for all error states
- Nested query errors shown inline in tree view
- Form validation with specific error messages

### 5. Accessibility
- Proper ARIA roles and labels
- Keyboard navigation support
- Screen reader friendly loading states
- Tabs and tree hierarchy support keyboard interaction

### 6. Performance
- Lazy loading for tree hierarchy
- Query caching with appropriate stale times
- Memoized computations where needed
- Minimal re-renders with proper state management

## API Configuration

- **Base URL**: `https://interview-api.memtime-demo.deno.net/api/v1`
- **API Key**: Set via `.env` (`VITE_API_KEY`). See `.env.example`
- **Rate Limit**: 15 requests per 60 seconds

## Author

Mina Sayed - Senior JavaScript Engineer Candidate

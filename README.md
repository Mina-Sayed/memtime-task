
---

# Memtime Integration Task

A production-ready React application demonstrating integration with the Memtime API, focusing on real-world concerns such as hierarchical data fetching, pagination, rate limiting, and error handling.

This project was implemented as a **front-end focused solution**, consuming an existing REST API and emphasizing **clean architecture, scalability, and user experience**.

---

## ✨ Features

### 1. Hierarchical Tree View (Clients → Projects → Tasks)

* Expandable tree structure with clear visual hierarchy
* Lazy-loaded projects and tasks to minimize API calls
* Inline loading and error states per tree level
* Keyboard accessible and ARIA-compliant

### 2. Time Entries Management

* Paginated list of authenticated user’s time entries
* Displays: ID, Task ID, Comment, Start, End, Created At
* Edit flow integrated directly from the list
* Responsive table with overflow handling

### 3. Create / Update Time Entry

* Unified form for create and update actions
* Client-side validation with meaningful error messages
* ISO 8601 date handling with correct timezone conversion
* Clear success and error feedback

### 4. Rate Limiting & Resilience

The API allows **15 requests per 60 seconds**. The application proactively handles this with:

* Local request queue to track in-flight requests
* Automatic retry with exponential backoff on HTTP 429
* Visual rate-limit banner with countdown feedback
* React Query caching to reduce redundant requests

---

## 🧱 Tech Stack

* **React 19 + TypeScript**
* **Vite** – fast development and optimized builds
* **Tailwind CSS** – utility-first styling
* **@tanstack/react-query** – data fetching, caching, pagination
* **Lucide React** – icons

---

🗂️ Project Structure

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

---

## 🧠 Architecture & Design Decisions

### Separation of Concerns

* **API layer**: handles HTTP, rate limiting, retries, and error normalization
* **Components**: focused purely on UI rendering
* **Hooks**: reusable stateful logic
* **Context**: cross-cutting concerns (rate limit state)
* **Utilities**: pure, side-effect-free helpers

### Type Safety

* Strict TypeScript configuration
* Shared base interfaces for common fields
* Typed API error class for predictable error handling
* Union types for entity status fields

### Performance

* Lazy loading for hierarchical data
* Query caching with appropriate stale times
* Memoization where necessary to reduce re-renders

### Accessibility

* ARIA roles for tree and tabular structures
* Keyboard navigation support
* Screen-reader friendly loading and error states

---

## ⚖️ Trade-offs & Assumptions

* Projects and tasks are fetched **on demand** to avoid unnecessary API calls.
* Client-side rate limiting is implemented to protect against accidental bursts.
* Assumed `taskId` is known and valid when creating a time entry (based on API design).
* Delete time entry UI was intentionally omitted to keep scope aligned with task requirements.
* No global state library (Redux) was used, as Context + hooks sufficiently cover the required shared state.

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Set VITE_API_KEY in .env

# Start development server
npm run dev

# Run linting
npm run lint

# Build for production
npm run build
```

---

## 🔌 API Configuration

* **Base URL**: `https://interview-api.memtime-demo.deno.net/api/v1`
* **Authentication**: Bearer token via `Authorization` header
* **Rate Limit**: 15 requests / 60 seconds

---

## 👤 Author

**Mina Sayed**
Senior JavaScript Engineer Candidate

---

## 📝 Notes for Reviewers

This implementation intentionally focuses on:

* Real-world API constraints
* Scalability and maintainability
* Clear architectural boundaries
* Code readability and interview discussion value

I’m happy to walk through the solution, design decisions, and possible improvements during the interview.

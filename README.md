# THA: Setup Reverse ETL to Webhook

A simplified Reverse ETL setup flow that allows a user to:

- Connect to a Postgres data warehouse  
- Select a table to sync  
- Map source columns to nested JSON fields  
- Preview the transformed JSON payload that would be sent to a webhook  

See `INSTRUCTIONS.md` for the original requirements and evaluation criteria.

---

## Architecture

- **Frontend:** React + TypeScript (Vite)  
- **Backend:** Node.js (Express) + TypeScript  
- **Database:** Postgres (Docker)  
- **Communication:** REST API (frontend → backend)  

All database connectivity is handled server-side.  
The frontend never connects directly to Postgres.

No persistence or authentication is implemented, as per assignment scope.

---

## Prerequisites

- Docker  
- Docker Compose  
- Node.js (v18+)  
- npm  

---

## Quick Start

### 1. Start the seeded database

```bash
npm run start-customer-db
```
This command:

* Starts the PostgreSQL container
* Waits for it to be healthy
* Automatically seed the database with 20 realistic users
* Display the connection DSN and credentials

### 2. Start the application (API + Web) from the project root
```
npm run dev
```
This starts both:

API at http://localhost:3000

Web app at http://localhost:5173

### Usage Flow

* Paste the Postgres connection string and test the connection.
* Load available tables and select one (e.g. public.users).
* Map source columns to JSON target paths (dot notation supported).
* Generate a preview of the transformed payload.
* Optionally copy the generated JSON.

#### Mapping Behavior

* Dot notation supports nested objects (e.g. user.name.first)
* Invalid target paths are rejected server-side
* Unknown source columns generate warnings
* Preview is limited to 1–100 rows (validated server-side)
* JSON is dynamically generated per row using a safe setByPath utility

#### Example mapping:
```
first_name → user.name.first
last_name  → user.name.last
email      → user.email
date_of_birth → user.profile.dateOfBirth
```

#### Produces:
```
{
  "user": {
    "name": {
      "first": "Jane",
      "last": "Doe"
    },
    "email": "jane@example.com",
    "profile": {
      "dateOfBirth": "1990-03-15T00:00:00.000Z"
    }
  }
}
```
### Assumptions & Trade-offs

* Only Postgres is supported
* No authentication
* No configuration persistence (state resets on refresh)
* Only dot-notation object nesting (no arrays or advanced JSONPath)
* Dates are returned in ISO format (default Node serialization)
* No actual webhook execution — preview only

The focus was on delivering a complete, functional vertical slice within the expected time scope, with sensible structure and room for extension.

### Linting & Formatting

Both api and web use:

* ESLint
* Prettier

Run:
```
 npm run lint
 npm run format
```

### Notes

This solution prioritizes:

* Clear separation of concerns
* Pragmatic API design
* Safe database access
* Minimal but extensible architecture
* Product-oriented UX decisions within scope


### What I Would Improve With More Time

* Persist configurations (localStorage or backend storage)
* Connection pooling and metadata caching
* Richer mapping capabilities:
  * Static values
  * Field transforms (e.g. date formatting)
  * Default values / coalescing
* Improved JSON viewer (collapsible tree view)
* Webhook destination configuration and dry-run execution
* Enhanced validation and inline path feedback in the UI
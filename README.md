# Infinite Alchemy

A full-stack web application that combines elements to create new ones using AI-powered alchemy. Built with Effect, Vue 3, PostgreSQL, and Anthropic's Claude API.

## Features

- **AI-Powered Combinations**: Combine elements using Claude Haiku 4.5 to generate creative new elements
- **Persistent Storage**: PostgreSQL database with Drizzle ORM for type-safe queries
- **Smart Caching**: Redis-powered caching layer for optimized performance
- **Type-Safe API**: Full-stack TypeScript with schema-first API design
- **Modern Frontend**: Vue 3 with Vite for a fast, reactive user experience
- **Docker Ready**: Complete containerization with Docker Compose

## Tech Stack

### Backend
- **[Effect](https://effect.website/)** - Functional effect system for TypeScript
- **[@effect/platform](https://effect.website/docs/platform/introduction)** - HTTP server and platform abstraction
- **[@effect/ai](https://effect.website/docs/ai/introduction)** - AI integration with Anthropic Claude
- **[Drizzle ORM](https://orm.drizzle.team/)** - Type-safe database queries
- **PostgreSQL 13** - Primary database
- **Redis Stack** - Caching layer
- **Node.js 22** - Runtime
- **TypeScript 5.6** - Type safety

### Frontend
- **[Vue 3](https://vuejs.org/)** - Progressive JavaScript framework
- **[Vue Router 5](https://router.vuejs.org/)** - Client-side routing
- **[Vite 7](https://vite.dev/)** - Build tool and dev server
- **TypeScript 5.9** - Type safety

## Project Structure

```
infinite-alchemy/
├── back/                   # Backend application
│   ├── src/
│   │   ├── server.ts      # Server entry point
│   │   ├── lib/           # Core services (database, cache, config)
│   │   └── modules/       # Feature modules (elements, combinations)
│   └── docker/            # Docker configuration
├── front/                  # Frontend application
│   ├── src/
│   │   ├── main.ts        # Vue app entry point
│   │   ├── App.vue        # Root component
│   │   └── router/        # Route definitions
│   └── public/            # Static assets
└── compose.yaml           # Docker Compose configuration
```

## Prerequisites

- **Docker** and **Docker Compose**
- **Node.js 22** (for local development)
- **pnpm 10.14+** (package manager)
- **Anthropic API Key** (for AI functionality)

## Quick Start

### Using Docker (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd infinite-alchemy
```

2. Create a `.env` file in the root directory:
```env
# Anthropic API Configuration
ANTHROPIC_API_KEY=your_api_key_here

# Database Configuration
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=infinite_alchemy

# Redis Configuration
REDIS_PASSWORD=redis_password
```

3. Start all services:
```bash
# Development mode (with admin UIs)
docker compose up

# Production mode
docker compose -f compose.yaml up
```

4. Access the application:
- **API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/docs
- **Adminer** (DB UI): http://localhost:8079 (dev mode only)
- **Redis Insight**: http://localhost:8070 (dev mode only)

### Local Development

#### Backend

```bash
cd back
pnpm install
pnpm dev
```

#### Frontend

```bash
cd front
pnpm install
pnpm dev
```

## API Endpoints

### Health Check
```http
GET /health
```
Returns the server status and current timestamp.

### List Elements
```http
GET /elements?limit=20&cursor=<cursor>
```
Returns paginated list of elements.

**Query Parameters:**
- `limit` (optional): Number of items per page (default: 20, max: 100)
- `cursor` (optional): Cursor for pagination

**Response:**
```json
{
  "items": [
    {
      "id": "uuid",
      "name": "Fire",
      "emoji": "🔥",
      "createdAt": "2026-03-18T00:00:00.000Z"
    }
  ],
  "nextCursor": "cursor-string"
}
```

### Combine Elements
```http
POST /combinations/combine
Content-Type: application/json

{
  "elementAId": "uuid",
  "elementBId": "uuid"
}
```
Combines two elements using AI to create a new element.

**Response:**
```json
{
  "id": "uuid",
  "name": "Steam",
  "emoji": "💨",
  "createdAt": "2026-03-18T00:00:00.000Z"
}
```

## Database Schema

### Elements Table
```typescript
{
  id: uuid (primary key)
  name: string (unique)
  emoji: string
  createdAt: timestamp
}
```

### Combinations Table
```typescript
{
  id: uuid (primary key)
  elementAId: uuid (foreign key)
  elementBId: uuid (foreign key)
  resultId: uuid (foreign key)
}
```
**Note**: Combinations are bidirectional - "Fire + Water" and "Water + Fire" produce the same result.

## Default Elements

The application seeds with four basic elements:
- 🔥 Fire
- 💧 Water
- 🌏 Earth
- ☁️ Air

## Development Tools

### Database Migrations

```bash
cd back

# Generate migration
pnpm drizzle-kit generate

# Apply migrations
pnpm drizzle-kit migrate

# Open Drizzle Studio
pnpm drizzle-kit studio
```

### Testing

```bash
# Backend tests
cd back
pnpm test

# Frontend tests
cd front
pnpm test
```

### Linting & Formatting

```bash
# Backend
cd back
pnpm lint
pnpm format

# Frontend
cd front
pnpm lint
pnpm format
```

## Docker Services

### Production (`compose.yaml`)
- **app**: Backend server (port 3000)
- **postgres**: PostgreSQL 13 database
- **redis**: Redis Stack for caching

### Development (`compose.override.yaml`)
Includes all production services plus:
- **adminer**: Database UI (port 8079)
- **redis-insight**: Redis UI (port 8070)

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude | Yes |
| `POSTGRES_USER` | PostgreSQL username | Yes |
| `POSTGRES_PASSWORD` | PostgreSQL password | Yes |
| `POSTGRES_DB` | PostgreSQL database name | Yes |
| `REDIS_PASSWORD` | Redis password | Yes |

## Architecture

### Backend Architecture

The backend uses the **Effect** functional programming library for:
- **Composable Services**: DatabaseService, CacheService, ElementsService, CombinationService
- **Layer Pattern**: Dependency injection with Effect Layers
- **Type-Safe Errors**: Custom error types with proper handling
- **Schema-First API**: Automatic API documentation and validation

### AI Integration

Element combinations are generated using:
- **Model**: Claude Haiku 4.5 (fast, cost-effective)
- **Prompt**: Custom system prompt for alchemy-style combinations
- **Caching**: Results cached in Redis to avoid duplicate API calls

## License

[Add your license here]

## Contributing

[Add contribution guidelines here]

## Support

[Add support information here]

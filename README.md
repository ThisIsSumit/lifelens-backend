# LifeLens (AR First Aid) Backend

Production-ready Node.js + Express backend for emergency response, responder operations, realtime communication, and rewards.

## Stack
- Node.js 20+
- Express.js + Mongoose + MongoDB
- Redis + BullMQ
- Socket.IO
- JWT access/refresh auth
- Firebase Admin SDK (FCM)
- Cloudinary uploads
- Zod validation
- Swagger docs (`/docs`)
- Pino logging
- Helmet + CORS + rate limiting
- Jest + Supertest
- Docker + docker-compose

## Run
1. Copy `.env.example` to `.env`
2. Install dependencies: `npm install`
3. Start dev server: `npm run dev`
4. API docs: `http://localhost:3000/docs`

## Docker
- Start all services: `docker compose up --build`

## Seed
- `npm run seed`

## Test
- `npm test`

## Health
- `GET /api/v1/health/live`
- `GET /api/v1/health/ready`

## Realtime
Socket auth via JWT (`auth.token`) and rooms:
- `user:{userId}`
- `chat:{chatId}`
- `emergency:{emergencyId}`

Events:
- `chat:send`, `chat:new`, `chat:read`
- `emergency:new`, `emergency:assigned`, `emergency:status`, `emergency:location`
- `typing:start`, `typing:stop`, `notification:new`

## API contract
See `src/docs/api-contract.md`.

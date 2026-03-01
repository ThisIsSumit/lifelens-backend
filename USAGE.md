# Usage Instructions

## Running Locally

### Prerequisites
- Node 20+
- Docker (for MongoDB + Redis)
- Or local MongoDB/Redis running

### Setup
```bash
cd ar-first-aid-backend
cp .env.example .env
npm install
```

### Environment Variables
Edit `.env`:
- `MONGODB_URI`: MongoDB connection (local/Atlas)
- `REDIS_URL`: Redis URL (local/remote)
- Firebase credentials (optional for push notifications)
- Cloudinary keys (optional for uploads)

### Development Server
```bash
npm run dev
# Listens on http://localhost:4000
# Docs: http://localhost:4000/docs
```

### With Docker Compose
```bash
docker compose up --build
# All services with hot-reload
```

## Testing

```bash
npm test
```

Only unit tests run locally (MongoDB Memory Server + mocked Redis).

## Seeding

```bash
npm run seed
```

Creates:
- 3 test users (user@lifelens.app, responder@lifelens.app, admin@lifelens.app)
- Password: `Password@123`
- Sample medical profiles, responder profiles, and chat

## Production

### Building
```bash
npm ci --production
npm run build
```

### Running
```bash
NODE_ENV=production npm start
```

## Health Checks

```bash
curl http://localhost:4000/api/v1/health/live
curl http://localhost:4000/api/v1/health/ready
```

## API Documentation

- **Swagger**: http://localhost:4000/docs
- **Postman**: Import `/postman/LifeLens.postman_collection.json`

## Key Endpoints

### Authentication
```bash
# Signup
curl -X POST http://localhost:4000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"fullName":"John","email":"john@example.com","password":"Pass@123"}'

# Login
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"Pass@123"}'

# Stores accessToken and refreshToken
```

### Emergencies
```bash
# Create emergency (user must be authenticated)
curl -X POST http://localhost:4000/api/v1/emergencies \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type":"cardiac",
    "severity":"critical",
    "lat":12.97,
    "lng":77.59,
    "address":"Hospital St, City"
  }'

# List my emergencies
curl -X GET http://localhost:4000/api/v1/emergencies/me \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# Get emergency detail
curl -X GET http://localhost:4000/api/v1/emergencies/{id} \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

### Chat
```bash
# Get or create chat with user
curl -X POST http://localhost:4000/api/v1/chats \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"withUserId":"{userId}"}'

# Send message
curl -X POST http://localhost:4000/api/v1/chats/{chatId}/messages \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello!"}'
```

### Responder Profile
```bash
# Apply to become responder
curl -X POST http://localhost:4000/api/v1/responders/apply \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# Accept ethics
curl -X POST http://localhost:4000/api/v1/responders/ethics-agreement \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# Set availability
curl -X PATCH http://localhost:4000/api/v1/responders/me/availability \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"availability":"online"}'
```

### Socket.IO (Real-time)

Connect with JWT token in auth:
```javascript
const socket = io('http://localhost:4000', {
  auth: { token: accessToken }
});

// Join rooms
socket.emit('chat:join', { chatId: 'xxx' });
socket.emit('emergency:join', { emergencyId: 'xxx' });

// Listen
socket.on('emergency:new', (data) => console.log('New emergency', data));
socket.on('chat:new', (msg) => console.log('New message', msg));
socket.on('emergency:status', (update) => console.log('Status:', update.status));
socket.on('notification:new', (notif) => console.log('Notification', notif));
```

## Troubleshooting

### MongoDB connection fails
- Ensure MongoDB is running: `docker compose up mongo` or local instance
- Check `MONGODB_URI` in `.env`

### Redis connection fails (production error only)
- Local tests use mocked queues
- For dev/prod, ensure Redis is running: `docker compose up redis`
- Check `REDIS_URL` in `.env`

### Firebase push not working
- Credentials are optional; in-app notifications work as fallback
- Set Firebase env vars if needed

### Tests fail with timeout
- Increase Jest timeout: `npm test -- --testTimeout=20000`
- Ensure MongoDB Memory Server can initialize

## Deployment

### To PaaS (e.g., Railway, Render, Heroku)
1. Set all `.env` vars in platform settings
2. Deploy: `git push <platform> main`
3. Services automatically start

### To Kubernetes/Docker
```bash
docker build -t lifelens-api:1.0.0 .
docker run -p 4000:4000 \
  -e MONGODB_URI='...' \
  -e REDIS_URL='...' \
  lifelens-api:1.0.0
```

## Monitoring

- Logs: stdout (Pino structured logging)
- Errors: Captured with proper error codes + messages
- Optional: Sentry integration (add SDK, set `SENTRY_DSN`)

## Rate Limiting

- Global: 200 requests/15 min
- Auth endpoints: 20 requests/15 min
- Adjust in `.env` (`RATE_LIMIT_MAX`, `AUTH_RATE_LIMIT_MAX`)

## CORS & Security

- Helmet enabled (CSP, X-Frame, etc.)
- CORS allowed origins from `CLIENT_URL` env
- JWT tokens signed with separate access/refresh secrets
- Token rotation on refresh

---

**Next Steps**: Integrate with Flutter app using access tokens, join realtime rooms for live updates, and implement push notification handling on mobile.

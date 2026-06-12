# chatXecure

Secure chat application with RSA key generation for end-to-end encryption setup.

## Project structure

```
chatXecure/
├── backend/     Spring Boot API (port 8080)
└── frontend/    React + Vite UI (port 5173)
```

## Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 18+

## Run the backend

```bash
cd backend
mvn spring-boot:run
```

API endpoints:

- `GET /api/auth/health` — health check
- `GET /api/auth/keys` — generate a 2048-bit RSA key pair

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and use **Check health** or **Generate RSA keys**.

## Next steps

- Move key generation to the client (private keys should never leave the browser in production)
- Add user registration and JWT authentication
- Implement encrypted messaging over WebSockets

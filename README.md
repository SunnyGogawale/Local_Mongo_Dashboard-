# MongoPulse — MongoDB Monitoring Dashboard

A responsive React/Vite frontend prototype with animated MongoDB connection topology, interactive database cards, performance charts, server health, search, and server filters.

## Run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Important

This is a **frontend demo** with simulated metrics. It does **not** connect to MongoDB, control Linux services, or expose credentials. The service management button intentionally does not execute actions.

## Planned production phases

1. Frontend foundation and design system (this prototype)
2. Real server inventory and database discovery via Express API
3. Socket.IO live metrics and reconnect handling
4. MongoDB database/collection explorer with permission checks
5. Secure privileged Linux agent for service controls (RBAC, confirmation, audit logs)
6. Alerting and historical metrics storage
7. Authentication, encrypted secrets and security hardening
8. Testing, production deployment, monitoring and documentation

For service operations, distinguish database client disconnection from server shutdown. A UI action must never imply a shutdown succeeded without an acknowledged backend response.

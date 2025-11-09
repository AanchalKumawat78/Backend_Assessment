# ⚡ Order Execution Engine (DEX Routing & WebSocket Backend)

> A high-performance backend system that executes and tracks decentralized exchange (DEX) orders with real-time updates via WebSockets and Redis Pub/Sub.

---

## 🧩 Overview

The **Order Execution Engine** handles the full lifecycle of an order:

1. Receives an order request through a REST API (`POST /api/orders/execute`)
2. Enqueues the order into a **BullMQ queue** (Redis)
3. A background **worker** processes and routes the order to the best DEX
4. Each order status update is published via **Redis Pub/Sub**
5. Clients connected through **WebSocket** receive live order events instantly
6. Orders and events are persisted in **PostgreSQL**

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-------------|
| Language | **TypeScript (Node.js 18+)** |
| Web Framework | **Fastify** + `@fastify/websocket` |
| Queue System | **BullMQ** + **Redis** |
| Database | **PostgreSQL** |
| Testing | **Jest** |
| Deployment | **Docker**, Render, Railway, Fly.io |
| Architecture | **Event-driven (Pub/Sub + Worker)** |

---

## 🏗️ Project Architecture

```bash
order-exec-engine/
├── src/
│   ├── server.ts                # Fastify HTTP + WS server
│   ├── routes/
│   │   └── orders.ts            # (optional route handlers)
│   ├── services/
│   │   ├── dexRouter.ts         # Selects best DEX route
│   │   ├── mockDexRouter.ts     # Simulated Raydium/Meteora routers
│   │   └── orderService.ts      # CRUD & event helpers
│   ├── workers/
│   │   └── executionWorker.ts   # Worker that processes queued orders
│   ├── queue/
│   │   └── index.ts             # BullMQ + Redis setup
│   ├── db/
│   │   └── migrations.sql       # Schema definition
│   ├── types/
│   │   └── index.ts             # Shared TS interfaces
│   └── utils/
│       └── sleep.ts             # Utility helper
├── docker-compose.yml
├── package.json
├── README.md
└── tests/

import Fastify from "fastify";
import websocket from "@fastify/websocket";
import IORedis from "ioredis";
import { orderQueue, redisPub } from "./queue";
import { v4 as uuidv4 } from "uuid";

const fastify = Fastify({ logger: true });
fastify.register(websocket);

// Utility: safely extract orderId from request (params or URL path)
function extractOrderId(request: any): string | undefined {
  try {
    if (request && request.params && request.params.orderId) return String(request.params.orderId);
    // fallback: parse from raw url e.g. /api/orders/stream/123?x=y
    const raw = request && request.raw && typeof request.raw.url === "string" ? request.raw.url : request.url || "";
    const m = raw.match(/\/api\/orders\/stream\/([^\/\?\#]+)/);
    if (m && m[1]) return decodeURIComponent(m[1]);
  } catch (e) {
    // ignore parse errors
  }
  return undefined;
}

// WebSocket stream route — each connection gets its own Redis subscriber
fastify.get("/api/orders/stream/:orderId", { websocket: true }, (connection, request) => {
  const { socket } = connection as any;
  let orderId = extractOrderId(request);
  if (!orderId) {
    try { socket.send(JSON.stringify({ error: "orderId required" })); } catch {}
    // try to close socket gracefully
    try { socket.close && socket.close(); } catch {}
    return;
  }

  const channel = "order:" + orderId + ":status";

  // Create dedicated subscriber for this socket
  const subscriber = new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379");
  subscriber.on("error", (err) => fastify.log.error({ err, orderId }, "subscriber error"));

  subscriber.subscribe(channel, (err, count) => {
    if (err) {
      fastify.log.error({ err, orderId, channel }, "subscribe failed");
      try { socket.send(JSON.stringify({ error: "subscribe_failed", details: String(err) })); } catch {}
      try { socket.close && socket.close(); } catch {}
      subscriber.disconnect();
      return;
    }
    fastify.log.info({ orderId, channel, count }, "subscribed");
  });

  const handler = (ch: string, message: string) => {
    if (ch === channel) {
      try { socket.send(message); } catch (err) { fastify.log.debug({ err }, "ws send failed"); }
    }
  };
  subscriber.on("message", handler);

  // Cleanup when socket closes
  socket.on("close", () => {
    (async () => {
      try {
        await subscriber.unsubscribe(channel).catch(()=>{});
        subscriber.removeListener("message", handler);
        subscriber.disconnect();
        fastify.log.info({ orderId, channel }, "unsubscribed and disconnected subscriber");
      } catch (err) {
        fastify.log.debug({ err }, "cleanup error");
      }
    })();
  });

  // Also handle socket 'error' event
  socket.on("error", (err: any) => {
    fastify.log.error({ err, orderId }, "websocket error");
  });
});

// Health & enqueue route
fastify.get("/", async () => ({ status: "ok", now: new Date().toISOString() }));

fastify.post("/api/orders/execute", async (req, reply) => {
  const body = (req.body as any) || {};
  if (!body.tokenIn || !body.tokenOut || body.amount == null) {
    return reply.status(400).send({ error: "tokenIn tokenOut amount required" });
  }
  const orderId = uuidv4();
  const order = { id: orderId, userId: body.userId ?? "anon", tokenIn: body.tokenIn, tokenOut: body.tokenOut, amount: Number(body.amount), type: body.type ?? "market", status: "pending" };
  try { await redisPub.publish("order:" + orderId + ":status", JSON.stringify({ status: "pending", orderId })); } catch (err) { fastify.log.error({ err }, "publish initial failed"); }
  await orderQueue.add("execute-order", order, { attempts: 3, backoff: { type: "exponential", delay: 1000 }});
  return reply.status(202).send({ orderId });
});

const PORT = Number(process.env.PORT) || 3000;
fastify.listen({ port: PORT, host: "0.0.0.0" })
  .then(() => fastify.log.info("Server listening at http://localhost:" + PORT))
  .catch((err) => { fastify.log.error(err); process.exit(1); });

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisSub = exports.redisPub = exports.orderQueue = exports.connection = void 0;
exports.startWorker = startWorker;
const ioredis_1 = __importDefault(require("ioredis"));
const bullmq_1 = require("bullmq");
const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";
exports.connection = new ioredis_1.default(redisUrl);
exports.orderQueue = new bullmq_1.Queue(process.env.QUEUE_NAME ?? "order-execution", { connection: exports.connection });
function startWorker(processor, concurrency = 5) { return new bullmq_1.Worker(process.env.QUEUE_NAME ?? "order-execution", processor, { connection: exports.connection, concurrency }); }
exports.redisPub = new ioredis_1.default(redisUrl);
exports.redisSub = new ioredis_1.default(redisUrl);

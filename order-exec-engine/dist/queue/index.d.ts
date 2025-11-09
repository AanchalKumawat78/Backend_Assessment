import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";
export declare const orderQueue: Queue<any, any, string, any, any, string>;
export declare function startWorker(processorPath: string, concurrency: number): Worker<any, any, string>;
export declare const redisSub: IORedis;
//# sourceMappingURL=index.d.ts.map
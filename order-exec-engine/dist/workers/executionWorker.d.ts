import { Job } from "bullmq";
export default function (job: Job): Promise<{
    txHash: string;
    executedPrice: number;
} | undefined>;
//# sourceMappingURL=executionWorker.d.ts.map
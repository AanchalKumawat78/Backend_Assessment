import { Job } from "bullmq";
import { DexRouter } from "../services/dexRouter";
import { sleep } from "../utils/sleep";
import { Pool } from "pg";
import { redisPub } from "../queue";

const pool = new Pool({/* use env vars */});
const router = new DexRouter();

export default async function(job: Job) {
  const order = job.data;
  // Update status: routing
  await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['routing', order.id]);

  const { best, quotes } = await router.getBestQuote(order.tokenIn, order.tokenOut, order.amount);

  await pool.query('UPDATE orders SET selected_dex=$1 WHERE id=$2', [best.dex, order.id]);

  // building
  await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['building', order.id]);
  // Build tx -> simulated
  await sleep(300);

  // submitted
  await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['submitted', order.id]);

  // execute with retry/backoff
  let attempts=0;
  const maxAttempts = parseInt(process.env.RETRY_MAX || '3', 10);
  while (attempts < maxAttempts) {
    attempts++;
    try {
      const res = await router.execute(best.dex, order);
      await pool.query('UPDATE orders SET status=$1, tx_hash=$2, executed_price=$3 WHERE id=$4',
        ['confirmed', res.txHash, res.executedPrice, order.id]);
      return { txHash: res.txHash, executedPrice: res.executedPrice };
    } catch (e:any) {
      if (attempts >= maxAttempts) {
        await pool.query('UPDATE orders SET status=$1, error=$2 WHERE id=$3', ['failed', e.message, order.id]);
        throw e;
      }
      // exponential backoff
      const delay = Math.pow(2, attempts) * 1000;
      await sleep(delay);
    }
  }
await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['routing', order.id]);
await redisPub.publish(`order:${order.id}:status`, JSON.stringify({ status: 'routing' }));

// Later in the flow:
await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['building', order.id]);
await redisPub.publish(`order:${order.id}:status`, JSON.stringify({ status: 'building' }));
}
   // add this import

// Example usage within your job processing logic:


// Same for 'submitted', 'confirmed', 'failed'

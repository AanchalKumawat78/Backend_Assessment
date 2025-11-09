"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const dexRouter_1 = require("../services/dexRouter");
const sleep_1 = require("../utils/sleep");
const pg_1 = require("pg");
const queue_1 = require("../queue");
const pool = new pg_1.Pool({ /* use env vars */});
const router = new dexRouter_1.DexRouter();
async function default_1(job) {
    const order = job.data;
    // Update status: routing
    await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['routing', order.id]);
    const { best, quotes } = await router.getBestQuote(order.tokenIn, order.tokenOut, order.amount);
    await pool.query('UPDATE orders SET selected_dex=$1 WHERE id=$2', [best.dex, order.id]);
    // building
    await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['building', order.id]);
    // Build tx -> simulated
    await (0, sleep_1.sleep)(300);
    // submitted
    await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['submitted', order.id]);
    // execute with retry/backoff
    let attempts = 0;
    const maxAttempts = parseInt(process.env.RETRY_MAX || '3', 10);
    while (attempts < maxAttempts) {
        attempts++;
        try {
            const res = await router.execute(best.dex, order);
            await pool.query('UPDATE orders SET status=$1, tx_hash=$2, executed_price=$3 WHERE id=$4', ['confirmed', res.txHash, res.executedPrice, order.id]);
            return { txHash: res.txHash, executedPrice: res.executedPrice };
        }
        catch (e) {
            if (attempts >= maxAttempts) {
                await pool.query('UPDATE orders SET status=$1, error=$2 WHERE id=$3', ['failed', e.message, order.id]);
                throw e;
            }
            // exponential backoff
            const delay = Math.pow(2, attempts) * 1000;
            await (0, sleep_1.sleep)(delay);
        }
    }
    await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['routing', order.id]);
    await queue_1.redisPub.publish(`order:${order.id}:status`, JSON.stringify({ status: 'routing' }));
    // Later in the flow:
    await pool.query('UPDATE orders SET status=$1 WHERE id=$2', ['building', order.id]);
    await queue_1.redisPub.publish(`order:${order.id}:status`, JSON.stringify({ status: 'building' }));
}
// add this import
// Example usage within your job processing logic:
// Same for 'submitted', 'confirmed', 'failed'

import { sleep } from "../utils/sleep";
import crypto from "crypto";

const basePrice = 100; // example base

export class MockDexRouter {
  async getRaydiumQuote(tokenIn:string, tokenOut:string, amount:number) {
    await sleep(200 + Math.random()*200);
    return { price: basePrice * (0.98 + Math.random() * 0.04), fee: 0.003, dex: 'raydium' };
  }

  async getMeteoraQuote(tokenIn:string, tokenOut:string, amount:number) {
    await sleep(200 + Math.random()*200);
    return { price: basePrice * (0.97 + Math.random() * 0.05), fee: 0.002, dex: 'meteora' };
  }

  async executeSwap(dex:string, order:any) {
    // Simulate 2-3 second execution and occasional failure
    await sleep(2000 + Math.random()*1000);
    if (Math.random() < 0.05) throw new Error("Simulated network failure");
    const txHash = crypto.randomBytes(16).toString('hex');
    const executedPrice = (Math.random() * 2 - 0.5) + basePrice; // small variance
    return { txHash, executedPrice };
  }
}

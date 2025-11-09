import { MockDexRouter } from "./mockDexRouter";

const mock = new MockDexRouter();

export class DexRouter {
  async getBestQuote(tokenIn:string, tokenOut:string, amount:number) {
    const [r, m] = await Promise.all([
      mock.getRaydiumQuote(tokenIn, tokenOut, amount),
      mock.getMeteoraQuote(tokenIn, tokenOut, amount)
    ]);
    // Choose by price (lower price = better if price means cost per out token) or higher output.
    const better = (r.price <= m.price) ? r : m;
    // Log both for transparency
    return { best: better, quotes: [r, m] };
  }

  async execute(bestDex:string, order:any) {
    return mock.executeSwap(bestDex, order);
  }
}

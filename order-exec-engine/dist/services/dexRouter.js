"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DexRouter = void 0;
const mockDexRouter_1 = require("./mockDexRouter");
const mock = new mockDexRouter_1.MockDexRouter();
class DexRouter {
    async getBestQuote(tokenIn, tokenOut, amount) {
        const [r, m] = await Promise.all([
            mock.getRaydiumQuote(tokenIn, tokenOut, amount),
            mock.getMeteoraQuote(tokenIn, tokenOut, amount)
        ]);
        // Choose by price (lower price = better if price means cost per out token) or higher output.
        const better = (r.price <= m.price) ? r : m;
        // Log both for transparency
        return { best: better, quotes: [r, m] };
    }
    async execute(bestDex, order) {
        return mock.executeSwap(bestDex, order);
    }
}
exports.DexRouter = DexRouter;

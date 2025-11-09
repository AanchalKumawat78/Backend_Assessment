"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockDexRouter = void 0;
const sleep_1 = require("../utils/sleep");
const crypto_1 = __importDefault(require("crypto"));
const basePrice = 100; // example base
class MockDexRouter {
    async getRaydiumQuote(tokenIn, tokenOut, amount) {
        await (0, sleep_1.sleep)(200 + Math.random() * 200);
        return { price: basePrice * (0.98 + Math.random() * 0.04), fee: 0.003, dex: 'raydium' };
    }
    async getMeteoraQuote(tokenIn, tokenOut, amount) {
        await (0, sleep_1.sleep)(200 + Math.random() * 200);
        return { price: basePrice * (0.97 + Math.random() * 0.05), fee: 0.002, dex: 'meteora' };
    }
    async executeSwap(dex, order) {
        // Simulate 2-3 second execution and occasional failure
        await (0, sleep_1.sleep)(2000 + Math.random() * 1000);
        if (Math.random() < 0.05)
            throw new Error("Simulated network failure");
        const txHash = crypto_1.default.randomBytes(16).toString('hex');
        const executedPrice = (Math.random() * 2 - 0.5) + basePrice; // small variance
        return { txHash, executedPrice };
    }
}
exports.MockDexRouter = MockDexRouter;

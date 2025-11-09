export declare class DexRouter {
    getBestQuote(tokenIn: string, tokenOut: string, amount: number): Promise<{
        best: {
            price: number;
            fee: number;
            dex: string;
        };
        quotes: {
            price: number;
            fee: number;
            dex: string;
        }[];
    }>;
    execute(bestDex: string, order: any): Promise<{
        txHash: string;
        executedPrice: number;
    }>;
}
//# sourceMappingURL=dexRouter.d.ts.map
export declare class MockDexRouter {
    getRaydiumQuote(tokenIn: string, tokenOut: string, amount: number): Promise<{
        price: number;
        fee: number;
        dex: string;
    }>;
    getMeteoraQuote(tokenIn: string, tokenOut: string, amount: number): Promise<{
        price: number;
        fee: number;
        dex: string;
    }>;
    executeSwap(dex: string, order: any): Promise<{
        txHash: string;
        executedPrice: number;
    }>;
}
//# sourceMappingURL=mockDexRouter.d.ts.map
export type OrderStatus = "pending" | "routing" | "building" | "submitted" | "confirmed" | "failed";
export interface Order {
    id?: string;
    userId: string;
    tokenIn: string;
    tokenOut: string;
    amount: number;
    type: "market" | "limit" | "sniper";
    status?: OrderStatus;
    createdAt?: string;
}
//# sourceMappingURL=index.d.ts.map
declare namespace Express {
    interface Request {
        correlationId?: string;
        user?: {
            userId: number;
            role: string | undefined;
            email: string;

            restaurantId?: number;
            restaurantRole?: string;
            branchIds?: number[];
        }
    }
}
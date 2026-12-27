export type AuctionStatus =
    | "scheduled"
    | "active"
    | "ended"
    | "cancelled";

export interface AuctionAttributes {
    id: number;
    product_id: number;
    start_price: number;
    current_price: number;
    min_increment?: number;
    start_time: Date;
    end_time: Date;
    status: AuctionStatus;
    winner_bid_id: number | null;
    created_at: Date;
    updated_at: Date;
}

export interface AuctionCreationAttributes {
    product_id: number;
    start_price: number;
    current_price: number;
    min_increment?: number;
    start_time: Date;
    end_time: Date;
    status?: AuctionStatus;
    winner_bid_id?: number | null;
}
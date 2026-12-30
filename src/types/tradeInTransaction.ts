import type { TradeInRequest } from "./tradeInRequest";

export type TransactionStatus = "active" | "completed" | "cancelled" | "disputed";
type Product = Pick<NonNullable<TradeInRequest["product"]>, "id" | "title" | "image">;

export interface TradeInTransaction {
  id: number;
  tradein_request_id: number;
  requester_id: number;
  offerer_id: number;
  requester: TradeInRequest["seller"];
  offerer: TradeInRequest["seller"];
  requested_product_id: number;
  offered_product_id: number;
  requested_product: Product | null;
  offered_product: Product | null;
  requester_confirmed_at: string | null;
  offerer_confirmed_at: string | null;
  cash_direction: "none" | "offerer_pays" | "requester_pays";
  cash_amount: string | number;
  status: TransactionStatus;
  updated_at: string;
}

export interface TransactionList {
  data: TradeInTransaction[];
  totalItems: number;
  totalPages: number;
}

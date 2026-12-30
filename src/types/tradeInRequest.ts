export type TradeInStatus = "pending" | "approved" | "rejected";

export interface TradeInRequest {
  id: number;
  product_id: number;
  user_id: number;
  status: TradeInStatus;
  reviewed_by: number | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  product: { id: number; title: string; price: number | string } | null;
  seller: { id: number; name: string } | null;
}

export interface TradeInRequestsResponse {
  status: "success";
  data: TradeInRequest[];
}

export type ReviewTradeInPayload =
  | { status: "approved" }
  | { status: "rejected"; rejection_reason?: string };

export interface ReviewTradeInResponse {
  status: "success";
  message: string;
}
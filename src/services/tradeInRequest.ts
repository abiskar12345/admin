import { ADMIN_API_URL } from "./api";
import type { TransactionList, TransactionStatus } from "../types/tradeInTransaction";
import type {
  ReviewTradeInPayload,
  ReviewTradeInResponse,
  TradeInRequest,
  TradeInRequestsResponse,
  TradeInStatus,
} from "../types/tradeInRequest";

const REQUESTS_URL = `${ADMIN_API_URL}/tradein/requests`;

export class TradeInApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "TradeInApiError";
  }
}

function getAdminAuthHeaders(): HeadersInit {
  const token =
    localStorage.getItem("auth_token") ?? sessionStorage.getItem("auth_token");

  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function throwResponseError(response: Response): Promise<never> {
  const result = (await response.json().catch(() => null)) as
    | { message?: string }
    | null;
  const fallbackMessages: Record<number, string> = {
    401: "Your admin session has expired. Please sign in again.",
    403: "You do not have permission to access trade-ins.",
    409: "This request was already reviewed. The list has been refreshed.",
  };

  throw new TradeInApiError(
    result?.message ??
      fallbackMessages[response.status] ??
      "The trade-in request could not be processed.",
    response.status,
  );
}

export async function fetchTradeInTransactions(
  page: number,
  status: TransactionStatus | "",
  signal: AbortSignal,
): Promise<TransactionList> {
  const query = new URLSearchParams({ page: String(page) });
  if (status) query.set("status", status);
  const response = await fetch(`${ADMIN_API_URL}/tradein/transactions?${query}`, {
    headers: getAdminAuthHeaders(),
    signal,
  });
  if (!response.ok) await throwResponseError(response);
  return response.json();
}

export async function fetchTradeInRequests(
  status: TradeInStatus,
): Promise<TradeInRequest[]> {
  const response = await fetch(
    `${REQUESTS_URL}?status=${encodeURIComponent(status)}`,
    { headers: getAdminAuthHeaders() },
  );

  if (!response.ok) await throwResponseError(response);

  const result = (await response.json()) as TradeInRequestsResponse;
  return result.data;
}

export async function reviewTradeInRequest(
  id: number,
  payload: ReviewTradeInPayload,
): Promise<ReviewTradeInResponse> {
  const response = await fetch(`${REQUESTS_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...getAdminAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) await throwResponseError(response);
  return response.json();
}

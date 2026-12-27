import type {
  ReviewTradeInPayload,
  ReviewTradeInResponse,
  TradeInRequest,
  TradeInRequestsResponse,
  TradeInStatus,
} from "../types/tradeInRequest";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";
const REQUESTS_URL = `${API_BASE_URL.replace(/\/$/, "")}/admin/tradein/requests`;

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
    403: "You do not have permission to manage trade-in requests.",
    409: "This request was already reviewed. The list has been refreshed.",
  };

  throw new TradeInApiError(
    result?.message ??
      fallbackMessages[response.status] ??
      "The trade-in request could not be processed.",
    response.status,
  );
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

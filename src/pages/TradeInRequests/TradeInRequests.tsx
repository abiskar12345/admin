import ProductImage from "../../components/common/ProductImage";
import { useAuth } from "../../context/AuthContext";
import { useCallback, useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";
import Badge from "../../components/ui/badge/Badge";
import Button from "../../components/ui/button/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import {
  fetchTradeInRequests,
  reviewTradeInRequest,
  TradeInApiError,
} from "../../services/tradeInRequest";
import type {
  TradeInRequest,
  TradeInStatus,
} from "../../types/tradeInRequest";

const statuses: TradeInStatus[] = ["pending", "approved", "rejected"];
const statusColors = {
  pending: "warning",
  approved: "success",
  rejected: "error",
} as const;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function TradeInRequests() {
  const [activeStatus, setActiveStatus] = useState<TradeInStatus>("pending");
  const { logout } = useAuth();
  const [byStatus, setByStatus] = useState<Record<TradeInStatus, TradeInRequest[]>>({
    pending: [],
    approved: [],
    rejected: [],
  });
  const requests = byStatus[activeStatus];
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [rejectingRequest, setRejectingRequest] =
    useState<TradeInRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [pending, approved, rejected] = await Promise.all(
        statuses.map(fetchTradeInRequests),
      );
      setByStatus({ pending, approved, rejected });
    } catch (requestError) {
      if (requestError instanceof TradeInApiError &&
          (requestError.status === 401 || requestError.status === 403)) {
        logout();
        return;
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load trade-in requests.",
      );
      setByStatus({ pending: [], approved: [], rejected: [] });
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const reviewRequest = async (
    request: TradeInRequest,
    status: "approved" | "rejected",
    reason?: string,
  ) => {
    setReviewingId(request.id);
    setError("");
    try {
      await reviewTradeInRequest(
        request.id,
        status === "approved"
          ? { status }
          : { status, ...(reason?.trim() ? { rejection_reason: reason.trim() } : {}) },
      );
      setRejectingRequest(null);
      setRejectionReason("");
      await loadRequests();
    } catch (requestError) {
      if (requestError instanceof TradeInApiError &&
          (requestError.status === 401 || requestError.status === 403)) {
        logout();
        return;
      }
      setError(
        requestError instanceof TradeInApiError
          ? requestError.message
          : "Could not update this request. Please try again.",
      );
      if (requestError instanceof TradeInApiError && requestError.status === 409) {
        await loadRequests();
      }
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <>
      <PageMeta
        title="Trade-in Requests | Admin"
        description="Review customer trade-in requests."
      />
      <PageBreadcrumb pageTitle="Trade-in Requests" />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveStatus(status)}
            className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition dark:bg-white/[0.03] ${
              activeStatus === status
                ? "border-brand-500 ring-2 ring-brand-500/10"
                : "border-gray-200 dark:border-white/[0.05]"
            }`}
          >
            <span className="text-sm capitalize text-gray-500 dark:text-gray-400">
              {status} requests
            </span>
            <span className="mt-2 block text-2xl font-semibold text-gray-800 dark:text-white/90">
              {byStatus[status].length}
            </span>
          </button>
        ))}
      </div>

      <ComponentCard title="Request queue">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Request status">
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={activeStatus === status}
                onClick={() => setActiveStatus(status)}
                className={`rounded-lg px-3 py-2 text-sm capitalize transition ${
                  activeStatus === status
                    ? "bg-brand-500 text-white"
                    : "border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-white/[0.08] dark:text-gray-300 dark:hover:bg-white/5"
                }`}
              >
                {status} <span className="ml-1 opacity-75">{byStatus[status].length}</span>
              </button>
            ))}
          </div>
          <Button size="sm" variant="outline" onClick={() => void loadRequests()}>
            Refresh
          </Button>
        </div>

        {error && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700 dark:border-error-500/20 dark:bg-error-500/10 dark:text-error-400">
            <span>{error}</span>
            <button type="button" className="font-medium underline" onClick={() => void loadRequests()}>
              Try again
            </button>
          </div>
        )}

        <div className="max-w-full overflow-x-auto">
          <Table className="min-w-[850px]">
            <TableHeader className="border-y border-gray-100 dark:border-white/[0.05]">
              <TableRow>
                {["Product", "Customer", "Submitted", "Status", "Decision"].map((label) => (
                  <TableCell
                    key={label}
                    isHeader
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400"
                  >
                    {label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500">
                    Loading trade-in requests…
                  </TableCell>
                </TableRow>
              ) : requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                    {error ? "Requests could not be displayed." : `No ${activeStatus} requests.`}
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <ProductImage filename={request.product?.image?.[0]?.title} />
                        <div>
                          <div className="font-medium text-gray-800 dark:text-white/90">
                            {request.product?.title ?? `Product #${request.product_id}`}
                          </div>
                          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            ID #{request.product_id}
                            {request.product?.price != null && ` · Price ${Number(request.product.price).toLocaleString()}`}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <div className="font-medium text-gray-800 dark:text-white/90">
                        {request.seller?.name ?? `User #${request.user_id}`}
                      </div>
                      <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        ID #{request.user_id}
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {formatDate(request.created_at)}
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <Badge size="sm" color={statusColors[request.status]}>
                        {request.status}
                      </Badge>
                      {request.rejection_reason && (
                        <div className="mt-2 max-w-48 text-xs text-gray-500 dark:text-gray-400">
                          {request.rejection_reason}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      {request.status === "pending" ? (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={reviewingId === request.id}
                            onClick={() => void reviewRequest(request, "approved")}
                          >
                            {reviewingId === request.id ? "Saving…" : "Approve"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={reviewingId === request.id}
                            onClick={() => setRejectingRequest(request)}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {request.reviewed_at ? `Reviewed ${formatDate(request.reviewed_at)}` : "Reviewed"}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </ComponentCard>

      {rejectingRequest && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-request-title"
            className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900"
          >
            <h3 id="reject-request-title" className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Reject trade-in request
            </h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Add a reason to share with the review record. This field is optional.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="Reason for rejection"
              className="mt-4 w-full rounded-lg border border-gray-200 bg-transparent px-3 py-2 text-sm text-gray-800 outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
            />
            <div className="mt-5 flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => setRejectingRequest(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={reviewingId === rejectingRequest.id}
                onClick={() => void reviewRequest(rejectingRequest, "rejected", rejectionReason)}
              >
                {reviewingId === rejectingRequest.id ? "Saving…" : "Confirm rejection"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

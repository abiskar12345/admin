import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ProductImage from "../../components/common/ProductImage";
import Badge from "../../components/ui/badge/Badge";
import Button from "../../components/ui/button/Button";
import {
  Table, TableBody, TableCell, TableHeader, TableRow,
} from "../../components/ui/table";
import { useAuth } from "../../context/AuthContext";
import { fetchTradeInTransactions, TradeInApiError } from "../../services/tradeInRequest";
import type {
  TradeInTransaction, TransactionList, TransactionStatus,
} from "../../types/tradeInTransaction";

const colors = {
  active: "info",
  completed: "success",
  cancelled: "light",
  disputed: "error",
} as const;

function ExchangeParty({ item, requester }: { item: TradeInTransaction; requester: boolean }) {
  const product = requester ? item.requested_product : item.offered_product;
  const productId = requester ? item.requested_product_id : item.offered_product_id;
  const user = requester ? item.requester : item.offerer;
  const userId = requester ? item.requester_id : item.offerer_id;
  const confirmed = requester ? item.requester_confirmed_at : item.offerer_confirmed_at;

  return (
    <div className="flex items-center gap-3">
      <ProductImage filename={product?.image?.[0]?.title} />
      <div>
        <div className="font-medium">{product?.title || `Product #${productId}`}</div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {user?.name || `User #${userId}`}
          {confirmed && " · Confirmed"}
        </div>
      </div>
    </div>
  );
}

export default function TradeInTransactions() {
  const { logout } = useAuth();
  const [status, setStatus] = useState<TransactionStatus | "">("");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState<TransactionList | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setResult(null);
    setError("");
    fetchTradeInTransactions(page, status, controller.signal)
      .then((list) => {
        if (controller.signal.aborted) return;
        if (page > Math.max(1, list.totalPages)) {
          setPage(Math.max(1, list.totalPages));
          return;
        }
        setResult(list);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof TradeInApiError && [401, 403].includes(err.status)) {
          logout();
          return;
        }
        setError(err instanceof TradeInApiError ? err.message : "Could not load transactions. Try refreshing.");
      });
    return () => controller.abort();
  }, [page, status, refresh, logout]);

  return (
    <>
      <PageMeta title="Trade-in Transactions | Admin" description="View trade-in exchanges and confirmations." />
      <PageBreadcrumb pageTitle="Trade-in Transactions" />
      <section className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <h2 className="font-semibold text-gray-800 dark:text-white/90">
            Transactions {result && `(${result.totalItems})`}
          </h2>
          <div className="flex items-center gap-3">
            <select
              aria-label="Transaction status"
              className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as TransactionStatus | "");
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {Object.keys(colors).map((key) => (
                <option key={key} value={key}>{key[0].toUpperCase() + key.slice(1)}</option>
              ))}
            </select>
            <Button size="sm" variant="outline" onClick={() => setRefresh((n) => n + 1)}>
              Refresh
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table className="w-full text-left text-sm text-gray-800 dark:text-gray-200">
            <TableHeader className="border-y border-gray-100 text-xs uppercase text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <TableRow>
                {["Transaction", "Requested product", "Offered product", "Cash", "Status", "Updated"].map((label) => (
                  <TableCell isHeader key={label} className="whitespace-nowrap px-5 py-3">{label}</TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {result?.data.length ? result.data.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="px-5 py-4">
                    #{item.id}
                    <div className="whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
                      Request #{item.tradein_request_id}
                    </div>
                  </TableCell>
                  <TableCell className="min-w-56 px-5 py-4"><ExchangeParty item={item} requester /></TableCell>
                  <TableCell className="min-w-56 px-5 py-4"><ExchangeParty item={item} requester={false} /></TableCell>
                  <TableCell className="whitespace-nowrap px-5 py-4">
                    {item.cash_direction === "none" ? "No cash" : (
                      <>
                        {Number(item.cash_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {item.cash_direction === "offerer_pays" ? "Offerer pays" : "Requester pays"}
                        </div>
                      </>
                    )}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <Badge size="sm" color={colors[item.status]}>
                      <span className="capitalize">{item.status}</span>
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-5 py-4">
                    {new Date(item.updated_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} className="px-5 py-12 text-center text-gray-500 dark:text-gray-400">
                    {error ? <span role="alert" className="text-error-500">{error}</span>
                      : !result ? "Loading transactions…"
                      : status ? `No ${status} transactions.` : "No trade-in transactions yet."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        {result && result.totalPages > 1 && (
          <div className="flex items-center justify-end gap-3 border-t border-gray-100 p-4 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-300">
            <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
            Page {page} of {result.totalPages}
            <Button size="sm" variant="outline" disabled={page === result.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        )}
      </section>
    </>
  );
}

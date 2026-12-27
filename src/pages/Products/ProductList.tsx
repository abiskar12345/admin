import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";
import Badge from "../../components/ui/badge/Badge";
import Button from "../../components/ui/button/Button";
import {
  AngleLeftIcon,
  AngleRightIcon,
  EyeIcon,
  UserCircleIcon,
} from "../../icons";
import { IAsset } from "../../types/asset";
import {
  deleteAsset,
  fetchAssets,
  updateAsset,
} from "../../services/asset";
import AssetStatsCards from "../Assets/components/AssetStatsCards";
import AssetFilters from "../Assets/components/AssetFilters";
import AssetTableView from "../Assets/components/AssetTableView";

const ITEMS_PER_PAGE = 10;

export default function ProductList() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<IAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [conditionFilter, setConditionFilter] = useState("All");
  const [verificationFilter, setVerificationFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedProduct, setSelectedProduct] = useState<IAsset | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetchAssets({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search: debouncedSearchTerm.trim(),
        category: categoryFilter,
        // condition: conditionFilter,
        // verified:
        //   verificationFilter === "All"
        //     ? undefined
        //     : verificationFilter === "Verified",
        // available:
        //   statusFilter === "All"
        //     ? undefined
        //     : statusFilter === "Available",
        // sort: sortBy,
      });

      const payload = res
      const list: IAsset[] = payload.data ?? [];
      const total = payload.total ?? list.length;
      const pages =
        payload.totalPages ?? Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));

      setProducts(list);
      setTotalItems(total);
      setTotalPages(pages);
    } catch {
      setError("Could not load products. Check that the API is running.");
      setProducts([]);
      setTotalItems(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [
    categoryFilter,
    conditionFilter,
    currentPage,
    debouncedSearchTerm,
    sortBy,
    statusFilter,
    verificationFilter,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    // Wait for the user's current query to settle before asking the API.
    if (searchTerm !== debouncedSearchTerm) return;
    void loadProducts();
  }, [debouncedSearchTerm, loadProducts, searchTerm]);

  const totalCount = totalItems;
  const verifiedCount = products.filter((p) => p.is_verified).length;
  const availableCount = products.filter(
    (p) => p.is_available && p.stock > 0,
  ).length;
  const outOfStockCount = products.filter(
    (p) => !p.is_available || p.stock === 0,
  ).length;

  const getProductImage = (productId: number) => {
    const images = [
      "product-01.jpg",
      "product-02.jpg",
      "product-03.jpg",
      "product-04.jpg",
      "product-05.jpg",
    ];
    const idx = (productId - 1) % images.length;
    return `/images/product/${images[idx]}`;
  };

  const handleOpenDetail = (product: IAsset) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };

  const handleToggleVerify = async (product: IAsset) => {
    try {
      const updated = await updateAsset(product.id, {
        is_verified: !product.is_verified,
      });
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? updated : p)),
      );
      if (selectedProduct?.id === product.id) {
        setSelectedProduct(updated);
      }
    } catch {
      setError("Failed to update verification status.");
    }
  };

  const handleToggleAvailability = async (product: IAsset) => {
    try {
      const updated = await updateAsset(product.id, {
        is_available: !product.is_available,
      });
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? updated : p)),
      );
      if (selectedProduct?.id === product.id) {
        setSelectedProduct(updated);
      }
    } catch {
      setError("Failed to update availability.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this product?")) {
      return;
    }

    try {
      await deleteAsset(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setTotalItems((prev) => Math.max(0, prev - 1));
      if (selectedProduct?.id === id) {
        setIsDetailOpen(false);
        setSelectedProduct(null);
      }
    } catch {
      setError("Failed to delete product.");
    }
  };

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  return (
    <>
      <PageMeta
        title="Product List | Admin Dashboard"
        description="Browse and manage products in the catalog."
      />
      <PageBreadcrumb pageTitle="Product List" />

      <AssetStatsCards
        totalCount={totalCount}
        verifiedCount={verifiedCount}
        availableCount={availableCount}
        outOfStockCount={outOfStockCount}
      />

      <ComponentCard title="Products">
        <AssetFilters
          searchTerm={searchTerm}
          onSearchChange={(value) => {
            setSearchTerm(value);
            setCurrentPage(1);
          }}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={(value) => {
            setCategoryFilter(value);
            setCurrentPage(1);
          }}
          conditionFilter={conditionFilter}
          onConditionFilterChange={(value) => {
            setConditionFilter(value);
            setCurrentPage(1);
          }}
          verificationFilter={verificationFilter}
          onVerificationFilterChange={(value) => {
            setVerificationFilter(value);
            setCurrentPage(1);
          }}
          statusFilter={statusFilter}
          onStatusFilterChange={(value) => {
            setStatusFilter(value);
            setCurrentPage(1);
          }}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onAddAsset={() => { }}
          showAddButton={false}
        />

        {error && (
          <div className="mb-4 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-600 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 border border-dashed border-gray-200 dark:border-white/[0.05] rounded-2xl">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
              No products found matching your filters.
            </p>
          </div>
        ) : viewMode === "list" ? (
          <AssetTableView
            assets={products}
            getProductImage={getProductImage}
            onOpenDetail={handleOpenDetail}
            onToggleVerify={handleToggleVerify}
            onToggleAvailability={handleToggleAvailability}
            onDelete={handleDelete}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03]"
              >
                <div className="relative h-44 bg-gray-100">
                  <img
                    src={getProductImage(product.id)}
                    alt={product.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge
                      size="sm"
                      color={
                        product.is_available && product.stock > 0
                          ? "success"
                          : "error"
                      }
                    >
                      {product.is_available && product.stock > 0
                        ? "In stock"
                        : "Out of stock"}
                    </Badge>
                  </div>
                </div>
                <div className="p-5">
                  <h5 className="font-bold text-gray-800 dark:text-white/90 line-clamp-1">
                    {product.title}
                  </h5>
                  <p className="mt-1 text-theme-sm text-gray-500 line-clamp-2">
                    {product.description || "No description"}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-extrabold text-gray-900 dark:text-white">
                      ${product.price}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(product)}
                      className="inline-flex items-center gap-1 text-theme-sm font-medium text-brand-500 hover:text-brand-600"
                    >
                      <EyeIcon className="h-4 w-4" />
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 dark:border-white/[0.05] pt-4 mt-6">
            <span className="text-theme-xs text-gray-500 dark:text-gray-400">
              Showing{" "}
              <span className="font-semibold">
                {totalItems === 0 ? 0 : startIndex + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold">
                {Math.min(startIndex + products.length, totalItems)}
              </span>{" "}
              of <span className="font-semibold">{totalItems}</span> products
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 dark:border-white/[0.05] text-gray-500 transition hover:bg-gray-50 disabled:opacity-50 dark:hover:bg-white/5"
              >
                <AngleLeftIcon className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentPage(i + 1)}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-theme-xs font-medium transition ${currentPage === i + 1
                      ? "bg-brand-500 text-white"
                      : "border border-gray-200 dark:border-white/[0.05] text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5"
                    }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 dark:border-white/[0.05] text-gray-500 transition hover:bg-gray-50 disabled:opacity-50 dark:hover:bg-white/5"
              >
                <AngleRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </ComponentCard>

      {isDetailOpen && selectedProduct && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-4 mb-5">
              <div>
                <span className="text-theme-xs font-semibold text-brand-500 uppercase">
                  Product #{selectedProduct.id}
                </span>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
                  {selectedProduct.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <img
                src={getProductImage(selectedProduct.id)}
                alt={selectedProduct.title}
                className="h-56 w-full rounded-xl object-cover border border-gray-100 dark:border-white/[0.05]"
              />
              <div className="space-y-3 text-sm">
                <p className="text-gray-600 dark:text-gray-300">
                  {selectedProduct.description || "No description provided."}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-gray-400 block">Price</span>
                    <span className="font-semibold">${selectedProduct.price}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Stock</span>
                    <span className="font-semibold">{selectedProduct.stock}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Location</span>
                    <span className="font-semibold">
                      {selectedProduct.location}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Condition</span>
                    <span className="font-semibold">
                      {selectedProduct.condition ?? "N/A"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <UserCircleIcon className="h-8 w-8 text-brand-500" />
                  <div>
                    <span className="block font-medium">
                      {selectedProduct.seller?.name ?? "Unknown seller"}
                    </span>
                    <span className="block text-xs text-gray-400">
                      {selectedProduct.seller?.email ?? ""}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-gray-100 dark:border-gray-800 pt-5">
              <Button variant="outline" size="sm" onClick={() => setIsDetailOpen(false)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  navigate(`/assets/${selectedProduct.id}/create-auction`)
                }
              >
                Create auction
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

import Button from "../../../components/ui/button/Button";
import { PlusIcon, GridIcon, ListIcon } from "../../../icons";

interface AssetFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  viewMode: "list" | "grid";
  onViewModeChange: (mode: "list" | "grid") => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  conditionFilter: string;
  onConditionFilterChange: (value: string) => void;
  verificationFilter: string;
  onVerificationFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  onAddAsset: () => void;
  showAddButton?: boolean;
}

export default function AssetFilters({
  searchTerm,
  onSearchChange,
  viewMode,
  onViewModeChange,
  categoryFilter,
  onCategoryFilterChange,
  conditionFilter,
  onConditionFilterChange,
  verificationFilter,
  onVerificationFilterChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  onAddAsset,
  showAddButton = true,
}: AssetFiltersProps) {
  return (
    <>
      {/* Controls Toolbar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search products by title, description or location..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* View Mode Toggle */}
          <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-white/[0.05] dark:bg-white/[0.03]">
            <button
              onClick={() => onViewModeChange("list")}
              className={`p-1.5 rounded-md transition ${
                viewMode === "list"
                  ? "bg-white text-brand-500 shadow-sm dark:bg-gray-800 dark:text-brand-400"
                  : "text-gray-400 hover:text-gray-500"
              }`}
            >
              <ListIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => onViewModeChange("grid")}
              className={`p-1.5 rounded-md transition ${
                viewMode === "grid"
                  ? "bg-white text-brand-500 shadow-sm dark:bg-gray-800 dark:text-brand-400"
                  : "text-gray-400 hover:text-gray-500"
              }`}
            >
              <GridIcon className="w-5 h-5" />
            </button>
          </div>

          {showAddButton && (
            <Button
              size="sm"
              variant="primary"
              startIcon={<PlusIcon className="w-4 h-4" />}
              onClick={onAddAsset}
            >
              Add Product
            </Button>
          )}
        </div>
      </div>

      {/* Filter Section */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5 mb-6 p-4 rounded-xl bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/[0.03]">
        <div>
          <label className="block text-theme-xs font-semibold text-gray-500 mb-1.5 dark:text-gray-400">Category</label>
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] text-gray-700 dark:text-white/80 focus:outline-none focus:ring-1 focus:ring-brand-500 text-sm"
          >
            <option value="All">All Categories</option>
            <option value="1">Electronics</option>
            <option value="2">Smartphones</option>
            <option value="3">Laptops</option>
            <option value="4">Audio</option>
            <option value="5">Apparel</option>
          </select>
        </div>

        <div>
          <label className="block text-theme-xs font-semibold text-gray-500 mb-1.5 dark:text-gray-400">Condition</label>
          <select
            value={conditionFilter}
            onChange={(e) => onConditionFilterChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] text-gray-700 dark:text-white/80 focus:outline-none focus:ring-1 focus:ring-brand-500 text-sm"
          >
            <option value="All">All Conditions</option>
            <option value="Brand New">Brand New</option>
            <option value="Used">Used</option>
          </select>
        </div>

        <div>
          <label className="block text-theme-xs font-semibold text-gray-500 mb-1.5 dark:text-gray-400">Verification</label>
          <select
            value={verificationFilter}
            onChange={(e) => onVerificationFilterChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] text-gray-700 dark:text-white/80 focus:outline-none focus:ring-1 focus:ring-brand-500 text-sm"
          >
            <option value="All">All Verification</option>
            <option value="Verified">Verified Only</option>
            <option value="Unverified">Unverified Only</option>
          </select>
        </div>

        <div>
          <label className="block text-theme-xs font-semibold text-gray-500 mb-1.5 dark:text-gray-400">Availability</label>
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] text-gray-700 dark:text-white/80 focus:outline-none focus:ring-1 focus:ring-brand-500 text-sm"
          >
            <option value="All">All Status</option>
            <option value="Available">In Stock / Available</option>
            <option value="OutOfStock">Out of Stock</option>
          </select>
        </div>

        <div className="col-span-2 md:col-span-1">
          <label className="block text-theme-xs font-semibold text-gray-500 mb-1.5 dark:text-gray-400">Sort By</label>
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] text-gray-700 dark:text-white/80 focus:outline-none focus:ring-1 focus:ring-brand-500 text-sm"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>
    </>
  );
}

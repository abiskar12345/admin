import { useState, useEffect } from "react";
import { data, useNavigate } from "react-router";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";
import Badge from "../../components/ui/badge/Badge";
import Button from "../../components/ui/button/Button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "../../components/ui/table";
import {
  PlusIcon,
  TrashBinIcon,
  EyeIcon,
  GridIcon,
  ListIcon,
  CheckCircleIcon,
  UserCircleIcon,
  AngleLeftIcon,
  AngleRightIcon,
} from "../../icons";
import { IAsset } from "../../types/asset";
import { fetchAssets, createAsset, updateAsset, deleteAsset } from "../../services/asset";

// Existing Form Components
import Label from "../../components/form/Label";
import InputField from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import TextArea from "../../components/form/input/TextArea";

export default function AssetsList() {
  const navigate = useNavigate();
  const [assets, setAssets] = useState<IAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [conditionFilter, setConditionFilter] = useState("All");
  const [verificationFilter, setVerificationFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Modals state
  const [selectedAsset, setSelectedAsset] = useState<IAsset | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // New Asset Form State
  const [newAssetData, setNewAssetData] = useState({
    title: "",
    price: 0,
    bid_price: 0,
    negotiable: 1 as 0 | 1,
    description: "",
    extra_features: "",
    location: "",
    phone: 9800000000,
    seller_id: 1,
    condition: "Brand New" as "Brand New" | "Used",
    is_available: true,
    stock: 1,
    is_verified: false,
    category_specification: "{}",
    extra_specifications: "{}",
  });

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    setLoading(true);

    try {
        const res = await fetchAssets({
            page:currentPage,
            limit:6,
            search: searchTerm,
            category: categoryFilter,
            condition: conditionFilter,
            verified:
                verificationFilter === "All"
                    ? undefined
                    : verificationFilter === "Verified",
            available:
                statusFilter === "All"
                    ? undefined
                    : statusFilter === "Available",
            sort: sortBy,
        });
        console.log(data)

        setAssets(res.data.data);
        // setTotal(res.data.total);
        // setTotalPages(res.data.totalPages);
    } finally {
        setLoading(false);
    }
};

  const handleToggleVerify = async (asset: IAsset) => {
    try {
      const updated = await updateAsset(asset.id, { is_verified: !asset.is_verified });
      setAssets(assets.map((a) => (a.id === asset.id ? updated : a)));
      if (selectedAsset?.id === asset.id) {
        setSelectedAsset(updated);
      }
    } catch (error) {
      console.error("Error toggling verification", error);
    }
  };

  const handleToggleAvailability = async (asset: IAsset) => {
    try {
      const updated = await updateAsset(asset.id, { is_available: !asset.is_available });
      setAssets(assets.map((a) => (a.id === asset.id ? updated : a)));
      if (selectedAsset?.id === asset.id) {
        setSelectedAsset(updated);
      }
    } catch (error) {
      console.error("Error toggling availability", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this asset?")) {
      try {
        const success = await deleteAsset(id);
        if (success) {
          setAssets(assets.filter((a) => a.id !== id));
          if (selectedAsset?.id === id) {
            setIsDetailOpen(false);
          }
        }
      } catch (error) {
        console.error("Error deleting asset", error);
      }
    }
  };

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const mockCategory = {
        id: categoryFilter === "All" ? 1 : Number(categoryFilter),
        name: "Electronics",
        parent_category: 0,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };
      
      const created = await createAsset({
        ...newAssetData,
        expire_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        seller_id: 1,
        categories: [{ category: mockCategory, category_id: mockCategory.id }],
        image: [{ id: Math.floor(Math.random() * 1000), title: newAssetData.title, productId: "temp", created_at: new Date(), updated_at: new Date() }],
        seller: {
          id: 1,
          name: "Admin User",
          gender: "Male",
          phone_no: String(newAssetData.phone),
          email: "admin@example.com",
          is_verified: true,
          is_deleted: false,
          password: "",
        },
      });

      setAssets([created, ...assets]);
      setIsCreateOpen(false);
      // Reset form
      setNewAssetData({
        title: "",
        price: 0,
        bid_price: 0,
        negotiable: 1,
        description: "",
        extra_features: "",
        location: "",
        phone: 9800000000,
        seller_id: 1,
        condition: "Brand New",
        is_available: true,
        stock: 1,
        is_verified: false,
        category_specification: "{}",
        extra_specifications: "{}",
      });
    } catch (error) {
      console.error("Error creating asset", error);
    }
  };

  // Filter & Sort assets

  // Stats calculation
  const totalCount = assets.length;
  const verifiedCount = assets.filter((a) => a.is_verified).length;
  const availableCount = assets.filter((a) => a.is_available && a.stock > 0).length;
  const outOfStockCount = assets.filter((a) => a.stock === 0 || !a.is_available).length;

  const handleOpenDetail = (asset: IAsset) => {
    setSelectedAsset(asset);
    setIsDetailOpen(true);
  };

  const getProductImage = (assetId: number) => {
    const images = ["product-01.jpg", "product-02.jpg", "product-03.jpg", "product-04.jpg", "product-05.jpg"];
    const idx = (assetId - 1) % images.length;
    return `/images/product/${images[idx]}`;
  };

  return (
    <>
      <PageMeta
        title="Admin Assets Dashboard | TailAdmin"
        description="Comprehensive asset listing and management interface."
      />
      <PageBreadcrumb pageTitle="Asset Management" />

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03]">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/10 dark:text-brand-400">
            <svg className="h-6 w-6 stroke-current" viewBox="0 0 24 24" fill="none">
              <path d="M20 7H4M20 7V17C20 18.1046 19.1046 19 18 19H6C4.89543 19 4 18.1046 4 17V7M20 7C20 5.89543 19.1046 5 18 5H6C4.89543 5 4 5.89543 4 7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-theme-xs font-medium text-gray-500 dark:text-gray-400">Total Assets</span>
              <h4 className="mt-1 text-2xl font-bold text-gray-800 dark:text-white/90">{totalCount}</h4>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03]">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400">
            <svg className="h-6 w-6 stroke-current" viewBox="0 0 24 24" fill="none">
              <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-theme-xs font-medium text-gray-500 dark:text-gray-400">Verified Assets</span>
              <h4 className="mt-1 text-2xl font-bold text-gray-800 dark:text-white/90">{verifiedCount}</h4>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03]">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/10 dark:text-blue-light-400">
            <svg className="h-6 w-6 stroke-current" viewBox="0 0 24 24" fill="none">
              <path d="M5 13L9 17L19 7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-theme-xs font-medium text-gray-500 dark:text-gray-400">Available Stock</span>
              <h4 className="mt-1 text-2xl font-bold text-gray-800 dark:text-white/90">{availableCount}</h4>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03]">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-error-50 text-error-600 dark:bg-error-500/10 dark:text-error-400">
            <svg className="h-6 w-6 stroke-current" viewBox="0 0 24 24" fill="none">
              <path d="M12 9V11M12 15H12.01M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0378 2.66667 10.268 4L3.33978 16C2.56998 17.3333 3.53223 19 5.07183 19Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-theme-xs font-medium text-gray-500 dark:text-gray-400">Out of Stock</span>
              <h4 className="mt-1 text-2xl font-bold text-gray-800 dark:text-white/90">{outOfStockCount}</h4>
            </div>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <ComponentCard title="Asset Catalog">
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
              placeholder="Search assets by title, description or location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Toggle */}
            <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-white/[0.05] dark:bg-white/[0.03]">
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-md transition ${
                  viewMode === "list"
                    ? "bg-white text-brand-500 shadow-sm dark:bg-gray-800 dark:text-brand-400"
                    : "text-gray-400 hover:text-gray-500"
                }`}
              >
                <ListIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-md transition ${
                  viewMode === "grid"
                    ? "bg-white text-brand-500 shadow-sm dark:bg-gray-800 dark:text-brand-400"
                    : "text-gray-400 hover:text-gray-500"
                }`}
              >
                <GridIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Add Asset Button */}
            <Button
              size="sm"
              variant="primary"
              startIcon={<PlusIcon className="w-4 h-4" />}
              onClick={() => setIsCreateOpen(true)}
            >
              Add Asset
            </Button>
          </div>
        </div>

        {/* Filter Section */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5 mb-6 p-4 rounded-xl bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/[0.03]">
          <div>
            <label className="block text-theme-xs font-semibold text-gray-500 mb-1.5 dark:text-gray-400">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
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
              onChange={(e) => {
                setConditionFilter(e.target.value);
                setCurrentPage(1);
              }}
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
              onChange={(e) => {
                setVerificationFilter(e.target.value);
                setCurrentPage(1);
              }}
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
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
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
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] text-gray-700 dark:text-white/80 focus:outline-none focus:ring-1 focus:ring-brand-500 text-sm"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
          </div>
        ) : totalItems === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 border border-dashed border-gray-200 dark:border-white/[0.05] rounded-2xl">
            <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7H4M20 7V17C20 18.1046 19.1046 19 18 19H6C4.89543 19 4 18.1046 4 17V7M20 7C20 5.89543 19.1046 5 18 5H6C4.89543 5 4 5.89543 4 7"/>
            </svg>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">No assets found matching filters.</p>
          </div>
        ) : viewMode === "list" ? (
          /* List View */
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
            <div className="max-w-full overflow-x-auto">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50/50 dark:bg-white/[0.01]">
                  <TableRow>
                    <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400 w-16">ID</TableCell>
                    <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Asset Information</TableCell>
                    <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Category & Location</TableCell>
                    <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Pricing</TableCell>
                    <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Status</TableCell>
                    <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Verified</TableCell>
                    <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-end text-theme-xs dark:text-gray-400 w-24">Actions</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {paginatedAssets.map((asset) => (
                    <TableRow key={asset.id} className="hover:bg-gray-50/40 dark:hover:bg-white/[0.01]">
                      <TableCell className="px-5 py-4 text-theme-sm text-gray-500 dark:text-gray-400">#{asset.id}</TableCell>
                      <TableCell className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={getProductImage(asset.id)}
                            alt={asset.title}
                            className="w-12 h-12 object-cover rounded-lg border border-gray-100 dark:border-white/[0.08]"
                          />
                          <div className="max-w-xs">
                            <span
                              onClick={() => handleOpenDetail(asset)}
                              className="block font-semibold text-gray-800 dark:text-white/90 text-theme-sm hover:text-brand-500 cursor-pointer transition truncate"
                            >
                              {asset.title}
                            </span>
                            <span className="inline-block mt-0.5">
                              <Badge size="sm" color={asset.condition === "Brand New" ? "success" : "warning"}>
                                {asset.condition}
                              </Badge>
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <span className="block text-gray-800 dark:text-white/90 text-theme-sm">
                          {asset.categories?.map((c) => c.category_id).join(" / ") || "Uncategorized"}
                        </span>
                        <span className="block text-gray-400 dark:text-gray-500 text-theme-xs mt-0.5">
                          {asset.location}
                        </span>
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <span className="block font-bold text-gray-900 dark:text-white text-theme-sm">
                          ${asset.price}
                        </span>
                        <span className="block text-theme-xs text-gray-400 dark:text-gray-500 mt-0.5">
                          {asset.negotiable ? "Negotiable" : "Fixed Price"}
                        </span>
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <button
                          onClick={() => handleToggleAvailability(asset)}
                          className="cursor-pointer focus:outline-none transition opacity-90 hover:opacity-100"
                        >
                          <Badge
                            size="sm"
                            color={asset.is_available && asset.stock > 0 ? "success" : "error"}
                          >
                            {asset.is_available && asset.stock > 0 ? `Available (${asset.stock})` : "Out of Stock"}
                          </Badge>
                        </button>
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <button
                          onClick={() => handleToggleVerify(asset)}
                          className="cursor-pointer focus:outline-none transition opacity-90 hover:opacity-100"
                          title="Click to toggle verification status"
                        >
                          <Badge
                            size="sm"
                            color={asset.is_verified ? "info" : "light"}
                          >
                            {asset.is_verified ? "Verified" : "Unverified"}
                          </Badge>
                        </button>
                      </TableCell>
                      <TableCell className="px-5 py-4 text-end">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenDetail(asset)}
                            className="p-1 text-gray-400 hover:text-brand-500 rounded transition dark:hover:text-brand-400"
                            title="View Details"
                          >
                            <EyeIcon className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(asset.id)}
                            className="p-1 text-gray-400 hover:text-error-600 rounded transition dark:hover:text-error-500"
                            title="Delete Asset"
                          >
                            <TrashBinIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        ) : (
          /* Grid View */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedAssets.map((asset) => (
              <div
                key={asset.id}
                className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03] transition duration-300 hover:shadow-md hover:border-gray-300 dark:hover:border-white/[0.1]"
              >
                {/* Image & Badges Overlay */}
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  <img
                    src={getProductImage(asset.id)}
                    alt={asset.title}
                    className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    <Badge size="sm" color={asset.condition === "Brand New" ? "success" : "warning"} variant="solid">
                      {asset.condition}
                    </Badge>
                    <Badge size="sm" color={asset.is_verified ? "info" : "dark"} variant="solid">
                      {asset.is_verified ? "Verified" : "Pending"}
                    </Badge>
                  </div>
                  <div className="absolute top-3 right-3">
                    <Badge size="sm" color={asset.is_available && asset.stock > 0 ? "success" : "error"} variant="solid">
                      {asset.is_available && asset.stock > 0 ? "Available" : "Stock Out"}
                    </Badge>
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-5">
                  <span className="text-theme-xs font-semibold text-brand-500 dark:text-brand-400 uppercase tracking-wider">
                    {/* {asset.categories?.map((c) => c.category.name).join(" / ") || "General"} */}
                  </span>
                  <h5
                    onClick={() => handleOpenDetail(asset)}
                    className="mt-1 text-base font-bold text-gray-800 dark:text-white/90 line-clamp-1 hover:text-brand-500 cursor-pointer transition"
                  >
                    {asset.title}
                  </h5>
                  <p className="mt-2 text-theme-sm text-gray-500 dark:text-gray-400 line-clamp-2 min-h-[40px]">
                    {asset.description || "No description provided."}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-white/[0.05]">
                    <div>
                      <span className="text-theme-xs text-gray-400 dark:text-gray-500">Price</span>
                      <span className="block text-lg font-extrabold text-gray-900 dark:text-white">
                        ${asset.price}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-theme-xs text-gray-400 dark:text-gray-500">Location</span>
                      <span className="block text-theme-sm font-medium text-gray-700 dark:text-gray-300">
                        {asset.location}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Overlay Action Buttons */}
                <div className="flex border-t border-gray-100 dark:border-white/[0.05] bg-gray-50/50 dark:bg-white/[0.01]">
                  <button
                    onClick={() => handleOpenDetail(asset)}
                    className="flex-1 py-3 text-center text-theme-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100/50 dark:hover:bg-white/[0.02] border-r border-gray-100 dark:border-white/[0.05] transition"
                  >
                    Details
                  </button>
                  <button
                    onClick={() => handleToggleVerify(asset)}
                    className={`flex-1 py-3 text-center text-theme-sm font-semibold transition ${
                      asset.is_verified
                        ? "text-orange-500 hover:bg-orange-50/50 dark:hover:bg-orange-500/5"
                        : "text-brand-500 hover:bg-brand-50/50 dark:hover:bg-brand-500/5"
                    } border-r border-gray-100 dark:border-white/[0.05]`}
                  >
                    {asset.is_verified ? "Unverify" : "Verify"}
                  </button>
                  <button
                    onClick={() => handleDelete(asset.id)}
                    className="flex-1 py-3 text-center text-theme-sm font-semibold text-error-600 hover:bg-error-50/50 dark:hover:bg-error-500/5 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Section */}
        {/* {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 dark:border-white/[0.05] pt-4 mt-6">
            <span className="text-theme-xs text-gray-500 dark:text-gray-400">
              Showing <span className="font-semibold">{startIndex + 1}</span> to{" "}
              <span className="font-semibold">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of{" "}
              <span className="font-semibold">{totalItems}</span> assets
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 dark:border-white/[0.05] text-gray-500 dark:text-gray-400 transition hover:bg-gray-50 dark:hover:bg-white/5 disabled:opacity-50"
              >
                <AngleLeftIcon className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-theme-xs font-medium transition ${
                    currentPage === i + 1
                      ? "bg-brand-500 text-white"
                      : "border border-gray-200 dark:border-white/[0.05] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 dark:border-white/[0.05] text-gray-500 dark:text-gray-400 transition hover:bg-gray-50 dark:hover:bg-white/5 disabled:opacity-50"
              >
                <AngleRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )} */}
      </ComponentCard>

      {/* Asset Detail Modal */}
      {isDetailOpen && selectedAsset && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition duration-300">
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900 transition-all scale-100">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-4 mb-5">
              <div>
                <span className="text-theme-xs font-semibold text-brand-500 uppercase">
                  Asset details #{selectedAsset.id}
                </span>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
                  {selectedAsset.title}
                </h3>
              </div>
              <button
                onClick={() => setIsDetailOpen(false)}
                className="text-gray-400 hover:text-gray-500 focus:outline-none p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content Body */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Image & Details */}
              <div>
                <div className="rounded-xl overflow-hidden bg-gray-100 h-64 border border-gray-100 dark:border-white/[0.05]">
                  <img
                    src={getProductImage(selectedAsset.id)}
                    alt={selectedAsset.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <h5 className="text-theme-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Description</h5>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {selectedAsset.description || "No description provided."}
                    </p>
                  </div>
                  <div>
                    <h5 className="text-theme-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Extra Features</h5>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {selectedAsset.extra_features || "None listed"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Spec, Seller & Map */}
              <div className="space-y-5">
                {/* Specifications Panel */}
                <div className="rounded-xl bg-gray-50 p-4 dark:bg-white/[0.02] border border-gray-100 dark:border-white/[0.03]">
                  <h4 className="text-sm font-bold text-gray-800 dark:text-white mb-3">Specifications</h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-gray-400 block">Condition</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{selectedAsset.condition || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Stock Available</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{selectedAsset.stock} units</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Negotiable</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{selectedAsset.negotiable ? "Yes" : "No"}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Location</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{selectedAsset.location}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Bid Price</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {selectedAsset.bid_price ? `$${selectedAsset.bid_price}` : "No Bids"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Created At</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {new Date(selectedAsset.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Category Specifications */}
                {selectedAsset.category_specification && (
                  <div className="rounded-xl bg-gray-50 p-4 dark:bg-white/[0.02] border border-gray-100 dark:border-white/[0.03]">
                    <h4 className="text-sm font-bold text-gray-800 dark:text-white mb-2">Category Specs</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {Object.entries(JSON.parse(selectedAsset.category_specification)).map(([key, val]) => (
                        <div key={key}>
                          <span className="text-gray-400 capitalize block">{key}</span>
                          <span className="font-semibold text-gray-800 dark:text-gray-200">{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Seller & Contact Details */}
                <div className="rounded-xl border border-gray-100 p-4 dark:border-white/[0.05]">
                  <h4 className="text-sm font-bold text-gray-800 dark:text-white mb-3">Seller Profile</h4>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/10">
                      <UserCircleIcon className="w-6 h-6" />
                    </span>
                    <div>
                      <span className="block text-sm font-semibold text-gray-800 dark:text-white">
                        {selectedAsset.seller?.name || "Anonymous Seller"}
                      </span>
                      <span className="block text-xs text-gray-400">
                        {selectedAsset.seller?.email || "No email provided"}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-400 block">Phone</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{selectedAsset.phone || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Seller Status</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {selectedAsset.seller?.is_verified ? "Verified Member" : "Standard Member"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Map Coordinates Placeholder */}
                {selectedAsset.coordinates && (
                  <div className="rounded-xl bg-gray-50 p-4 dark:bg-white/[0.02] border border-gray-100 dark:border-white/[0.03]">
                    <h4 className="text-sm font-bold text-gray-800 dark:text-white mb-2">Location Coordinates</h4>
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-gray-400 block">Latitude</span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">{selectedAsset.coordinates.latitude}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Longitude</span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">{selectedAsset.coordinates.longitude}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-gray-100 dark:border-gray-800 pt-5 mt-6">
              <Button variant="outline" size="sm" onClick={() => setIsDetailOpen(false)}>
                Close
              </Button>
              <Button
                variant={selectedAsset.is_verified ? "outline" : "primary"}
                size="sm"
                onClick={() => handleToggleVerify(selectedAsset)}
              >
                {selectedAsset.is_verified ? "Revoke Verification" : "Approve & Verify"}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/assets/${selectedAsset.id}/create-auction`)}
                className="bg-brand-500 hover:bg-brand-600 text-white"
              >
                Create Auction
              </Button>
              <Button
                variant={selectedAsset.is_available ? "outline" : "primary"}
                size="sm"
                onClick={() => handleToggleAvailability(selectedAsset)}
                className="bg-warning-500 hover:bg-warning-600 text-white border-0"
              >
                {selectedAsset.is_available ? "Mark Out of Stock" : "Mark Available"}
              </Button>
              <Button
                className="bg-error-600 hover:bg-error-700 text-white border-0"
                size="sm"
                onClick={() => handleDelete(selectedAsset.id)}
              >
                Delete Asset
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Asset Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition duration-300">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900 transition-all scale-100">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-4 mb-5">
              <div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
                  Add New Asset
                </h3>
                <p className="text-xs text-gray-400 mt-1">Register a new asset and list it immediately.</p>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-gray-400 hover:text-gray-500 focus:outline-none p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateAsset} className="space-y-4">
              <div>
                <Label htmlFor="assetTitle">Asset Title *</Label>
                <InputField
                  id="assetTitle"
                  type="text"
                  placeholder="e.g. MacBook Pro M3 14\"
                  value={newAssetData.title}
                  onChange={(e) => setNewAssetData({ ...newAssetData, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="assetPrice">Price ($) *</Label>
                  <InputField
                    id="assetPrice"
                    type="number"
                    placeholder="1200"
                    value={newAssetData.price || ""}
                    onChange={(e) => setNewAssetData({ ...newAssetData, price: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="assetBidPrice">Starting Bid ($)</Label>
                  <InputField
                    id="assetBidPrice"
                    type="number"
                    placeholder="1100"
                    value={newAssetData.bid_price || ""}
                    onChange={(e) => setNewAssetData({ ...newAssetData, bid_price: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="assetCondition">Condition</Label>
                  <Select
                    options={[
                      { value: "Brand New", label: "Brand New" },
                      { value: "Used", label: "Used" }
                    ]}
                    defaultValue={newAssetData.condition}
                    onChange={(val) => setNewAssetData({ ...newAssetData, condition: val as "Brand New" | "Used" })}
                  />
                </div>
                <div>
                  <Label htmlFor="assetNegotiable">Negotiable</Label>
                  <Select
                    options={[
                      { value: "1", label: "Yes, Negotiable" },
                      { value: "0", label: "No, Fixed Price" }
                    ]}
                    defaultValue={String(newAssetData.negotiable)}
                    onChange={(val) => setNewAssetData({ ...newAssetData, negotiable: Number(val) as 0 | 1 })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="assetLocation">Location *</Label>
                  <InputField
                    id="assetLocation"
                    type="text"
                    placeholder="City, State"
                    value={newAssetData.location}
                    onChange={(e) => setNewAssetData({ ...newAssetData, location: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="assetPhone">Contact Phone *</Label>
                  <InputField
                    id="assetPhone"
                    type="number"
                    placeholder="9876543210"
                    value={newAssetData.phone || ""}
                    onChange={(e) => setNewAssetData({ ...newAssetData, phone: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="assetStock">Stock Quantity</Label>
                  <InputField
                    id="assetStock"
                    type="number"
                    value={newAssetData.stock}
                    onChange={(e) => setNewAssetData({ ...newAssetData, stock: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="assetVerify">Verify Asset Immediately</Label>
                  <Select
                    options={[
                      { value: "no", label: "No, set as Pending" },
                      { value: "yes", label: "Yes, pre-approve" }
                    ]}
                    defaultValue={newAssetData.is_verified ? "yes" : "no"}
                    onChange={(val) => setNewAssetData({ ...newAssetData, is_verified: val === "yes" })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="assetDesc">Description</Label>
                <TextArea
                  placeholder="Provide brief details about the asset..."
                  rows={3}
                  value={newAssetData.description}
                  onChange={(val) => setNewAssetData({ ...newAssetData, description: val })}
                />
              </div>

              <div>
                <Label htmlFor="assetExtra">Extra Features (comma separated)</Label>
                <InputField
                  id="assetExtra"
                  type="text"
                  placeholder="e.g. Free shipping, 1 year warranty"
                  value={newAssetData.extra_features}
                  onChange={(e) => setNewAssetData({ ...newAssetData, extra_features: e.target.value })}
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-gray-100 dark:border-gray-800 pt-5 mt-6">
                <Button variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" className="px-6">
                  Save Asset
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

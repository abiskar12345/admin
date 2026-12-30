import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";
import Button from "../../components/ui/button/Button";
import Badge from "../../components/ui/badge/Badge";

// Existing Form Components
import Label from "../../components/form/Label";
import InputField from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import DatePicker from "../../components/form/date-picker";

import { fetchAssetById } from "../../services/asset";
import { createAuction } from "../../services/auction";
import { IAsset } from "../../types/asset";

export default function CreateAuction() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<IAsset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [startPrice, setStartPrice] = useState<number>(0);
  const [minIncrement, setMinIncrement] = useState<number>(10);
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [status, setStatus] = useState<"scheduled" | "active">("active");
  const [submitting, setSubmitting] = useState(false);
  console.log(product)

  useEffect(() => {
    if (productId) {
      loadProduct(Number(productId));
    } else {
      setError("No product ID provided");
      setLoading(false);
    }
  }, [productId]);

  const loadProduct = async (id: number) => {
    try {
      setLoading(true);
      const data = await fetchAssetById(id);
      setProduct(data);
      // Pre-fill default values
      setStartPrice(data.bid_price || data.price);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load product details.");
    } finally {
      setLoading(false);
    }
  };

  // Set default times on mount
  useEffect(() => {
    const now = new Date();
    const nowStr = now.toISOString().slice(0, 10); // YYYY-MM-DD

    const future = new Date();
    future.setDate(future.getDate() + 7);
    const futureStr = future.toISOString().slice(0, 10);

    setStartTime(nowStr);
    setEndTime(futureStr);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    if (new Date(startTime) >= new Date(endTime)) {
      alert("End time must be after start time");
      return;
    }

    try {
      setSubmitting(true);
      await createAuction({
        product_id: Number(productId) ?? Number(0),
        start_price: startPrice,
        current_price: startPrice,
        min_increment: minIncrement,
        start_time: new Date(startTime),
        end_time: new Date(endTime),
        status: status,
      });

      alert("Auction successfully created!");
      navigate("/assets");
    } catch (err: any) {
      console.error(err);
      alert("Failed to create auction. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const getProductImage = (id: number) => {
    const images = ["product-01.jpg", "product-02.jpg", "product-03.jpg", "product-04.jpg", "product-05.jpg"];
    const idx = (id - 1) % images.length;
    return `/images/product/${images[idx]}`;
  };

  const statusOptions = [
    { value: "active", label: "Active (Starts immediately)" },
    { value: "scheduled", label: "Scheduled (Draft / Delayed)" },
  ];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-6 text-center">
        <h4 className="text-lg font-semibold text-error-600 mb-2">Error</h4>
        <p className="text-gray-500 dark:text-gray-400 mb-4">{error || "Product not found"}</p>
        <Button variant="outline" onClick={() => navigate("/assets")}>
          Back to Assets
        </Button>
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title={`Create Auction for ${product.title} | TailAdmin`}
        description="Schedule or activate an auction for e-commerce assets."
      />
      <PageBreadcrumb pageTitle="Setup Product Auction" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Product Information Card */}
        <div className="lg:col-span-1 space-y-6">
          <ComponentCard title="Product Summary">
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden bg-gray-100 h-56 border border-gray-100 dark:border-white/[0.05]">
                <img
                  src={getProductImage(product.id)}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <span className="text-theme-xs font-semibold text-brand-500 uppercase">
                  Product #{product.id}
                </span>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white/90 mt-0.5">
                  {product.title}
                </h3>
              </div>

              <div className="border-t border-gray-100 dark:border-white/[0.05] pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Regular Price:</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">${product.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Condition:</span>
                  <Badge size="sm" color={product.condition === "Brand New" ? "success" : "warning"}>
                    {product.condition || "Used"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Stock Available:</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{product.stock} units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Location:</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{product.location}</span>
                </div>
              </div>
            </div>
          </ComponentCard>
        </div>

        {/* Right Column: Auction Configuration Form */}
        <div className="lg:col-span-2">
          <ComponentCard title="Auction Configuration">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startPrice">Start Price ($) *</Label>
                  <InputField
                    id="startPrice"
                    type="number"
                    placeholder="e.g. 1000"
                    value={startPrice}
                    onChange={(e) => setStartPrice(Number(e.target.value))}
                    hint="Starting bid amount for bidders."
                  />
                </div>

                <div>
                  <Label htmlFor="minIncrement">Min Bid Increment ($) *</Label>
                  <InputField
                    id="minIncrement"
                    type="number"
                    placeholder="e.g. 10"
                    value={minIncrement}
                    onChange={(e) => setMinIncrement(Number(e.target.value))}
                    hint="Minimum additional amount required for a new bid."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DatePicker
                  id="startTime"
                  label="Start Time *"
                  placeholder="Select start date"
                  defaultDate={startTime}
                  onChange={(_dates, dateStr) => setStartTime(dateStr)}
                />

                <DatePicker
                  id="endTime"
                  label="End Time *"
                  placeholder="Select end date"
                  defaultDate={endTime}
                  onChange={(_dates, dateStr) => setEndTime(dateStr)}
                />
              </div>

              <div>
                <Label htmlFor="status">Initial Status</Label>
                <Select
                  options={statusOptions}
                  defaultValue={status}
                  onChange={(val) => setStatus(val as "scheduled" | "active")}
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-gray-100 dark:border-white/[0.05] pt-5 mt-6">
                <Button
                  variant="outline"
                  onClick={() => navigate("/assets")}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  className="px-6"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create & Publish Auction"}
                </Button>
              </div>
            </form>
          </ComponentCard>
        </div>
      </div>
    </>
  );
}

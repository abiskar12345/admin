import Badge from "../../../components/ui/badge/Badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "../../../components/ui/table";
import { EyeIcon, TrashBinIcon } from "../../../icons";
import { IAsset } from "../../../types/asset";

interface AssetTableViewProps {
  assets: IAsset[];
  getProductImage: (id: number) => string;
  onOpenDetail: (asset: IAsset) => void;
  onToggleVerify: (asset: IAsset) => void;
  onToggleAvailability: (asset: IAsset) => void;
  onDelete: (id: number) => void;
}

export default function AssetTableView({
  assets,
  getProductImage,
  onOpenDetail,
  onToggleVerify,
  onToggleAvailability,
  onDelete,
}: AssetTableViewProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50/50 dark:bg-white/[0.01]">
            <TableRow>
              <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400 w-16">ID</TableCell>
              <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Product</TableCell>
              <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Category & Location</TableCell>
              <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Pricing</TableCell>
              <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Status</TableCell>
              <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-start text-theme-xs dark:text-gray-400">Verified</TableCell>
              <TableCell isHeader className="px-5 py-3 font-semibold text-gray-500 text-end text-theme-xs dark:text-gray-400 w-24">Actions</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {assets.map((asset) => (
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
                        onClick={() => onOpenDetail(asset)}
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
                    {/* {asset.categories?.map((c) => c.category.name).join(" / ") || "Uncategorized"} */}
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
                    onClick={() => onToggleAvailability(asset)}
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
                    onClick={() => onToggleVerify(asset)}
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
                      onClick={() => onOpenDetail(asset)}
                      className="p-1 text-gray-400 hover:text-brand-500 rounded transition dark:hover:text-brand-400"
                      title="View Details"
                    >
                      <EyeIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => onDelete(asset.id)}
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
  );
}

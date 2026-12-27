import type { IAsset } from "../types/asset";

export interface FetchAssetsParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string | number;
  condition?: string;
  verified?: boolean;
  available?: boolean;
  sort?: string;
}
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";


export async function fetchAssets(
  params: FetchAssetsParams = {}
) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== "" &&
      value !== "All"
    ) {
      query.append(key, String(value));
    }
  });

  const res = await fetch(
    `${API_BASE_URL}/product?${query.toString()}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch assets");
  }

  return res.json();
}

export async function fetchAssetById(id: number): Promise<IAsset> {
    const res = await fetch(`${API_BASE_URL}/product/details/{id}`);
    if (!res.ok) throw new Error("Asset not found");
    return res.json();

}

export async function createAsset(data: Partial<IAsset>): Promise<IAsset> {
    const res = await fetch(`${API_BASE_URL}/product`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create asset");
    return res.json();
  
}

export async function updateAsset(id: number, data: Partial<IAsset>): Promise<IAsset> {
    const res = await fetch(`${API_BASE_URL}/product/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update asset");
    return res.json();

}

export async function deleteAsset(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/product/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete asset");
    return;
 
}

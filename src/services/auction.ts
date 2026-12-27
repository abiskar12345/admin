import type { AuctionAttributes, AuctionCreationAttributes } from "../types/auction";

const API_BASE_URL = "http://localhost:5000/api";
const url = `${API_BASE_URL}/auction`;





export async function fetchAuctions(): Promise<AuctionAttributes[]> {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch auctions");
    return res.json();
 
}

export async function fetchAuctionsByProductId(
  productId: number,
): Promise<AuctionAttributes[]> {
    const res = await fetch(`${API_BASE_URL}/products/${productId}/auctions`);
    if (!res.ok) throw new Error("Failed to fetch auctions for product");
    return res.json();
  }



export async function createAuction(
  data: AuctionCreationAttributes,
): Promise<AuctionAttributes> {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create auction");
    return res.json();
  }



export async function updateAuctionStatus(
  id: number,
  status: AuctionAttributes["status"],
): Promise<AuctionAttributes> {
    const res = await fetch(`${API_BASE_URL}/auctions/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error("Failed to update auction status");
    return res.json();
  }



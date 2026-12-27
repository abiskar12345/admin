import { ICategory } from './category';
import { IImages } from './image';
import { User } from './auth';

export type IAsset = {
    id: number;
    title: string;
    price: number;
    bid_price: number;
    bid_priceupdated?: Date | null;
    negotiable?: 0 | 1;
    description?: string | null;
    extra_features?: string | null;
    location: string;
    phone: number;
    seller_id: number;
    category_specification?: string // as Record<string, any>;
    brand?: number | null;
    extra_specifications?: string //  as Record<string, any>;
    condition?: 'Used' | 'Brand New' | null;
    created_at: Date;
    is_available: boolean;
    stock: number;
    expire_at: Date;
    updated_at: Date;
    is_verified: boolean;
    verified_by?: number | null;
    coordinates?: { latitude: number; longitude: number };
    // Relationships
    categories?: {
        category: ICategory,
        category_id: number
    }[];
    image?: IImages[];
    seller?: User;
};

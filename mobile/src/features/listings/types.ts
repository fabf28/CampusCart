export type ListingStatus = 'active' | 'sold' | 'withdrawn' | 'removed';

export type ListingSummary = {
  listing_id: number;
  seller_id: number;
  title: string;
  price: number;
  status: ListingStatus;
  condition: string;
  category: string;
  preferred_location: string | null;
  date_posted: string;
  seller_fname?: string;
  seller_lname?: string;
  buyer_id?: number | null;
  buyer_fname?: string | null;
  buyer_lname?: string | null;
  final_price?: number | null;
  sold_date?: string | null;
  is_saved?: boolean;
  thumbnail: string | null;
};

export type ListingDetail = ListingSummary & {
  description: string;
  avg_rating: number | null;
  images: string[];
  is_saved: boolean;
};

export type ListingBuyer = {
  user_id: number;
  fname: string;
  lname: string;
  messaged: boolean;
};

export type ListingFilters = {
  q?: string;
  category?: string;
  condition?: string;
  max_price?: number;
  preferred_location?: string;
};

export type PickedImage = {
  uri: string;
  name: string;
  type: string;
  file?: File;
};

export type ListingFormInput = {
  title: string;
  price: string;
  description: string;
  condition: string;
  category: string;
  preferred_location: string;
  newImages: PickedImage[];
  removeImages?: string[];
};

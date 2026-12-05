import { apiFetch } from '@/lib/api';

import type {
  ListingBuyer,
  ListingDetail,
  ListingFilters,
  ListingFormInput,
  ListingSummary,
} from './types';

function buildQuery(filters: ListingFilters): string {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set('q', filters.q.trim());
  if (filters.category) params.set('category', filters.category);
  if (filters.condition) params.set('condition', filters.condition);
  if (filters.max_price !== undefined) params.set('max_price', String(filters.max_price));
  if (filters.preferred_location) params.set('preferred_location', filters.preferred_location);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

function buildListingFormData(input: ListingFormInput): FormData {
  const form = new FormData();
  form.append('title', input.title.trim());
  form.append('price', input.price.trim());
  form.append('description', input.description.trim());
  form.append('condition', input.condition);
  form.append('category', input.category);
  form.append('preferred_location', input.preferred_location);

  if (input.removeImages && input.removeImages.length > 0) {
    form.append('remove_images', JSON.stringify(input.removeImages));
  }

  for (const img of input.newImages) {
    if (img.file) {
      form.append('images', img.file);
    } else {
      form.append('images', {
        uri: img.uri,
        name: img.name,
        type: img.type,
      } as unknown as Blob);
    }
  }

  return form;
}

export function fetchListings(filters: ListingFilters = {}): Promise<ListingSummary[]> {
  return apiFetch<ListingSummary[]>(`/api/listings/${buildQuery(filters)}`);
}

export function fetchListingDetail(listingId: number | string): Promise<ListingDetail> {
  return apiFetch<ListingDetail>(`/api/listings/${listingId}/`);
}

export function fetchMyListings(): Promise<ListingSummary[]> {
  return apiFetch<ListingSummary[]>('/api/listings/mine/');
}

export function fetchSavedListings(): Promise<ListingSummary[]> {
  return apiFetch<ListingSummary[]>('/api/listings/saved/');
}

export function createListing(input: ListingFormInput): Promise<ListingDetail> {
  if (input.newImages.length > 0) {
    return apiFetch<ListingDetail>('/api/listings/', {
      method: 'POST',
      body: buildListingFormData(input),
    });
  }
  return apiFetch<ListingDetail>('/api/listings/', {
    method: 'POST',
    body: {
      title: input.title.trim(),
      price: input.price.trim(),
      description: input.description.trim(),
      condition: input.condition,
      category: input.category,
      preferred_location: input.preferred_location,
    },
  });
}

export function updateListing(
  listingId: number | string,
  input: ListingFormInput,
): Promise<ListingDetail> {
  if (input.newImages.length > 0) {
    return apiFetch<ListingDetail>(`/api/listings/${listingId}/`, {
      method: 'PATCH',
      body: buildListingFormData(input),
    });
  }
  return apiFetch<ListingDetail>(`/api/listings/${listingId}/`, {
    method: 'PATCH',
    body: {
      title: input.title.trim(),
      price: input.price.trim(),
      description: input.description.trim(),
      condition: input.condition,
      category: input.category,
      preferred_location: input.preferred_location,
      remove_images: input.removeImages ?? [],
    },
  });
}

export function withdrawListing(listingId: number | string): Promise<{ detail: string }> {
  return apiFetch<{ detail: string }>(`/api/listings/${listingId}/`, {
    method: 'DELETE',
  });
}

export function fetchListingBuyers(listingId: number | string): Promise<ListingBuyer[]> {
  return apiFetch<ListingBuyer[]>(`/api/listings/${listingId}/buyers/`);
}

export function markListingSold(
  listingId: number | string,
  buyerId: number,
  finalPrice: number,
): Promise<ListingDetail> {
  return apiFetch<ListingDetail>(`/api/listings/${listingId}/mark-sold/`, {
    method: 'POST',
    body: { buyer_id: buyerId, final_price: finalPrice },
  });
}

export function saveListing(listingId: number | string): Promise<{ saved: boolean }> {
  return apiFetch<{ saved: boolean }>(`/api/listings/${listingId}/save/`, {
    method: 'POST',
  });
}

export function unsaveListing(listingId: number | string): Promise<{ saved: boolean }> {
  return apiFetch<{ saved: boolean }>(`/api/listings/${listingId}/save/`, {
    method: 'DELETE',
  });
}

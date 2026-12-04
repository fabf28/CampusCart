const baseUrl = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

export type Session = { token: string; name: string };
export type Page<T> = { items: T[]; page: number; has_more: boolean };

export type Report = {
  report_id: number;
  status: 'open' | 'resolved';
  report_type: string;
  reporter_name: string;
  report_date: string;
  reason: string;
  subject_name: string | null;
  listing_title: string | null;
  subject_id: number | null;
  listing_id: number | null;
  action_taken: string | null;
  resolved_date: string | null;
  resolved_by: string | null;
};

export type Student = {
  user_id: number;
  ucid: string;
  fname: string;
  lname: string;
  email: string;
  is_verified: boolean;
  suspended: boolean;
};

export type Suspension = {
  suspension_id: number;
  start_date: string;
  end_date: string | null;
  reason: string;
  issued_by: string;
  status: 'active' | 'scheduled' | 'ended';
};

export type Listing = {
  listing_id: number;
  title: string;
  description: string;
  price: string;
  status: 'active' | 'sold' | 'withdrawn' | 'removed';
  category: string;
  condition: string;
  preferred_location: string | null;
  seller_name: string;
  takedown_reason: string | null;
};

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

type RequestOptions = { body?: object; signal?: AbortSignal; token?: string };

export async function adminRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, token, signal } = options;
  const response = await fetch(`${baseUrl}/api/admin/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) {
    throw new ApiError(response.status, result?.error ?? `The server returned HTTP ${response.status}.`);
  }
  return result as T;
}

export type AdminRequest = <T>(
  path: string,
  options?: Omit<RequestOptions, 'token'>,
) => Promise<T>;

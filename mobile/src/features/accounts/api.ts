// every accounts request the app makes, same as the curl tests

import { apiFetch } from '@/lib/api';


export type User = {
  user_id: number;
  user_type: 'student' | 'admin';
  email: string;
  fname: string;
  lname: string;
  ucid?: string | null;
};

export type SignupInput = { fname: string; lname: string; email: string; ucid: string; password: string };



export const signupRequest = ( input: SignupInput ) =>
  apiFetch<{ message: string; user_id: number; verify_url?: string }>( '/api/auth/signup/', { method:'POST', body:input } );

export const loginRequest = ( email: string, password: string ) =>
  apiFetch<{ token: string; user: User }>( '/api/auth/login/', { method:'POST', body:{ email, password } } );


export const resendVerificationRequest = ( email: string ) =>
  apiFetch<{ message: string; verify_url?: string }>( '/api/auth/resend-verification/', { method:'POST', body:{ email } } );

export const meRequest = () => apiFetch<User>( '/api/auth/me/' );



// profiles, reviews, reports

export type Review = {
  review_id: number;
  author_id: number;
  author_fname: string;
  author_lname: string;
  rating: number;
  comment: string | null;
  review_date: string;
};

export type Profile = {
  user_id: number;
  fname: string;
  lname: string;
  user_type: 'student' | 'admin';
  bio: string;
  profile_picture: string | null;
  avg_rating: number | null;
  suspended: boolean;
  reviews: Review[];
};

export type ReportType = 'profile' | 'post' | 'app';



export const getProfile = ( userId: number | string ) => apiFetch<Profile>( `/api/profiles/${userId}/` );

export const getMyProfile = () => apiFetch<Profile>( '/api/profiles/me/' );

export const updateMyProfile = ( data: { fname?: string; lname?: string; bio?: string } ) =>
  apiFetch<Profile>( '/api/profiles/me/', { method:'PATCH', body:data } );


export const postReview = ( subjectId: number, rating: number, comment: string ) =>
  apiFetch<{ review_id: number; message: string }>( '/api/reviews/', { method:'POST', body:{ subject_id:subjectId, rating, comment } } );


export const fileReport = ( body: { report_type: ReportType; reason: string; subject_id?: number; listing_id?: number } ) =>
  apiFetch<{ report_id: number; message: string }>( '/api/reports/', { method:'POST', body } );

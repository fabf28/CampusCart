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

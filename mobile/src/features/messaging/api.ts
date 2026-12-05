import { apiFetch } from '@/lib/api';

import type {
  ConversationDetail,
  ConversationSummary,
  StudentOption,
  ThreadResponse,
} from './types';

export function fetchConversations(): Promise<ConversationSummary[]> {
  return apiFetch<ConversationSummary[]>('/api/messages/conversations/');
}

export function startConversation(payload: {
  recipient_id: number;
  listing_id?: number | null;
  content?: string;
}): Promise<ConversationDetail> {
  return apiFetch<ConversationDetail>('/api/messages/conversations/', {
    method: 'POST',
    body: payload,
  });
}

export function fetchThread(conversationId: number | string): Promise<ThreadResponse> {
  return apiFetch<ThreadResponse>(`/api/messages/conversations/${conversationId}/`);
}

export function sendMessage(
  conversationId: number | string,
  content: string,
): Promise<ThreadResponse> {
  return apiFetch<ThreadResponse>(`/api/messages/conversations/${conversationId}/`, {
    method: 'POST',
    body: { content },
  });
}

export function fetchMessageableStudents(): Promise<StudentOption[]> {
  return apiFetch<StudentOption[]>('/api/messages/students/');
}

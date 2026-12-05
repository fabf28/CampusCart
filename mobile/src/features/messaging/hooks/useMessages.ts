import { useCallback, useEffect, useState } from 'react';

import {
  fetchConversations,
  fetchMessageableStudents,
  fetchThread,
  sendMessage,
} from '../api';
import type {
  ConversationDetail,
  ConversationSummary,
  MessageItem,
  StudentOption,
} from '../types';

export function useConversations() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchConversations();
      setConversations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { conversations, loading, error, reload };
}

export function useMessages(conversationId: string | undefined) {
  const [conversation, setConversation] = useState<ConversationDetail | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!conversationId) return;
    setError(null);
    try {
      const res = await fetchThread(conversationId);
      setConversation(res.conversation);
      setMessages(res.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    void reload();
    const timer = setInterval(() => {
      void reload();
    }, 5000);
    return () => clearInterval(timer);
  }, [reload]);

  async function send(content: string) {
    if (!conversationId || !content.trim()) return;
    setSending(true);
    setError(null);
    try {
      const res = await sendMessage(conversationId, content.trim());
      setConversation(res.conversation);
      setMessages(res.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
      throw err;
    } finally {
      setSending(false);
    }
  }

  return { conversation, messages, loading, sending, error, reload, send };
}

export function useMessageableStudents() {
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchMessageableStudents();
      setStudents(list);
    } finally {
      setLoading(false);
    }
  }, []);

  return { students, loading, load };
}

export type ConversationSummary = {
  conversation_id: number;
  listing_id: number | null;
  started_at: string;
  last_message_at: string | null;
  other_user_id: number;
  other_fname: string;
  other_lname: string;
  listing_title: string | null;
  listing_price: number | null;
  listing_status: string | null;
  last_message: string | null;
  unread_count: number;
};

export type ConversationDetail = {
  conversation_id: number;
  listing_id: number | null;
  user_id1: number;
  user_id2: number;
  started_at: string;
  other_user_id: number;
  other_fname: string;
  other_lname: string;
  listing_title: string | null;
  listing_price: number | null;
  listing_status: string | null;
};

export type MessageItem = {
  message_id: number;
  sender_id: number;
  content: string;
  sent_at: string;
  is_read: boolean;
};

export type ThreadResponse = {
  conversation: ConversationDetail;
  messages: MessageItem[];
};

export type StudentOption = {
  user_id: number;
  fname: string;
  lname: string;
};

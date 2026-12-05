import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Campus } from '@/constants/campus';
import { useAuth } from '@/features/accounts/auth-context';
import { MessageBubble } from '@/features/messaging/components/MessageBubble';
import { useMessages } from '@/features/messaging/hooks/useMessages';

export default function ChatThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { conversation, messages, loading, sending, error, send } = useMessages(id);

  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  async function handleSend() {
    const text = draft.trim();
    if (!text || sending) return;
    setDraft('');
    try {
      await send(text);
    } catch {
      setDraft(text);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/messages'))}
            style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>

          <Pressable
            disabled={!conversation}
            onPress={() =>
              conversation &&
              router.push(`/user/${conversation.other_user_id}`)
            }
            style={styles.headerCenter}>
            <Text style={styles.headerName} numberOfLines={1}>
              {conversation
                ? `${conversation.other_fname} ${conversation.other_lname}`
                : 'Chat'}
            </Text>
          </Pressable>

          <View style={styles.headerSpacer} />
        </View>

        {conversation?.listing_id && conversation.listing_title ? (
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(listings)/[id]',
                params: { id: String(conversation.listing_id) },
              })
            }
            style={styles.listingBanner}>
            <Text style={styles.listingTitle} numberOfLines={1}>
              {conversation.listing_title}
            </Text>
            <Text style={styles.listingMeta}>
              {conversation.listing_price != null
                ? `$${conversation.listing_price.toFixed(2)}`
                : ''}
              {conversation.listing_status ? ` · ${conversation.listing_status}` : ''}
              {' · View ›'}
            </Text>
          </Pressable>
        ) : null}

        {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={Campus.red} size="large" />
          </View>
        ) : (
          <ScrollView
            ref={scrollRef}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
            contentContainerStyle={styles.messagesList}>
            {messages.length === 0 ? (
              <Text style={styles.emptyText}>
                No messages yet. Send a message below to start!
              </Text>
            ) : (
              messages.map((msg) => (
                <MessageBubble
                  key={msg.message_id}
                  message={msg}
                  isMine={Boolean(user && msg.sender_id === user.user_id)}
                />
              ))
            )}
          </ScrollView>
        )}

        <View style={styles.composer}>
          <TextInput
            placeholder="Write a message..."
            placeholderTextColor={Campus.gray}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={() => void handleSend()}
            style={styles.input}
          />
          <Pressable
            accessibilityRole="button"
            disabled={sending || !draft.trim()}
            onPress={() => void handleSend()}
            style={[
              styles.sendBtn,
              (sending || !draft.trim()) && styles.sendBtnDisabled,
            ]}>
            <Text style={styles.sendText}>{sending ? '...' : 'Send'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Campus.white,
  },
  flex: {
    flex: 1,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Campus.border,
  },
  backBtn: {
    paddingVertical: 4,
    paddingRight: 12,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: Campus.red,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerName: {
    fontSize: 17,
    fontWeight: '700',
    color: Campus.black,
  },
  headerSpacer: {
    width: 52,
  },
  listingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Campus.lightGray,
    borderBottomWidth: 1,
    borderBottomColor: Campus.border,
  },
  listingTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: Campus.black,
  },
  listingMeta: {
    fontSize: 13,
    fontWeight: '600',
    color: Campus.red,
  },
  errorBanner: {
    backgroundColor: '#FDECEE',
    color: Campus.red,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '600',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesList: {
    padding: 16,
    gap: 10,
    flexGrow: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: Campus.gray,
    fontSize: 14,
    marginTop: 24,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: Campus.border,
    backgroundColor: Campus.white,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 110,
    backgroundColor: Campus.lightGray,
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: Campus.black,
  },
  sendBtn: {
    backgroundColor: Campus.red,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  sendText: {
    color: Campus.white,
    fontSize: 14,
    fontWeight: '700',
  },
});

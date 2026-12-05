import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Campus } from '@/constants/campus';
import { Avatar } from '@/features/accounts/components/avatar';
import { startConversation } from '@/features/messaging/api';
import {
  useConversations,
  useMessageableStudents,
} from '@/features/messaging/hooks/useMessages';

export default function MessagesScreen() {
  const { conversations, loading, error, reload } = useConversations();
  const { students, loading: loadingStudents, load: loadStudents } = useMessageableStudents();

  const [newChatOpen, setNewChatOpen] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  function openNewChat() {
    setStartError(null);
    setNewChatOpen(true);
    void loadStudents();
  }

  async function handlePickStudent(recipientId: number) {
    setStarting(true);
    setStartError(null);
    try {
      const conv = await startConversation({ recipient_id: recipientId });
      setNewChatOpen(false);
      router.push({
        pathname: '/(messaging)/[id]',
        params: { id: String(conv.conversation_id) },
      });
    } catch (err) {
      setStartError(err instanceof Error ? err.message : 'Could not start conversation');
    } finally {
      setStarting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {Platform.OS === 'web' ? <View style={styles.webNavSpacer} /> : null}

        <View style={styles.header}>
          <Text style={styles.title}>Messages</Text>
          <Pressable
            accessibilityRole="button"
            onPress={openNewChat}
            style={styles.newBtn}>
            <Text style={styles.newBtnText}>+ New chat</Text>
          </Pressable>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Button title="Retry" variant="secondary" onPress={() => void reload()} />
          </View>
        ) : null}

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={Campus.red} size="large" />
          </View>
        ) : conversations.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap "Message seller" on any listing or start a new chat here.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {conversations.map((conv) => (
              <Pressable
                key={conv.conversation_id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/(messaging)/[id]',
                    params: { id: String(conv.conversation_id) },
                  })
                }
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
                <Avatar fname={conv.other_fname} lname={conv.other_lname} size={46} />

                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <Text style={styles.name} numberOfLines={1}>
                      {conv.other_fname} {conv.other_lname}
                    </Text>
                    {conv.unread_count > 0 ? (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadText}>{conv.unread_count}</Text>
                      </View>
                    ) : null}
                  </View>

                  {conv.listing_title ? (
                    <Text style={styles.listingTag} numberOfLines={1}>
                      Re: {conv.listing_title}
                      {conv.listing_price != null ? ` ($${conv.listing_price.toFixed(2)})` : ''}
                    </Text>
                  ) : null}

                  <Text style={styles.preview} numberOfLines={1}>
                    {conv.last_message ?? 'No messages yet — say hello!'}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={newChatOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Start a conversation</Text>
            <Text style={styles.modalSubtitle}>Pick a student to message:</Text>

            {startError ? <Text style={styles.errorText}>{startError}</Text> : null}

            {loadingStudents ? (
              <ActivityIndicator color={Campus.red} />
            ) : students.length === 0 ? (
              <Text style={styles.emptySubtitle}>No other verified students found.</Text>
            ) : (
              <ScrollView style={styles.studentList} contentContainerStyle={{ gap: 8 }}>
                {students.map((s) => (
                  <Pressable
                    key={s.user_id}
                    disabled={starting}
                    onPress={() => void handlePickStudent(s.user_id)}
                    style={({ pressed }) => [styles.studentRow, pressed && styles.pressed]}>
                    <Avatar fname={s.fname} lname={s.lname} size={36} />
                    <Text style={styles.studentName}>
                      {s.fname} {s.lname}
                    </Text>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}

            <Button
              title="Cancel"
              variant="secondary"
              onPress={() => setNewChatOpen(false)}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Campus.white,
  },
  container: {
    padding: 16,
    gap: 14,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 40,
  },
  webNavSpacer: {
    height: 52,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Campus.black,
  },
  newBtn: {
    backgroundColor: Campus.red,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  newBtnText: {
    color: Campus.white,
    fontSize: 14,
    fontWeight: '700',
  },
  center: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  errorBox: {
    gap: 10,
    padding: 14,
    backgroundColor: '#FDECEE',
    borderRadius: 12,
  },
  errorText: {
    color: Campus.red,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyBox: {
    paddingVertical: 40,
    gap: 6,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Campus.black,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Campus.gray,
    textAlign: 'center',
  },
  list: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 14,
    padding: 12,
    backgroundColor: Campus.white,
  },
  pressed: {
    backgroundColor: Campus.lightGray,
  },
  cardBody: {
    flex: 1,
    gap: 3,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: Campus.black,
  },
  unreadBadge: {
    backgroundColor: Campus.red,
    borderRadius: 999,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    color: Campus.white,
    fontSize: 12,
    fontWeight: '700',
  },
  listingTag: {
    fontSize: 12,
    fontWeight: '600',
    color: Campus.red,
  },
  preview: {
    fontSize: 14,
    color: Campus.gray,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: Campus.white,
    borderRadius: 16,
    padding: 20,
    gap: 12,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Campus.black,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Campus.gray,
  },
  studentList: {
    maxHeight: 260,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 10,
    padding: 10,
    backgroundColor: Campus.white,
  },
  studentName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Campus.black,
  },
  chevron: {
    fontSize: 22,
    color: Campus.gray,
  },
});

import { StyleSheet, Text, View } from 'react-native';

import { Campus } from '@/constants/campus';

import type { MessageItem } from '../types';

type Props = {
  message: MessageItem;
  isMine: boolean;
};

export function MessageBubble({ message, isMine }: Props) {
  const timeLabel = new Date(message.sent_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowTheirs]}>
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
        <Text style={[styles.content, isMine ? styles.textMine : styles.textTheirs]}>
          {message.content}
        </Text>
        <Text style={[styles.meta, isMine ? styles.metaMine : styles.metaTheirs]}>
          {timeLabel}
          {isMine ? (message.is_read ? ' · Read' : ' · Sent') : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  rowMine: {
    justifyContent: 'flex-end',
  },
  rowTheirs: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
  },
  bubbleMine: {
    backgroundColor: Campus.red,
    borderBottomRightRadius: 4,
  },
  bubbleTheirs: {
    backgroundColor: Campus.lightGray,
    borderWidth: 1,
    borderColor: Campus.border,
    borderBottomLeftRadius: 4,
  },
  content: {
    fontSize: 15,
    lineHeight: 20,
  },
  textMine: {
    color: Campus.white,
  },
  textTheirs: {
    color: Campus.black,
  },
  meta: {
    fontSize: 11,
  },
  metaMine: {
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'right',
  },
  metaTheirs: {
    color: Campus.gray,
  },
});

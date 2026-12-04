import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { ApiError } from './api';

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : 'Could not reach CampusCart. Try again.';
}

export function Button({
  label, onPress, secondary = false, disabled = false,
}: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        (pressed || disabled) && styles.dimmed,
      ]}>
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, multiline, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        placeholderTextColor="#626b75"
        multiline={multiline}
        style={[styles.field, multiline && styles.multiline]}
      />
    </View>
  );
}

export function Choices<T extends string>({
  items, value, onChange, disabled = false,
}: {
  items: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <Pressable
          key={item.value}
          accessibilityRole="button"
          accessibilityState={{ selected: item.value === value, disabled }}
          disabled={disabled}
          onPress={() => onChange(item.value)}
          style={[styles.choice, item.value === value && styles.choiceSelected]}>
          <Text style={[styles.label, item.value === value && styles.choiceTextSelected]}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Card({ title, meta, children }: {
  title: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.fieldGroup}>
        <Text accessibilityRole="header" style={styles.cardTitle}>{title}</Text>
        {!!meta && <Text style={styles.meta}>{meta}</Text>}
      </View>
      {children}
    </View>
  );
}

export function Notice({ text, error = false }: { text: string; error?: boolean }) {
  return (
    <Text accessibilityRole={error ? 'alert' : undefined} accessibilityLiveRegion="polite"
      style={error ? styles.error : styles.meta}>
      {text}
    </Text>
  );
}

export function Loading() {
  return <ActivityIndicator accessibilityLabel="Loading" color="#8b1e34" />;
}

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f7f5f2' },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 20, paddingBottom: 100, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 },
  heading: { fontSize: 29, lineHeight: 35, fontWeight: '800', color: '#22232a' },
  sectionTitle: { fontSize: 21, fontWeight: '700', color: '#22232a' },
  body: { color: '#22232a', lineHeight: 21, fontSize: 15 },
  meta: { color: '#535965', lineHeight: 20, fontSize: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  stack: { gap: 12 },
  fieldGroup: { gap: 5 },
  card: { backgroundColor: '#fff', borderColor: '#e1dfdb', borderWidth: 1, borderRadius: 14, padding: 16, gap: 12 },
  cardTitle: { fontWeight: '700', fontSize: 18, color: '#22232a' },
  label: { color: '#22232a', fontWeight: '600', fontSize: 14 },
  error: { color: '#971a2e', fontSize: 14, lineHeight: 20 },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 9, borderRadius: 9, backgroundColor: '#8b1e34', alignSelf: 'flex-start' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  secondary: { backgroundColor: '#eeeae6' },
  secondaryText: { color: '#22232a' },
  dimmed: { opacity: 0.55 },
  choice: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 9, backgroundColor: '#eeeae6' },
  choiceSelected: { backgroundColor: '#8b1e34' },
  choiceTextSelected: { color: '#fff' },
  field: { color: '#22232a', backgroundColor: '#fff', minHeight: 44, paddingHorizontal: 12, paddingVertical: 9, borderWidth: 1, borderColor: '#a8a8ac', borderRadius: 9, fontSize: 16 },
  multiline: { minHeight: 84, textAlignVertical: 'top' },
});

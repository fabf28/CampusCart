import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Campus } from '@/constants/campus';

type Props = {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  allowClear?: boolean;
};

export function OptionPicker({
  label,
  options,
  value,
  onChange,
  allowClear = false,
}: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}>
        {options.map((option) => {
          const selected = value === option;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              onPress={() => onChange(selected && allowClear ? '' : option)}
              style={[styles.chip, selected && styles.chipSelected]}>
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Campus.black,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: Campus.white,
  },
  chipSelected: {
    backgroundColor: Campus.red,
    borderColor: Campus.red,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Campus.black,
  },
  chipTextSelected: {
    color: Campus.white,
  },
});

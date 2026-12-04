// multi line box w a character counter (the "character limit" from our sketches)

import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Campus } from '@/constants/campus';


type Props = {
  label: string;
  value: string;
  onChangeText: ( v: string ) => void;
  placeholder?: string;
  maxLength?: number;
  error?: string | null;
};



export function TextArea( { label, value, onChangeText, placeholder, maxLength = 500, error }: Props ) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        multiline
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9A9A9A"
        maxLength={maxLength}
        style={[ styles.input, error ? styles.inputError : null ]}
      />

      <View style={styles.bottom}>
        <Text style={styles.error}>{error ?? ''}</Text>
        <Text style={styles.count}>{value.length}/{maxLength}</Text>
      </View>
    </View>
  );
}



const styles = StyleSheet.create( {
  wrap: { width: '100%', gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: Campus.black },

  input: {
    minHeight: 110,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Campus.border,
    backgroundColor: Campus.lightGray,
    color: Campus.black,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  inputError: { borderColor: Campus.error },

  bottom: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  error: { flex: 1, fontSize: 13, color: Campus.error },
  count: { fontSize: 12, color: Campus.gray },
} );

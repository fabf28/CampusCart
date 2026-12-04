// label + input + red error underneath

import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Campus } from '@/constants/campus';


type Props = TextInputProps & { label: string; error?: string | null };



export function TextField( { label, error, style, ...rest }: Props ) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        placeholderTextColor="#9A9A9A"
        style={[ styles.input, error ? styles.inputError : null, style ]}
        {...rest}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}



const styles = StyleSheet.create( {
  wrap: { width: '100%', gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: Campus.black },

  input: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Campus.border,
    backgroundColor: Campus.lightGray,
    color: Campus.black,
    fontSize: 16,
  },
  inputError: { borderColor: Campus.error },

  error: { fontSize: 13, color: Campus.error },
} );

// red button (primary) or red outline button (secondary)

import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { Campus } from '@/constants/campus';


type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
};



export function Button( { title, onPress, loading = false, variant = 'primary' }: Props ) {
  const primary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={loading}
      onPress={onPress}
      style={( { pressed } ) => [
        styles.button,
        primary ? styles.primary : styles.secondary,
        pressed && ( primary ? styles.primaryPressed : styles.secondaryPressed ),
        loading && styles.dim,
      ]}>

      {loading ? (
        <ActivityIndicator color={primary ? Campus.white : Campus.red} />
      ) : (
        <Text style={[ styles.text, { color: primary ? Campus.white : Campus.red } ]}>{title}</Text>
      )}
    </Pressable>
  );
}



const styles = StyleSheet.create( {
  button: {
    width: '100%',
    minHeight: 48,    //big enough to tap on a phone
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primary: { backgroundColor: Campus.red },
  primaryPressed: { backgroundColor: Campus.redDark },

  secondary: { backgroundColor: Campus.white, borderWidth: 1.5, borderColor: Campus.red },
  secondaryPressed: { backgroundColor: '#FDECEE' },

  dim: { opacity: 0.7 },
  text: { fontSize: 16, fontWeight: '600' },
} );

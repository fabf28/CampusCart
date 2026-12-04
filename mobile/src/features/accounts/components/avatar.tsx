// circle with someones initials (no profile pic uploads yet)

import { StyleSheet, Text, View } from 'react-native';

import { Campus } from '@/constants/campus';



export function Avatar( { fname, lname, size = 44 }: { fname: string; lname: string; size?: number } ) {
  const initials = `${fname?.[0] ?? ''}${lname?.[0] ?? ''}`.toUpperCase();

  return (
    <View style={[ styles.circle, { width: size, height: size, borderRadius: size / 2 } ]}>
      <Text style={[ styles.text, { fontSize: size * 0.38 } ]}>{initials}</Text>
    </View>
  );
}


const styles = StyleSheet.create( {
  circle: { backgroundColor: '#FDECEE', alignItems: 'center', justifyContent: 'center' },
  text: { color: Campus.red, fontWeight: '700' },
} );

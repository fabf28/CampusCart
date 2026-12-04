// white scrollable page,one column,max width so it looks right on laptops too

import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Campus } from '@/constants/campus';



export function Page( { children }: { children: ReactNode } ) {
  return (
    <SafeAreaView style={styles.fill} edges={[ 'top' ]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.column}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create( {
  fill: { flex: 1, backgroundColor: Campus.white },
  scroll: { flexGrow: 1, padding: 20, paddingBottom: 120 },    // room for the navbar
  column: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: 14 },
} );

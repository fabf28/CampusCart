// back arrow + title at the top of a screen

import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Campus } from '@/constants/campus';



export function ScreenHeader( { title, back = true }: { title: string; back?: boolean } ) {

  function goBack() {
    if ( router.canGoBack() ) router.back();
    else router.replace( '/profile' );    //opened directly, no history to go back to
  }

  return (
    <View style={styles.row}>
      {back ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} hitSlop={10} style={styles.back}>
          <Text style={styles.arrow}>←</Text>
        </Pressable>
      ) : null}
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
    </View>
  );
}


const styles = StyleSheet.create( {
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  back: { paddingRight: 4 },
  arrow: { fontSize: 24, color: Campus.black },
  title: { fontSize: 22, fontWeight: '700', color: Campus.black, flexShrink: 1 },
} );

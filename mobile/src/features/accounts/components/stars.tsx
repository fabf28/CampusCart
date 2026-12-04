// 5 stars,read only or tappable (when onChange is passed)

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Campus } from '@/constants/campus';


type Props = { rating: number; size?: number; onChange?: ( value: number ) => void };



export function Stars( { rating, size = 16, onChange }: Props ) {
  const rounded = Math.round( rating );

  return (
    <View style={styles.row} accessibilityLabel={`${rounded} out of 5 stars`}>
      {[ 1, 2, 3, 4, 5 ].map( ( n ) => {
        const star = (
          <Text key={n} style={[ styles.star, { fontSize: size, color: n <= rounded ? Campus.red : Campus.border } ]}>★</Text>
        );

        if ( !onChange ) return star;

        return (
          <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${n} stars`} onPress={() => onChange(n)} hitSlop={6}>
            {star}
          </Pressable>
        );
      } )}
    </View>
  );
}


const styles = StyleSheet.create( {
  row: { flexDirection: 'row', gap: 2 },
  star: { lineHeight: undefined },
} );

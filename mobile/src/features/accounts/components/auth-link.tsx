// "new here? create an account" style line with a red link

import { Link, type Href } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Campus } from '@/constants/campus';



export function AuthLink( { prompt, label, href }: { prompt?: string; label: string; href: Href } ) {
  return (
    <Text style={styles.line}>
      {prompt ? `${prompt} ` : ''}
      <Link href={href} style={styles.link}>{label}</Link>
    </Text>
  );
}


const styles = StyleSheet.create( {
  line: { textAlign: 'center', fontSize: 15, color: Campus.gray },
  link: { color: Campus.red, fontWeight: '600' },
} );

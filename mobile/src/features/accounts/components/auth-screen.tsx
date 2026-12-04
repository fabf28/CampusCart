// shared layout for login/signup/check email:centered,one column,phone friendly

import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Campus } from '@/constants/campus';


type Props = { title: string; subtitle?: string; icon?: ReactNode; children: ReactNode };



export function AuthScreen( { title, subtitle, icon, children }: Props ) {
  return (
    <SafeAreaView style={styles.fill}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          <View style={styles.card}>
            {icon}
            <Text style={styles.brand}>CAMPUS CART</Text>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

            <View style={styles.body}>{children}</View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}



const styles = StyleSheet.create( {
  fill: { flex: 1, backgroundColor: Campus.white },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },

  card: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: 8 },
  brand: { fontSize: 13, fontWeight: '700', letterSpacing: 1, color: Campus.red },
  title: { fontSize: 30, fontWeight: '700', color: Campus.black },
  subtitle: { fontSize: 15, lineHeight: 22, color: Campus.gray },

  body: { marginTop: 16, gap: 16 },
} );

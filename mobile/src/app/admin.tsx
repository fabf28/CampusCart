import { useCallback, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AdminRequest, adminRequest, ApiError, Session } from '@/features/moderation/api';
import { ListingsPanel, ReportsPanel, StudentsPanel } from '@/features/moderation/panels';
import { Button, Card, Choices, Field, Notice, styles } from '@/features/moderation/ui';
import { useWrite } from '@/features/moderation/use-request';

const sections = [
  { value: 'reports', label: 'Reports' },
  { value: 'students', label: 'Students' },
  { value: 'listings', label: 'Listings' },
] as const;

type Section = (typeof sections)[number]['value'];

export default function AdminScreen() {
  const [session, setSession] = useState<Session>();
  const [section, setSection] = useState<Section>('reports');
  const [notice, setNotice] = useState('');

  const request: AdminRequest = useCallback(async <T,>(
    path: string, options?: Parameters<AdminRequest>[1],
  ) => {
    try {
      return await adminRequest<T>(path, { ...options, token: session?.token });
    } catch (error) {
      if (error instanceof ApiError && [401, 403].includes(error.status) && !options?.signal?.aborted) {
        setSession(undefined);
        setNotice(error.message);
      }
      throw error;
    }
  }, [session]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.page}>
      <ScrollView keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, Platform.OS === 'web' && { paddingTop: 90 }]}>
        <View style={styles.header}>
          <View style={styles.fieldGroup}>
            <Text accessibilityRole="header" style={styles.heading}>CampusCart Admin</Text>
            {session && <Text style={styles.meta}>Signed in as {session.name}</Text>}
          </View>
          {session && <Button label="Sign out" secondary onPress={() => {
            setSession(undefined);
            setNotice('');
          }} />}
        </View>
        {!!notice && <Notice text={notice} />}
        {session ? (
          <>
            <Choices items={sections} value={section} onChange={(value) => {
              setSection(value);
              setNotice('');
            }} />
            {section === 'reports' && <ReportsPanel request={request} announce={setNotice} />}
            {section === 'students' && <StudentsPanel request={request} announce={setNotice} />}
            {section === 'listings' && <ListingsPanel request={request} announce={setNotice} />}
          </>
        ) : (
          <AdminLogin onSignIn={(signedIn) => {
            setNotice('');
            setSection('reports');
            setSession(signedIn);
          }} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function AdminLogin({ onSignIn }: { onSignIn: (session: Session) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { error, pending, submit } = useWrite();
  const disabled = pending || !email.trim() || !password;

  function signIn() {
    if (disabled) return;
    void submit(async () => {
      const signedIn = await adminRequest<Session>('login/', {
        body: { email: email.trim(), password },
      });
      onSignIn(signedIn);
    });
  }

  return (
    <Card title="Administrator sign-in">
      <Field label="Administrator email" value={email} onChangeText={setEmail}
        autoCapitalize="none" autoComplete="email" keyboardType="email-address"
        maxLength={254} editable={!pending} />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry
        autoComplete="current-password" maxLength={256} editable={!pending} onSubmitEditing={signIn} />
      {!!error && <Notice error text={error} />}
      <Button label={pending ? 'Signing in…' : 'Sign in'} disabled={disabled} onPress={signIn} />
    </Card>
  );
}

// screen 8: file a report (profile,listing or the app)
// teammates: link here w router.push({ pathname:'/report', params:{ type:'post', listingId:'3' } })

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { TextArea } from '@/components/text-area';
import { Campus } from '@/constants/campus';
import { fileReport, type ReportType } from '@/features/accounts/api';
import { Page } from '@/features/accounts/components/page';
import { ScreenHeader } from '@/features/accounts/components/screen-header';
import { ApiError } from '@/lib/api';


const LABELS: Record<ReportType, string> = { profile:'Profile', post:'Listing', app:'App' };



export default function ReportScreen() {
  const params = useLocalSearchParams<{ type?: string; subjectId?: string; listingId?: string }>();

  // only show the types that make sense from where u came from
  const options: ReportType[] = [];
  if ( params.subjectId ) options.push( 'profile' );
  if ( params.listingId ) options.push( 'post' );
  options.push( 'app' );

  const start = ( options.includes( params.type as ReportType ) ? params.type : options[0] ) as ReportType;

  const [ type, setType ] = useState<ReportType>( start );
  const [ reason, setReason ] = useState( '' );
  const [ error, setError ] = useState<string | null>( null );
  const [ done, setDone ] = useState<string | null>( null );
  const [ saving, setSaving ] = useState( false );


  async function onSubmit() {
    setError( null );

    if ( !reason.trim() ) {
      setError( 'Tell us what went wrong so we can look into it' );
      return;
    }

    setSaving( true );
    try {
      const res = await fileReport( {
        report_type: type,
        reason: reason.trim(),
        subject_id: type === 'profile' ? Number( params.subjectId ) : undefined,
        listing_id: type === 'post' ? Number( params.listingId ) : undefined,
      } );
      setDone( res.message );
    } catch ( err ) {
      setError( err instanceof ApiError ? err.message : 'Couldn\'t send, try again' );
    } finally {
      setSaving( false );
    }
  }


  if ( done ) {
    return (
      <Page>
        <ScreenHeader title="Report sent" />
        <Text style={styles.big}>{done}</Text>
        <Button title="Back" onPress={() => router.back()} />
      </Page>
    );
  }

  return (
    <Page>
      <ScreenHeader title="Report" />

      <Text style={styles.label}>What are you reporting?</Text>
      <View style={styles.pills}>
        {options.map( ( o ) => (
          <Pressable
            key={o}
            accessibilityRole="button"
            accessibilityState={{ selected: type === o }}
            onPress={() => setType(o)}
            style={[ styles.pill, type === o && styles.pillOn ]}>
            <Text style={[ styles.pillText, type === o && styles.pillTextOn ]}>{LABELS[o]}</Text>
          </Pressable>
        ) )}
      </View>

      <TextArea label="What went wrong?" value={reason} onChangeText={( v ) => { setReason(v); setError(null); }} placeholder="Tell us what happened" maxLength={500} error={error} />

      <Button title="Submit report" onPress={onSubmit} loading={saving} />
    </Page>
  );
}



const styles = StyleSheet.create( {
  label: { fontSize: 14, fontWeight: '600', color: Campus.black },

  pills: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  pill: { borderWidth: 1.5, borderColor: Campus.black, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 8 },
  pillOn: { backgroundColor: Campus.red, borderColor: Campus.red },
  pillText: { fontSize: 15, fontWeight: '600', color: Campus.black },
  pillTextOn: { color: Campus.white },

  big: { fontSize: 18, color: Campus.black, lineHeight: 26 },
} );

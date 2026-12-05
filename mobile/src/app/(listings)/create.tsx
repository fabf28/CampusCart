import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Campus } from '@/constants/campus';
import { createListing } from '@/features/listings/api';
import { ListingForm } from '@/features/listings/components/ListingForm';

export default function CreateListingScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.navRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>
          <Text style={styles.navTitle}>Post a listing</Text>
          <View style={styles.navSpacer} />
        </View>

        <ListingForm
          submitLabel="Publish listing"
          onSubmit={async (input) => {
            const created = await createListing(input);
            router.replace({
              pathname: '/(listings)/[id]',
              params: { id: String(created.listing_id) },
            });
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Campus.white,
  },
  container: {
    padding: 16,
    gap: 16,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 40,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    paddingVertical: 6,
    paddingRight: 12,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: Campus.red,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Campus.black,
  },
  navSpacer: {
    width: 56,
  },
});

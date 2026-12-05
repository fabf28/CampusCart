import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Campus } from '@/constants/campus';
import { PICKUP_LOCATIONS } from '@/constants/listings';
import { updateListing } from '@/features/listings/api';
import { ListingForm } from '@/features/listings/components/ListingForm';
import { useListingDetail } from '@/features/listings/hooks/useListings';

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listing, loading, error } = useListingDetail(id);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.navRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>
          <Text style={styles.navTitle}>Edit listing</Text>
          <View style={styles.navSpacer} />
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={Campus.red} size="large" />
          </View>
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : listing ? (
          <ListingForm
            initial={{
              title: listing.title,
              price: String(listing.price),
              description: listing.description,
              condition: listing.condition,
              category: listing.category,
              preferred_location: listing.preferred_location ?? PICKUP_LOCATIONS[0],
              images: listing.images,
            }}
            submitLabel="Save changes"
            onSubmit={async (input) => {
              await updateListing(listing.listing_id, input);
              router.replace({
                pathname: '/(listings)/[id]',
                params: { id: String(listing.listing_id) },
              });
            }}
          />
        ) : null}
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
  center: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  error: {
    color: Campus.red,
    fontSize: 15,
    fontWeight: '600',
  },
});

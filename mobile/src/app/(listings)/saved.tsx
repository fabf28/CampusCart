import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Campus } from '@/constants/campus';
import { unsaveListing } from '@/features/listings/api';
import { ListingCard } from '@/features/listings/components/ListingCard';
import { useSavedListings } from '@/features/listings/hooks/useListings';

export default function SavedListingsScreen() {
  const { listings, loading, error, reload } = useSavedListings();

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  async function handleRemove(listingId: number) {
    await unsaveListing(listingId);
    await reload();
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.navRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>
          <Text style={styles.navTitle}>Saved Listings</Text>
          <View style={styles.navSpacer} />
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Button title="Retry" variant="secondary" onPress={() => void reload()} />
          </View>
        ) : null}

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={Campus.red} size="large" />
          </View>
        ) : listings.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No saved listings yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap "Save listing" on any item while browsing to bookmark it here.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {listings.map((item) => (
              <View key={item.listing_id} style={styles.savedItem}>
                <ListingCard
                  listing={item}
                  showStatus
                  onPress={() =>
                    router.push({
                      pathname: '/(listings)/[id]',
                      params: { id: String(item.listing_id) },
                    })
                  }
                />
                <Pressable
                  onPress={() => void handleRemove(item.listing_id)}
                  style={styles.removeBtn}>
                  <Text style={styles.removeText}>Remove from saved</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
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
    gap: 14,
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
  errorBox: {
    gap: 10,
    padding: 14,
    backgroundColor: '#FDECEE',
    borderRadius: 12,
  },
  errorText: {
    color: Campus.red,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyBox: {
    paddingVertical: 36,
    gap: 6,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Campus.black,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Campus.gray,
    textAlign: 'center',
  },
  list: {
    gap: 14,
  },
  savedItem: {
    gap: 6,
  },
  removeBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  removeText: {
    fontSize: 13,
    fontWeight: '600',
    color: Campus.red,
  },
});

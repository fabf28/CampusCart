import { router } from 'expo-router';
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
import { ListingCard } from '@/features/listings/components/ListingCard';
import { useMyListings } from '@/features/listings/hooks/useListings';

export default function MyListingsScreen() {
  const { listings, loading, error, reload } = useMyListings();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.navRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>
          <Text style={styles.navTitle}>My Listings</Text>
          <Pressable onPress={() => router.push('/(listings)/create')}>
            <Text style={styles.postLink}>+ Post</Text>
          </Pressable>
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
            <Text style={styles.emptyTitle}>You haven't posted any listings yet</Text>
            <Button
              title="Post your first item"
              onPress={() => router.push('/(listings)/create')}
            />
          </View>
        ) : (
          <View style={styles.list}>
            {listings.map((item) => (
              <ListingCard
                key={item.listing_id}
                listing={item}
                showStatus
                onPress={() =>
                  router.push({
                    pathname: '/(listings)/[id]',
                    params: { id: String(item.listing_id) },
                  })
                }
              />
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
  postLink: {
    fontSize: 15,
    fontWeight: '700',
    color: Campus.red,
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
    gap: 12,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Campus.gray,
  },
  list: {
    gap: 12,
  },
});

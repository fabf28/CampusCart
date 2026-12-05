import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TextField } from '@/components/text-field';
import { Campus } from '@/constants/campus';
import {
  LISTING_CATEGORIES,
  LISTING_CONDITIONS,
  MAX_PRICE_OPTIONS,
} from '@/constants/listings';
import { useAuth } from '@/features/accounts/auth-context';
import { saveListing, unsaveListing } from '@/features/listings/api';
import { ListingCard } from '@/features/listings/components/ListingCard';
import { OptionPicker } from '@/features/listings/components/OptionPicker';
import { useListings } from '@/features/listings/hooks/useListings';

export default function BrowseListingsScreen() {
  const { user } = useAuth();
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);

  const { listings, setListings, loading, error, reload } = useListings({
    q: searchText,
    category: category || undefined,
    condition: condition || undefined,
    max_price: maxPrice,
  });

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  async function handleToggleSave(listingId: number, currentlySaved: boolean) {
    setListings((prev) =>
      prev.map((item) =>
        item.listing_id === listingId ? { ...item, is_saved: !currentlySaved } : item,
      ),
    );
    try {
      if (currentlySaved) {
        await unsaveListing(listingId);
      } else {
        await saveListing(listingId);
      }
    } catch {
      setListings((prev) =>
        prev.map((item) =>
          item.listing_id === listingId ? { ...item, is_saved: currentlySaved } : item,
        ),
      );
    }
  }

  function clearFilters() {
    setSearchText('');
    setCategory('');
    setCondition('');
    setMaxPrice(undefined);
  }

  const hasFilters = Boolean(searchText || category || condition || maxPrice !== undefined);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {Platform.OS === 'web' ? <View style={styles.webNavSpacer} /> : null}

        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>CampusCart</Text>
            <Text style={styles.subtitle}>UCalgary Student Marketplace</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(listings)/create')}
            style={styles.postBtn}>
            <Text style={styles.postBtnText}>+ Post</Text>
          </Pressable>
        </View>

        <View style={styles.quickLinks}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(listings)/my-listings')}
            style={styles.quickPill}>
            <Text style={styles.quickPillText}>My Listings</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(listings)/saved')}
            style={styles.quickPill}>
            <Text style={styles.quickPillText}>Saved</Text>
          </Pressable>
          {hasFilters ? (
            <Pressable
              accessibilityRole="button"
              onPress={clearFilters}
              style={styles.clearPill}>
              <Text style={styles.clearPillText}>Reset filters</Text>
            </Pressable>
          ) : null}
        </View>

        <TextField
          label="Search"
          placeholder="Search textbooks, calculators, furniture..."
          value={searchText}
          onChangeText={setSearchText}
        />

        <OptionPicker
          label="Category"
          options={LISTING_CATEGORIES}
          value={category}
          onChange={setCategory}
          allowClear
        />

        <OptionPicker
          label="Condition"
          options={LISTING_CONDITIONS}
          value={condition}
          onChange={setCondition}
          allowClear
        />

        <View style={styles.priceWrap}>
          <Text style={styles.filterLabel}>Max price</Text>
          <View style={styles.priceRow}>
            {MAX_PRICE_OPTIONS.map((opt) => {
              const selected = maxPrice === opt.value;
              return (
                <Pressable
                  key={opt.label}
                  accessibilityRole="button"
                  onPress={() => setMaxPrice(opt.value)}
                  style={[styles.priceChip, selected && styles.priceChipSelected]}>
                  <Text style={[styles.priceChipText, selected && styles.priceChipTextSelected]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void reload()}>
              <Text style={styles.retryText}>Tap to retry</Text>
            </Pressable>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={Campus.red} size="large" />
          </View>
        ) : listings.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No listings found</Text>
            <Text style={styles.emptySubtitle}>
              Try clearing your filters or post a new item for sale.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {listings.map((item) => (
              <ListingCard
                key={item.listing_id}
                listing={item}
                onToggleSave={
                  user && item.seller_id !== user.user_id
                    ? () => void handleToggleSave(item.listing_id, Boolean(item.is_saved))
                    : undefined
                }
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
  webNavSpacer: {
    height: 52,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brand: {
    fontSize: 26,
    fontWeight: '800',
    color: Campus.black,
  },
  subtitle: {
    fontSize: 13,
    color: Campus.gray,
  },
  postBtn: {
    backgroundColor: Campus.red,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  postBtnText: {
    color: Campus.white,
    fontSize: 14,
    fontWeight: '700',
  },
  quickLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickPill: {
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: Campus.lightGray,
  },
  quickPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Campus.black,
  },
  clearPill: {
    borderWidth: 1,
    borderColor: Campus.red,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#FDECEE',
  },
  clearPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Campus.red,
  },
  priceWrap: {
    gap: 6,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Campus.black,
  },
  priceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  priceChip: {
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: Campus.white,
  },
  priceChipSelected: {
    backgroundColor: Campus.black,
    borderColor: Campus.black,
  },
  priceChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Campus.black,
  },
  priceChipTextSelected: {
    color: Campus.white,
  },
  center: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  errorBox: {
    backgroundColor: '#FDECEE',
    padding: 14,
    borderRadius: 12,
    gap: 6,
  },
  errorText: {
    color: Campus.red,
    fontSize: 14,
    fontWeight: '600',
  },
  retryText: {
    color: Campus.black,
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  emptyBox: {
    paddingVertical: 36,
    alignItems: 'center',
    gap: 6,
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
    gap: 12,
  },
});

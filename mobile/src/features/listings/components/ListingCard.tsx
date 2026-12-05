import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Campus } from '@/constants/campus';
import { resolveMediaUrl } from '@/lib/api';

import type { ListingSummary } from '../types';

type Props = {
  listing: ListingSummary;
  onPress: () => void;
  showStatus?: boolean;
  onToggleSave?: () => void;
};

export function ListingCard({ listing, onPress, showStatus = false, onToggleSave }: Props) {
  const imageUri = resolveMediaUrl(listing.thumbnail);
  const sellerName =
    listing.seller_fname && listing.seller_lname
      ? `${listing.seller_fname} ${listing.seller_lname}`
      : null;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.mainArea, pressed && styles.pressed]}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.thumb} contentFit="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>{listing.category}</Text>
          </View>
        )}

        <View style={styles.body}>
          <View style={styles.topRow}>
            <Text style={styles.title} numberOfLines={1}>
              {listing.title}
            </Text>
            {showStatus ? (
              <View
                style={[
                  styles.statusBadge,
                  listing.status === 'active' && styles.badgeActive,
                  listing.status === 'sold' && styles.badgeSold,
                ]}>
                <Text
                  style={[
                    styles.statusText,
                    listing.status === 'active' && styles.statusActiveText,
                  ]}>
                  {listing.status}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.price}>${Number(listing.price).toFixed(2)}</Text>

          <Text style={styles.meta} numberOfLines={1}>
            {listing.condition}
            {listing.preferred_location ? ` · ${listing.preferred_location}` : ''}
          </Text>

          {sellerName ? (
            <Text style={styles.seller} numberOfLines={1}>
              Seller: {sellerName}
            </Text>
          ) : null}

          {listing.status === 'sold' && listing.buyer_fname ? (
            <Text style={styles.soldNote} numberOfLines={1}>
              Sold to {listing.buyer_fname} {listing.buyer_lname} for $
              {Number(listing.final_price ?? listing.price).toFixed(2)}
            </Text>
          ) : null}
        </View>
      </Pressable>

      {onToggleSave ? (
        <View style={styles.saveCol}>
          <Pressable
            accessibilityRole="button"
            onPress={onToggleSave}
            style={[styles.saveChip, listing.is_saved && styles.saveChipActive]}>
            <Text style={[styles.saveChipText, listing.is_saved && styles.saveChipActiveText]}>
              {listing.is_saved ? 'Saved ♥' : 'Save'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Campus.white,
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 14,
    overflow: 'hidden',
  },
  mainArea: {
    flex: 1,
    flexDirection: 'row',
  },
  saveCol: {
    paddingRight: 12,
  },
  pressed: {
    backgroundColor: Campus.lightGray,
  },
  thumb: {
    width: 104,
    height: 104,
    backgroundColor: Campus.lightGray,
  },
  placeholder: {
    width: 104,
    height: 104,
    backgroundColor: Campus.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  placeholderText: {
    fontSize: 12,
    fontWeight: '600',
    color: Campus.gray,
    textAlign: 'center',
  },
  body: {
    flex: 1,
    padding: 12,
    gap: 4,
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: Campus.black,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: Campus.red,
  },
  saveChip: {
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: Campus.white,
  },
  saveChipActive: {
    borderColor: Campus.red,
    backgroundColor: '#FDECEE',
  },
  saveChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Campus.black,
  },
  saveChipActiveText: {
    color: Campus.red,
  },
  meta: {
    fontSize: 13,
    color: Campus.gray,
  },
  seller: {
    fontSize: 12,
    color: Campus.gray,
  },
  soldNote: {
    fontSize: 12,
    fontWeight: '600',
    color: '#166534',
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Campus.border,
    backgroundColor: Campus.lightGray,
  },
  badgeActive: {
    borderColor: '#166534',
    backgroundColor: '#DCFCE7',
  },
  badgeSold: {
    borderColor: Campus.red,
    backgroundColor: '#FDECEE',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: Campus.black,
    textTransform: 'capitalize',
  },
  statusActiveText: {
    color: '#166534',
  },
});

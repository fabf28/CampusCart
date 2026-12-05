import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { Campus } from '@/constants/campus';
import { useAuth } from '@/features/accounts/auth-context';
import {
  fetchListingBuyers,
  markListingSold,
  saveListing,
  unsaveListing,
  withdrawListing,
} from '@/features/listings/api';
import { useListingDetail } from '@/features/listings/hooks/useListings';
import type { ListingBuyer } from '@/features/listings/types';
import { startConversation } from '@/features/messaging/api';
import { resolveMediaUrl } from '@/lib/api';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { listing, setListing, loading, error, reload } = useListingDetail(id);

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [soldModalOpen, setSoldModalOpen] = useState(false);
  const [buyers, setBuyers] = useState<ListingBuyer[]>([]);
  const [selectedBuyerId, setSelectedBuyerId] = useState<number | null>(null);
  const [finalPrice, setFinalPrice] = useState('');
  const [loadingBuyers, setLoadingBuyers] = useState(false);

  const isOwner = Boolean(user && listing && listing.seller_id === user.user_id);
  const isActive = listing?.status === 'active';

  async function handleToggleSave() {
    if (!listing) return;
    setActionError(null);
    setBusy(true);
    try {
      if (listing.is_saved) {
        await unsaveListing(listing.listing_id);
        setListing({ ...listing, is_saved: false });
      } else {
        await saveListing(listing.listing_id);
        setListing({ ...listing, is_saved: true });
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update saved state');
    } finally {
      setBusy(false);
    }
  }

  async function openSoldModal() {
    if (!listing) return;
    setActionError(null);
    setFinalPrice(String(listing.price));
    setSelectedBuyerId(null);
    setSoldModalOpen(true);
    setLoadingBuyers(true);
    try {
      const list = await fetchListingBuyers(listing.listing_id);
      setBuyers(list);
      if (list.length > 0) setSelectedBuyerId(list[0].user_id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not load buyers');
    } finally {
      setLoadingBuyers(false);
    }
  }

  async function confirmMarkSold() {
    if (!listing || !selectedBuyerId) {
      setActionError('Please select a buyer.');
      return;
    }
    const parsed = Number(finalPrice);
    if (!finalPrice.trim() || Number.isNaN(parsed) || parsed < 0) {
      setActionError('Please enter a valid final price.');
      return;
    }

    setBusy(true);
    setActionError(null);
    try {
      const updated = await markListingSold(listing.listing_id, selectedBuyerId, parsed);
      setListing(updated);
      setSoldModalOpen(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to mark as sold');
    } finally {
      setBusy(false);
    }
  }

  async function handleWithdraw() {
    if (!listing) return;

    const runWithdraw = async () => {
      setBusy(true);
      setActionError(null);
      try {
        await withdrawListing(listing.listing_id);
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/');
        }
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to delete listing');
      } finally {
        setBusy(false);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Remove this listing from public search?')) {
        await runWithdraw();
      }
      return;
    }

    Alert.alert('Delete listing', 'Remove this listing from public search?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void runWithdraw() },
    ]);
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
          <Text style={styles.navTitle}>Listing Detail</Text>
          <View style={styles.navSpacer} />
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={Campus.red} size="large" />
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Button title="Retry" variant="secondary" onPress={() => void reload()} />
          </View>
        ) : listing ? (
          <>
            {listing.images.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.gallery}>
                {listing.images.map((imgPath) => {
                  const uri = resolveMediaUrl(imgPath);
                  return uri ? (
                    <Image
                      key={imgPath}
                      source={{ uri }}
                      style={styles.heroImage}
                      contentFit="cover"
                    />
                  ) : null;
                })}
              </ScrollView>
            ) : (
              <View style={styles.noImage}>
                <Text style={styles.noImageText}>{listing.category}</Text>
              </View>
            )}

            <View style={styles.card}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{listing.title}</Text>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{listing.status}</Text>
                </View>
              </View>

              <Text style={styles.price}>${Number(listing.price).toFixed(2)}</Text>

              <View style={styles.badges}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{listing.category}</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{listing.condition}</Text>
                </View>
                {listing.preferred_location ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{listing.preferred_location}</Text>
                  </View>
                ) : null}
              </View>

              <Text style={styles.sectionLabel}>Description</Text>
              <Text style={styles.description}>{listing.description}</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/user/${listing.seller_id}`)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
              <View style={styles.between}>
                <View style={styles.sellerInfo}>
                  <Text style={styles.sectionLabel}>Seller</Text>
                  <Text style={styles.sellerName}>
                    {listing.seller_fname} {listing.seller_lname}
                  </Text>
                  <Text style={styles.sellerMeta}>
                    {listing.avg_rating != null
                      ? `Rating: ${listing.avg_rating.toFixed(1)} / 5.0`
                      : 'No reviews yet'}
                  </Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </View>
            </Pressable>

            {actionError ? <Text style={styles.errorText}>{actionError}</Text> : null}

            {!isOwner && isActive ? (
              <View style={styles.actions}>
                <Button
                  title={listing.is_saved ? 'Saved ✓ (Tap to remove)' : 'Save listing'}
                  variant={listing.is_saved ? 'secondary' : 'primary'}
                  onPress={() => void handleToggleSave()}
                  loading={busy}
                />
                <Button
                  title="Message seller"
                  variant="secondary"
                  loading={busy}
                  onPress={async () => {
                    setActionError(null);
                    setBusy(true);
                    try {
                      const conv = await startConversation({
                        recipient_id: listing.seller_id,
                        listing_id: listing.listing_id,
                      });
                      router.push({
                        pathname: '/(messaging)/[id]',
                        params: { id: String(conv.conversation_id) },
                      });
                    } catch (err) {
                      setActionError(
                        err instanceof Error ? err.message : 'Could not open conversation',
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/report',
                      params: { type: 'post', listingId: String(listing.listing_id) },
                    })
                  }>
                  <Text style={styles.reportLink}>Report this listing</Text>
                </Pressable>
              </View>
            ) : null}

            {isOwner && isActive ? (
              <View style={styles.actions}>
                <Button
                  title="Mark as sold"
                  onPress={() => void openSoldModal()}
                  loading={busy}
                />
                <Button
                  title="Edit listing"
                  variant="secondary"
                  onPress={() =>
                    router.push({
                      pathname: '/(listings)/edit/[id]',
                      params: { id: String(listing.listing_id) },
                    })
                  }
                />
                <Pressable
                  onPress={() => void handleWithdraw()}
                  style={styles.deleteBtn}>
                  <Text style={styles.deleteText}>Delete listing</Text>
                </Pressable>
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>

      <Modal visible={soldModalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Mark as sold</Text>
            <Text style={styles.modalSubtitle}>
              Select the student who bought this item:
            </Text>

            {loadingBuyers ? (
              <ActivityIndicator color={Campus.red} />
            ) : buyers.length === 0 ? (
              <Text style={styles.sellerMeta}>No eligible buyers found.</Text>
            ) : (
              <View style={styles.buyerList}>
                {buyers.map((buyer) => {
                  const selected = selectedBuyerId === buyer.user_id;
                  return (
                    <Pressable
                      key={buyer.user_id}
                      onPress={() => setSelectedBuyerId(buyer.user_id)}
                      style={[styles.buyerRow, selected && styles.buyerRowSelected]}>
                      <Text
                        style={[
                          styles.buyerName,
                          selected && styles.buyerNameSelected,
                        ]}>
                        {buyer.fname} {buyer.lname}
                      </Text>
                      <Text
                        style={[
                          styles.buyerTag,
                          selected && styles.buyerNameSelected,
                        ]}>
                        {buyer.messaged ? 'Messaged you' : 'Verified student'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            <TextField
              label="Final agreed price ($ CAD)"
              keyboardType="decimal-pad"
              value={finalPrice}
              onChangeText={setFinalPrice}
            />

            {actionError ? <Text style={styles.errorText}>{actionError}</Text> : null}

            <View style={styles.modalButtons}>
              <View style={styles.half}>
                <Button
                  title="Cancel"
                  variant="secondary"
                  onPress={() => setSoldModalOpen(false)}
                />
              </View>
              <View style={styles.half}>
                <Button
                  title="Confirm sale"
                  onPress={() => void confirmMarkSold()}
                  loading={busy}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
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
    padding: 16,
    backgroundColor: '#FDECEE',
    borderRadius: 12,
  },
  errorText: {
    color: Campus.red,
    fontSize: 14,
    fontWeight: '600',
  },
  gallery: {
    gap: 10,
  },
  heroImage: {
    width: 280,
    height: 220,
    borderRadius: 14,
    backgroundColor: Campus.lightGray,
  },
  noImage: {
    height: 180,
    borderRadius: 14,
    backgroundColor: Campus.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noImageText: {
    fontSize: 16,
    fontWeight: '600',
    color: Campus.gray,
  },
  card: {
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 14,
    padding: 16,
    gap: 10,
    backgroundColor: Campus.white,
  },
  pressed: {
    backgroundColor: Campus.lightGray,
  },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sellerInfo: {
    gap: 4,
  },
  chevron: {
    fontSize: 26,
    color: Campus.gray,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    color: Campus.black,
  },
  statusPill: {
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: Campus.lightGray,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: Campus.black,
    textTransform: 'capitalize',
  },
  price: {
    fontSize: 22,
    fontWeight: '800',
    color: Campus.red,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    backgroundColor: Campus.lightGray,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: Campus.black,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Campus.black,
    marginTop: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: Campus.black,
  },
  sellerName: {
    fontSize: 17,
    fontWeight: '700',
    color: Campus.black,
  },
  sellerMeta: {
    fontSize: 14,
    color: Campus.gray,
  },
  actions: {
    gap: 10,
  },
  reportLink: {
    color: Campus.red,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  deleteBtn: {
    minHeight: 46,
    borderRadius: 10,
    backgroundColor: Campus.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    color: Campus.white,
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: Campus.white,
    borderRadius: 16,
    padding: 20,
    gap: 14,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Campus.black,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Campus.gray,
  },
  buyerList: {
    gap: 8,
    maxHeight: 220,
  },
  buyerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Campus.border,
    borderRadius: 10,
    padding: 12,
    backgroundColor: Campus.white,
  },
  buyerRowSelected: {
    borderColor: Campus.red,
    backgroundColor: Campus.red,
  },
  buyerName: {
    fontSize: 15,
    fontWeight: '600',
    color: Campus.black,
  },
  buyerTag: {
    fontSize: 12,
    color: Campus.gray,
  },
  buyerNameSelected: {
    color: Campus.white,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
});

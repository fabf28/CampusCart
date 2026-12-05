import { Image } from 'expo-image';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { Campus } from '@/constants/campus';
import {
  LISTING_CATEGORIES,
  LISTING_CONDITIONS,
  PICKUP_LOCATIONS,
} from '@/constants/listings';
import { resolveMediaUrl } from '@/lib/api';

import type { ListingFormInput, PickedImage } from '../types';
import { OptionPicker } from './OptionPicker';

type Props = {
  initial?: {
    title: string;
    price: string;
    description: string;
    condition: string;
    category: string;
    preferred_location: string;
    images: string[];
  };
  submitLabel: string;
  onSubmit: (input: ListingFormInput) => Promise<void>;
};

export function ListingForm({ initial, submitLabel, onSubmit }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [price, setPrice] = useState(initial?.price ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [category, setCategory] = useState(initial?.category ?? LISTING_CATEGORIES[0]);
  const [condition, setCondition] = useState(initial?.condition ?? LISTING_CONDITIONS[2]);
  const [preferredLocation, setPreferredLocation] = useState(
    initial?.preferred_location ?? PICKUP_LOCATIONS[0],
  );
  const [existingImages, setExistingImages] = useState<string[]>(initial?.images ?? []);
  const [removedImages, setRemovedImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<PickedImage[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function pickWebImages() {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = () => {
      const files = Array.from(input.files ?? []);
      const picked: PickedImage[] = files.map((file) => ({
        uri: URL.createObjectURL(file),
        name: file.name || 'listing.jpg',
        type: file.type || 'image/jpeg',
        file,
      }));
      setNewImages((prev) => [...prev, ...picked]);
    };
    input.click();
  }

  function removeExistingImage(imgPath: string) {
    setExistingImages((prev) => prev.filter((p) => p !== imgPath));
    setRemovedImages((prev) => [...prev, imgPath]);
  }

  function removeNewImage(uri: string) {
    setNewImages((prev) => prev.filter((img) => img.uri !== uri));
  }

  async function handleSubmit() {
    setError(null);

    if (!title.trim()) {
      setError('Please enter a title.');
      return;
    }
    const parsedPrice = Number(price);
    if (!price.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid price (0 or higher).');
      return;
    }
    if (!description.trim()) {
      setError('Please enter a short description.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title,
        price,
        description,
        condition,
        category,
        preferred_location: preferredLocation,
        newImages,
        removeImages: removedImages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save listing.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.form}>
      {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

      <TextField
        label="Title"
        placeholder="e.g. CPSC 471 Textbook"
        value={title}
        onChangeText={setTitle}
      />

      <TextField
        label="Price ($ CAD)"
        placeholder="e.g. 25.00"
        keyboardType="decimal-pad"
        value={price}
        onChangeText={setPrice}
      />

      <OptionPicker
        label="Category"
        options={LISTING_CATEGORIES}
        value={category}
        onChange={setCategory}
      />

      <OptionPicker
        label="Condition"
        options={LISTING_CONDITIONS}
        value={condition}
        onChange={setCondition}
      />

      <OptionPicker
        label="Preferred campus pickup spot"
        options={PICKUP_LOCATIONS}
        value={preferredLocation}
        onChange={setPreferredLocation}
      />

      <TextField
        label="Description"
        placeholder="Describe condition, edition, or what's included..."
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
        style={styles.textarea}
      />

      <View style={styles.imagesSection}>
        <View style={styles.imagesHeader}>
          <Text style={styles.label}>Photos</Text>
          {Platform.OS === 'web' ? (
            <Pressable onPress={pickWebImages} style={styles.addPhotoBtn}>
              <Text style={styles.addPhotoText}>+ Add photos</Text>
            </Pressable>
          ) : (
            <Text style={styles.hint}>Photo upload available on web</Text>
          )}
        </View>

        {existingImages.length > 0 || newImages.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.photoRow}>
            {existingImages.map((imgPath) => {
              const uri = resolveMediaUrl(imgPath);
              return (
                <View key={imgPath} style={styles.photoWrap}>
                  {uri ? <Image source={{ uri }} style={styles.photo} contentFit="cover" /> : null}
                  <Pressable
                    onPress={() => removeExistingImage(imgPath)}
                    style={styles.removeBadge}>
                    <Text style={styles.removeBadgeText}>×</Text>
                  </Pressable>
                </View>
              );
            })}
            {newImages.map((img) => (
              <View key={img.uri} style={styles.photoWrap}>
                <Image source={{ uri: img.uri }} style={styles.photo} contentFit="cover" />
                <Pressable
                  onPress={() => removeNewImage(img.uri)}
                  style={styles.removeBadge}>
                  <Text style={styles.removeBadgeText}>×</Text>
                </Pressable>
              </View>
            ))}
          </ScrollView>
        ) : (
          <Text style={styles.hint}>No photos attached yet.</Text>
        )}
      </View>

      <Button title={submitLabel} onPress={() => void handleSubmit()} loading={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 16,
  },
  errorBanner: {
    backgroundColor: '#FDECEE',
    color: Campus.red,
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    fontWeight: '600',
  },
  textarea: {
    minHeight: 96,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  imagesSection: {
    gap: 8,
  },
  imagesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Campus.black,
  },
  addPhotoBtn: {
    borderWidth: 1,
    borderColor: Campus.red,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  addPhotoText: {
    fontSize: 13,
    fontWeight: '600',
    color: Campus.red,
  },
  hint: {
    fontSize: 13,
    color: Campus.gray,
  },
  photoRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 4,
  },
  photoWrap: {
    position: 'relative',
  },
  photo: {
    width: 88,
    height: 88,
    borderRadius: 10,
    backgroundColor: Campus.lightGray,
  },
  removeBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Campus.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBadgeText: {
    color: Campus.white,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 18,
  },
});

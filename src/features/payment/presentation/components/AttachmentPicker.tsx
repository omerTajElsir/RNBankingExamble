import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { launchImageLibrary, type ImagePickerResponse } from 'react-native-image-picker';
import { Card, IconButton } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing, borderRadius } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { truncateText } from '@/core/utils';
import { Logger } from '@/core/logger';

interface AttachmentPickerProps {
  attachmentUri: string | null;
  attachmentName: string | null;
  onAttach: (uri: string, name: string) => void;
  onRemove: () => void;
}

export const AttachmentPicker: React.FC<AttachmentPickerProps> = ({
  attachmentUri,
  attachmentName,
  onAttach,
  onRemove,
}) => {
  const handlePick = async () => {
    try {
      const result: ImagePickerResponse = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: 1,
        quality: 0.8,
      });

      if (result.didCancel || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];
      const uri = asset.uri;
      const name = asset.fileName ?? `attachment_${Date.now()}`;

      if (uri) {
        onAttach(uri, name);
        Logger.info('STORAGE', 'Attachment selected', { name });
      }
    } catch (error) {
      Logger.error('STORAGE', 'Failed to pick attachment', error);
    }
  };

  if (attachmentUri) {
    return (
      <Card style={styles.previewCard} variant="outlined">
        <View style={styles.previewContent}>
          <Image source={{ uri: attachmentUri }} style={styles.previewImage} />
          <View style={styles.previewInfo}>
            <Text style={styles.previewName} numberOfLines={1}>
              {truncateText(attachmentName ?? 'Attachment', 25)}
            </Text>
            <Text style={styles.previewLabel}>Receipt attached</Text>
          </View>
          <TouchableOpacity onPress={onRemove} style={styles.removeButton}>
            <Text style={styles.removeText}>×</Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  }

  return (
    <TouchableOpacity onPress={handlePick} style={styles.pickButton}>
      <View style={styles.pickContent}>
        <Text style={styles.pickIcon}>📎</Text>
        <Text style={styles.pickText}>Add Receipt or Image</Text>
      </View>
      <Text style={styles.pickHint}>Optional</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  pickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.borderLight,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  pickContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pickIcon: {
    fontSize: 20,
  },
  pickText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  pickHint: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  previewCard: {
    padding: spacing.sm,
  },
  previewContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  previewImage: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.borderLight,
  },
  previewInfo: {
    flex: 1,
  },
  previewName: {
    ...typography.label,
    color: colors.text,
  },
  previewLabel: {
    ...typography.caption,
    color: colors.success,
    marginTop: spacing.xs / 2,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    backgroundColor: colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    fontSize: 20,
    color: colors.error,
    fontWeight: '600',
  },
});


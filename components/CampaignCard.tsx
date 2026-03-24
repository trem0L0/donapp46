// ============================================
// DonApp — Campaign Card Component
// ============================================

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatCurrency, formatShortDate } from '../lib/formatters';
import { BorderRadius, Colors, Fonts, Spacing } from '../lib/theme';
import { Campaign } from '../types';
import Badge from './ui/Badge';
import Card from './ui/Card';

interface CampaignCardProps {
  campaign: Campaign;
  onPress?: () => void;
  onViewQR?: () => void;
  testID?: string;
}

export default function CampaignCard({
  campaign,
  onPress,
  onViewQR,
  testID,
}: CampaignCardProps) {
  return (
    <Card
      variant="elevated"
      style={styles.container}
      onPress={onPress}
      testID={testID}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>
            {campaign.title}
          </Text>
          <Badge
            text={campaign.active ? 'Active' : 'Inactive'}
            variant={campaign.active ? 'success' : 'default'}
          />
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {campaign.description}
        </Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {formatCurrency(campaign.totalCollected)}
          </Text>
          <Text style={styles.statLabel}>Collectés</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{campaign.donationCount}</Text>
          <Text style={styles.statLabel}>Dons</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {formatShortDate(campaign.startDate || campaign.createdAt)}
          </Text>
          <Text style={styles.statLabel}>Début</Text>
        </View>
      </View>

      {onViewQR && (
        <Pressable
          style={styles.qrButton}
          onPress={onViewQR}
          testID={`campaign-qr-${campaign.id}`}
        >
          <Ionicons name="qr-code-outline" size={18} color={Colors.primary} />
          <Text style={styles.qrButtonText}>Voir le QR Code</Text>
        </Pressable>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  header: {
    marginBottom: Spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: Fonts.md,
    fontWeight: Fonts.bold,
    color: Colors.text,
    flex: 1,
  },
  description: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundTertiary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: Fonts.base,
    fontWeight: Fonts.bold,
    color: Colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: Fonts.xs,
    color: Colors.textMuted,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.sm,
  },
  qrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.xs,
  },
  qrButtonText: {
    fontSize: Fonts.sm,
    color: Colors.primary,
    fontWeight: Fonts.medium,
  },
});

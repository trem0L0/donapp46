// ============================================
// DonApp — Donation Card Component
// ============================================

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, Pressable, View } from 'react-native';
import { formatCurrency, formatDate } from '../lib/formatters';
import { BorderRadius, Colors, Fonts, Spacing } from '../lib/theme';
import { Donation } from '../types';
import Badge from './ui/Badge';
import Card from './ui/Card';

interface DonationCardProps {
  donation: Donation;
  onDownloadReceipt?: (donationId: string) => void;
  testID?: string;
}

export default function DonationCard({
  donation,
  onDownloadReceipt,
  testID,
}: DonationCardProps) {
  const statusVariant = {
    completed: 'success' as const,
    pending: 'warning' as const,
    failed: 'error' as const,
    refunded: 'info' as const,
  };

  const statusLabel = {
    completed: 'Complété',
    pending: 'En attente',
    failed: 'Échoué',
    refunded: 'Remboursé',
  };

  return (
    <Card variant="elevated" style={styles.container} testID={testID}>
      <View style={styles.row}>
        <View style={styles.iconContainer}>
          <Ionicons name="heart" size={22} color={Colors.primary} />
        </View>

        <View style={styles.info}>
          <Text style={styles.associationName} numberOfLines={1}>
            {donation.association?.name || 'Association'}
          </Text>
          <Text style={styles.campaignTitle} numberOfLines={1}>
            {donation.campaign?.title || 'Don'}
          </Text>
          <Text style={styles.date}>{formatDate(donation.createdAt)}</Text>
        </View>

        <View style={styles.right}>
          <Text style={styles.amount}>{formatCurrency(donation.amount)}</Text>
          <Badge
            text={statusLabel[donation.status]}
            variant={statusVariant[donation.status]}
          />
        </View>
      </View>

      {donation.status === 'completed' && onDownloadReceipt && (
        <Pressable
          style={styles.receiptButton}
          onPress={() => onDownloadReceipt(donation.id)}
          testID={`download-receipt-${donation.id}`}
        >
          <Ionicons name="document-text-outline" size={16} color={Colors.accent} />
          <Text style={styles.receiptText}>Télécharger le reçu fiscal</Text>
        </Pressable>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(108, 92, 231, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  info: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  associationName: {
    fontSize: Fonts.base,
    fontWeight: Fonts.semibold,
    color: Colors.text,
    marginBottom: 2,
  },
  campaignTitle: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  date: {
    fontSize: Fonts.xs,
    color: Colors.textMuted,
  },
  right: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  amount: {
    fontSize: Fonts.md,
    fontWeight: Fonts.bold,
    color: Colors.text,
  },
  receiptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.xs,
  },
  receiptText: {
    fontSize: Fonts.sm,
    color: Colors.accent,
    fontWeight: Fonts.medium,
  },
});

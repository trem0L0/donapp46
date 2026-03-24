// ============================================
// DonApp — Donation History Screen
// ============================================

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, useRouter } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import {
    FlatList,
    Platform,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import DonationCard from '../../components/DonationCard';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { formatCurrency } from '../../lib/formatters';
import { BorderRadius, Colors, Fonts, Spacing } from '../../lib/theme';
import { useAuthStore } from '../../store/authStore';
import { useDonationStore } from '../../store/donationStore';

export default function HistoryScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { donations, isLoading, fetchDonations, getAnnualSummary } =
    useDonationStore();

  const annualSummary = useMemo(() => getAnnualSummary(), [donations]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchDonations();
    }
  }, [isAuthenticated]);

  const handleDownloadReceipt = (donationId: string) => {
    // TODO: Implement receipt download
    console.log('Download receipt for', donationId);
  };

  // Not authenticated
  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={64} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>Historique de vos dons</Text>
          <Text style={styles.emptyText}>
            Connectez-vous pour voir votre historique de dons et télécharger vos reçus fiscaux.
          </Text>
          <Link href="/login" asChild>
            <Button
              title="Se connecter"
              variant="primary"
              size="lg"
            />
          </Link>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={donations}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={fetchDonations}
            tintColor={Colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Mes dons</Text>
              <Text style={styles.headerSubtitle}>
                {annualSummary.donationCount} don{annualSummary.donationCount > 1 ? 's' : ''} en {annualSummary.year}
              </Text>
            </View>

            {/* Annual Summary Card */}
            <Card variant="elevated" style={styles.summaryCard}>
              <LinearGradient
                colors={[Colors.primary, Colors.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.summaryGradient}
              >
                <View style={styles.summaryRow}>
                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>Total {annualSummary.year}</Text>
                    <Text style={styles.summaryValue}>
                      {formatCurrency(annualSummary.totalDonated)}
                    </Text>
                  </View>
                  <View style={styles.summaryDivider} />
                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>Réduction estimée</Text>
                    <Text style={[styles.summaryValue, { color: Colors.accentLight }]}>
                      -{formatCurrency(annualSummary.estimatedDeduction)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.summaryHint}>
                  66% de vos dons sont déductibles de vos impôts
                </Text>
              </LinearGradient>
            </Card>

            {donations.length > 0 && (
              <Text style={styles.sectionTitle}>Derniers dons</Text>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <DonationCard
            donation={item}
            onDownloadReceipt={handleDownloadReceipt}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>Aucun don</Text>
            <Text style={styles.emptyText}>
              Scannez un QR code pour faire votre premier don !
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Platform.OS === 'web' ? 100 : Spacing['3xl'],
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    fontSize: Fonts['2xl'],
    fontWeight: Fonts.extrabold,
    color: Colors.text,
    marginBottom: Spacing.xxs,
  },
  headerSubtitle: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
  },
  summaryCard: {
    marginBottom: Spacing.lg,
    overflow: 'hidden',
    padding: 0,
    borderWidth: 0,
  },
  summaryGradient: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: Fonts.sm,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: Spacing.xs,
  },
  summaryValue: {
    fontSize: Fonts.xl,
    fontWeight: Fonts.extrabold,
    color: Colors.text,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: Spacing.md,
  },
  summaryHint: {
    fontSize: Fonts.xs,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: Fonts.md,
    fontWeight: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing['5xl'],
    gap: Spacing.md,
  },
  emptyTitle: {
    fontSize: Fonts.lg,
    fontWeight: Fonts.bold,
    color: Colors.text,
  },
  emptyText: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
    lineHeight: 22,
  },
});

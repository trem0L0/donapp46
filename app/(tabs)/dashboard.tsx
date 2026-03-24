// ============================================
// DonApp — Association Dashboard Screen
// ============================================

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import {
    Dimensions,
    Platform,
    RefreshControl,
    ScrollView,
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
import { useCampaignStore } from '../../store/campaignStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function DashboardScreen() {
  const user = useAuthStore((s) => s.user);
  const {
    dashboardStats,
    recentDonations,
    isLoading,
    fetchDashboard,
    exportCSV,
  } = useCampaignStore();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleExportCSV = async () => {
    const csv = await exportCSV();
    if (csv) {
      // TODO: Save or share CSV file
    }
  };

  const stats = dashboardStats || {
    totalCollected: 0,
    donationCount: 0,
    averageDonation: 0,
    monthlyData: [],
    recentDonations: [],
  };

  // Simple bar chart data
  const maxAmount = Math.max(...(stats.monthlyData.map((m) => m.amount) || [1]), 1);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={fetchDashboard}
          tintColor={Colors.primary}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <Text style={styles.headerSubtitle}>Vue d'ensemble de vos dons</Text>
      </View>

      {/* KPI Cards */}
      <View style={styles.kpiRow}>
        <Card variant="elevated" style={styles.kpiCard}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            style={styles.kpiGradient}
          >
            <Ionicons name="wallet-outline" size={24} color="rgba(255,255,255,0.8)" />
            <Text style={styles.kpiValue}>
              {formatCurrency(stats.totalCollected)}
            </Text>
            <Text style={styles.kpiLabel}>Total collecté</Text>
          </LinearGradient>
        </Card>

        <Card variant="elevated" style={styles.kpiCard}>
          <View style={[styles.kpiGradient, { backgroundColor: Colors.surface }]}>
            <Ionicons name="heart-outline" size={24} color={Colors.accent} />
            <Text style={styles.kpiValue}>{stats.donationCount}</Text>
            <Text style={styles.kpiLabel}>Dons reçus</Text>
          </View>
        </Card>

        <Card variant="elevated" style={styles.kpiCard}>
          <View style={[styles.kpiGradient, { backgroundColor: Colors.surface }]}>
            <Ionicons name="trending-up-outline" size={24} color={Colors.success} />
            <Text style={styles.kpiValue}>
              {formatCurrency(stats.averageDonation)}
            </Text>
            <Text style={styles.kpiLabel}>Don moyen</Text>
          </View>
        </Card>
      </View>

      {/* Monthly Chart */}
      {stats.monthlyData.length > 0 && (
        <Card variant="elevated" style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Évolution mensuelle</Text>
          <View style={styles.chart}>
            {stats.monthlyData.map((month, index) => (
              <View key={index} style={styles.chartBar}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max((month.amount / maxAmount) * 120, 4),
                    },
                  ]}
                >
                  <LinearGradient
                    colors={[Colors.primary, Colors.primaryLight]}
                    style={StyleSheet.absoluteFillObject}
                  />
                </View>
                <Text style={styles.chartLabel}>{month.month}</Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      {/* Export */}
      <Button
        title="Exporter en CSV"
        onPress={handleExportCSV}
        variant="outline"
        icon={<Ionicons name="download-outline" size={18} color={Colors.primary} />}
        fullWidth
        style={styles.exportButton}
      />

      {/* Recent donations */}
      {recentDonations.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Derniers dons reçus</Text>
          {recentDonations.slice(0, 5).map((donation) => (
            <DonationCard key={donation.id} donation={donation} />
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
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
  kpiRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  kpiCard: {
    flex: 1,
    padding: 0,
    borderWidth: 0,
    overflow: 'hidden',
  },
  kpiGradient: {
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  kpiValue: {
    fontSize: Fonts.md,
    fontWeight: Fonts.extrabold,
    color: Colors.text,
  },
  kpiLabel: {
    fontSize: Fonts.xs,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
  },
  chartCard: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Fonts.md,
    fontWeight: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 140,
    paddingTop: Spacing.md,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: 20,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  chartLabel: {
    fontSize: 9,
    color: Colors.textMuted,
    marginTop: 2,
  },
  exportButton: {
    marginBottom: Spacing.lg,
  },
});

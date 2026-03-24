// ============================================
// DonApp — Profile Screen (ItsLife-Inspired)
// ============================================

import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Colors, Fonts, Spacing } from '@/lib/theme';
import { useAuthStore } from '@/store/authStore';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    Pressable,
    View,
} from 'react-native';

interface ProfileFieldProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}

function ProfileField({ icon, label, value }: ProfileFieldProps) {
  return (
    <View style={styles.fieldRow}>
      <View style={styles.fieldIconWrap}>
        <Ionicons name={icon} size={18} color={Colors.primary} />
      </View>
      <View style={styles.fieldContent}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text style={styles.fieldValue}>{value || '—'}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, logout, isAuthenticated } = useAuthStore();

  const firstName = user?.firstName || 'Invité';
  const lastName = user?.lastName || '';
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'IN';
  const email = user?.email || 'non connecté';
  const role = user?.role === 'association' ? 'Association' : 'Donateur';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar Section */}
      <View style={styles.avatarSection}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.userName}>
          {firstName} {lastName}
        </Text>
        {isAuthenticated && (
          <View style={styles.usernameRow}>
            <Ionicons name="at" size={14} color={Colors.textMuted} />
            <Text style={styles.usernameText}>
              {firstName.toLowerCase()}{lastName.toLowerCase()}
            </Text>
          </View>
        )}
        <Badge text={role} variant="primary" />
      </View>

      {/* General Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Général</Text>
      </View>

      <Card variant="elevated" padding="base" style={styles.infoCard}>
        <ProfileField
          icon="mail-outline"
          label="Email"
          value={email}
        />
        <View style={styles.fieldDivider} />
        <ProfileField
          icon="person-outline"
          label="Prénom"
          value={firstName}
        />
        <View style={styles.fieldDivider} />
        <ProfileField
          icon="person-outline"
          label="Nom"
          value={lastName}
        />
        <View style={styles.fieldDivider} />
        <ProfileField
          icon="call-outline"
          label="Téléphone"
          value={user?.phone || ''}
        />
        <View style={styles.fieldDivider} />
        <ProfileField
          icon="location-outline"
          label="Adresse"
          value={user?.address || ''}
        />
      </Card>

      {/* Settings Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Paramètres</Text>
      </View>

      <Card variant="elevated" padding="sm" style={styles.settingsCard}>
        <Pressable style={styles.settingsRow}>
          <View style={styles.settingsIcon}>
            <Ionicons name="notifications-outline" size={20} color={Colors.primary} />
          </View>
          <Text style={styles.settingsText}>Notifications</Text>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </Pressable>

        <View style={styles.settingsDivider} />

        <Pressable style={styles.settingsRow}>
          <View style={styles.settingsIcon}>
            <Ionicons name="shield-checkmark-outline" size={20} color={Colors.primary} />
          </View>
          <Text style={styles.settingsText}>Sécurité</Text>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </Pressable>

        <View style={styles.settingsDivider} />

        <Pressable style={styles.settingsRow}>
          <View style={styles.settingsIcon}>
            <Ionicons name="help-circle-outline" size={20} color={Colors.primary} />
          </View>
          <Text style={styles.settingsText}>Aide & Support</Text>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </Pressable>
      </Card>

      {/* Logout Button */}
      {isAuthenticated && (
        <Button
          title="Se déconnecter"
          onPress={logout}
          variant="danger"
          fullWidth
          size="lg"
          icon={<Ionicons name="log-out-outline" size={20} color={Colors.error} />}
          style={styles.logoutButton}
        />
      )}

      <Text style={styles.version}>DonApp v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing['3xl'],
    paddingBottom: Spacing['4xl'],
  },

  // Avatar
  avatarSection: {
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  avatarText: {
    fontSize: Fonts['2xl'],
    fontWeight: Fonts.bold,
    color: Colors.primary,
  },
  userName: {
    fontSize: Fonts.xl,
    fontWeight: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  usernameText: {
    fontSize: Fonts.sm,
    color: Colors.textMuted,
    marginLeft: 2,
  },

  // Section
  sectionHeader: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Fonts.md,
    fontWeight: Fonts.bold,
    color: Colors.text,
  },

  // Info Card
  infoCard: {
    marginBottom: Spacing.xl,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  fieldIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  fieldContent: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: Fonts.xs,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: Fonts.base,
    color: Colors.text,
    fontWeight: Fonts.medium,
  },
  fieldDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 48,
  },

  // Settings
  settingsCard: {
    marginBottom: Spacing.xl,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  settingsText: {
    flex: 1,
    fontSize: Fonts.base,
    color: Colors.text,
    fontWeight: Fonts.medium,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 52,
  },

  // Logout
  logoutButton: {
    marginBottom: Spacing.lg,
  },

  version: {
    textAlign: 'center',
    fontSize: Fonts.xs,
    color: Colors.textMuted,
  },
});

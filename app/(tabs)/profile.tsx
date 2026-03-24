// ============================================
// DonApp — Profile Screen
// ============================================

import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React from 'react';
import {
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    Pressable,
    View,
} from 'react-native';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { BorderRadius, Colors, Fonts, Spacing } from '../../lib/theme';
import { useAuthStore } from '../../store/authStore';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
        logout();
        router.replace('/login');
      }
    } else {
      Alert.alert(
        'Déconnexion',
        'Êtes-vous sûr de vouloir vous déconnecter ?',
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Déconnexion',
            style: 'destructive',
            onPress: () => {
              logout();
              router.replace('/login');
            },
          },
        ]
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.notAuthContainer}>
          <Ionicons name="person-outline" size={64} color={Colors.textMuted} />
          <Text style={styles.notAuthTitle}>Mon profil</Text>
          <Text style={styles.notAuthText}>
            Connectez-vous pour accéder à votre profil et gérer vos préférences.
          </Text>
          <Link href="/login" asChild>
            <Button
              title="Se connecter"
              variant="primary"
              size="lg"
            />
          </Link>
          <Link href="/register" asChild>
            <Button
              title="Créer un compte"
              variant="outline"
              size="lg"
            />
          </Link>
        </View>
      </View>
    );
  }

  const menuItems = [
    {
      icon: 'person-outline' as const,
      label: 'Informations personnelles',
      onPress: () => {},
    },
    {
      icon: 'card-outline' as const,
      label: 'Moyens de paiement',
      onPress: () => {},
    },
    {
      icon: 'notifications-outline' as const,
      label: 'Notifications',
      onPress: () => {},
    },
    {
      icon: 'shield-checkmark-outline' as const,
      label: 'Confidentialité & RGPD',
      onPress: () => {},
    },
    {
      icon: 'download-outline' as const,
      label: 'Exporter mes données',
      onPress: () => {},
    },
    {
      icon: 'help-circle-outline' as const,
      label: 'Aide & Support',
      onPress: () => {},
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profil</Text>
      </View>

      {/* User info card */}
      <Card variant="elevated" style={styles.userCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.firstName?.[0] || 'U').toUpperCase()}
          </Text>
        </View>
        <Text style={styles.userName}>
          {user?.firstName} {user?.lastName}
        </Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {user?.role === 'association' ? '🏢 Association' : '❤️ Donateur'}
          </Text>
        </View>
      </Card>

      {/* Menu items */}
      <Card variant="elevated" style={styles.menuCard}>
        {menuItems.map((item, index) => (
          <Pressable
            key={item.label}
            style={[
              styles.menuItem,
              index < menuItems.length - 1 && styles.menuItemBorder,
            ]}
            onPress={item.onPress}
          >
            <Ionicons name={item.icon} size={22} color={Colors.textSecondary} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </Pressable>
        ))}
      </Card>

      {/* Logout */}
      <Button
        title="Déconnexion"
        onPress={handleLogout}
        variant="danger"
        fullWidth
        style={styles.logoutButton}
      />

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
  },
  userCard: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    fontSize: Fonts['2xl'],
    fontWeight: Fonts.bold,
    color: Colors.text,
  },
  userName: {
    fontSize: Fonts.lg,
    fontWeight: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.xxs,
  },
  userEmail: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  roleBadge: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    backgroundColor: 'rgba(108, 92, 231, 0.15)',
    borderRadius: BorderRadius.full,
  },
  roleText: {
    fontSize: Fonts.sm,
    color: Colors.primary,
    fontWeight: Fonts.medium,
  },
  menuCard: {
    marginBottom: Spacing.lg,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuLabel: {
    flex: 1,
    fontSize: Fonts.base,
    color: Colors.text,
  },
  logoutButton: {
    marginBottom: Spacing.lg,
  },
  version: {
    textAlign: 'center',
    fontSize: Fonts.xs,
    color: Colors.textMuted,
  },
  notAuthContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing['2xl'],
    gap: Spacing.md,
  },
  notAuthTitle: {
    fontSize: Fonts.xl,
    fontWeight: Fonts.bold,
    color: Colors.text,
  },
  notAuthText: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
});

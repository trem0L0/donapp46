// ============================================
// DonApp — Login Screen (ItsLife-Inspired)
// ============================================

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { BorderRadius, Colors, Fonts, Spacing } from '@/lib/theme';
import { useAuthStore } from '@/store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    Pressable,
    View
} from 'react-native';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return;
    const success = await login({ email, password });
    if (success) {
      router.replace('/(tabs)');
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      enabled={Platform.OS !== 'web'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="heart" size={32} color={Colors.primary} />
          </View>
          <Text style={styles.title}>
            Vous êtes à un pas{'\n'}de faire la{' '}
            <Text style={styles.titleAccent}>différence</Text>
          </Text>
          <Text style={styles.subtitle}>
            Connectez-vous pour commencer à donner
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Input
            label="Adresse email"
            value={email}
            onChangeText={(text) => { setEmail(text); clearError(); }}
            keyboardType="email-address"
            autoCapitalize="none"
            icon={<Ionicons name="mail-outline" size={20} color={Colors.textMuted} />}
          />

          <Input
            label="Mot de passe"
            value={password}
            onChangeText={(text) => { setPassword(text); clearError(); }}
            secureTextEntry={!showPassword}
            icon={<Ionicons name="lock-closed-outline" size={20} color={Colors.textMuted} />}
          />

          <Pressable 
            style={styles.forgotPassword}
            onPress={() => alert('Fonctionnalité à venir : La réinitialisation du mot de passe sera bientôt disponible.')}
          >
            <Text style={styles.forgotPasswordText}>Mot de passe oublié ?</Text>
          </Pressable>

          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Terms */}
          <Pressable
            style={styles.termsRow}
            onPress={() => setAcceptTerms(!acceptTerms)}
          >
            <View style={[styles.checkbox, acceptTerms && styles.checkboxChecked]}>
              {acceptTerms && <Ionicons name="checkmark" size={14} color={Colors.textInverse} />}
            </View>
            <Text style={styles.termsText}>
              J'accepte les{' '}
              <Text style={styles.termsLink}>Termes et conditions</Text>
            </Text>
          </Pressable>

          {/* Login Button */}
          <Button
            title="Se connecter"
            onPress={handleLogin}
            variant="primary"
            size="lg"
            fullWidth
            loading={isLoading}
            disabled={!email || !password}
            style={styles.loginButton}
          />

          {__DEV__ && (
            <View style={{ gap: 8, marginBottom: 16 }}>
              <Button
                title="Test Donor Login"
                variant="outline"
                size="md"
                onPress={() => {
                  setEmail('test.donor@donapp.com');
                  setPassword('password123');
                }}
              />
              <Button
                title="Test Association Login"
                variant="outline"
                size="md"
                onPress={() => {
                  setEmail('test.asso@donapp.com');
                  setPassword('password123');
                }}
              />
            </View>
          )}

          {/* Skip */}
          <Pressable onPress={handleSkip} style={styles.skipButton}>
            <Text style={styles.skipText}>Continuer sans compte</Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
          </Pressable>
        </View>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ou</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Social Login */}
        <View style={styles.socialContainer}>
          <Button
            title="Continuer avec Google"
            onPress={() => alert('Bientôt disponible : Connexion Google')}
            variant="social"
            fullWidth
            size="md"
            icon={<Ionicons name="logo-google" size={20} color="#DB4437" />}
            style={styles.socialButton}
          />
          <Button
            title="Continuer avec Facebook"
            onPress={() => alert('Bientôt disponible : Connexion Facebook')}
            variant="social"
            fullWidth
            size="md"
            icon={<Ionicons name="logo-facebook" size={20} color="#4267B2" />}
            style={styles.socialButton}
          />
          <Button
            title="Continuer avec Apple"
            onPress={() => alert('Bientôt disponible : Connexion Apple')}
            variant="social"
            fullWidth
            size="md"
            icon={<Ionicons name="logo-apple" size={20} color="#000000" />}
            style={styles.socialButton}
          />
        </View>

        {/* Register Link */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>Pas encore de compte ? </Text>
          <Pressable onPress={() => router.push('/register')}>
            <Text style={styles.registerLink}>Créer un compte</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing['4xl'],
    paddingBottom: Spacing['3xl'],
  },
  header: {
    alignItems: 'flex-start',
    marginBottom: Spacing['2xl'],
  },
  logoContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Fonts['2xl'],
    fontWeight: Fonts.bold,
    color: Colors.text,
    lineHeight: 38,
    marginBottom: Spacing.sm,
  },
  titleAccent: {
    color: Colors.primary,
  },
  subtitle: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  form: {
    marginBottom: Spacing.lg,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
  },
  forgotPasswordText: {
    fontSize: Fonts.sm,
    color: Colors.primary,
    fontWeight: Fonts.medium,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 82, 82, 0.08)',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    color: Colors.error,
    fontSize: Fonts.sm,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: Colors.border,
    marginRight: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  termsText: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    flex: 1,
  },
  termsLink: {
    color: Colors.primary,
    fontWeight: Fonts.semibold,
  },
  loginButton: {
    marginBottom: Spacing.md,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
  },
  skipText: {
    fontSize: Fonts.sm,
    color: Colors.primary,
    fontWeight: Fonts.medium,
    marginRight: Spacing.xs,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    marginHorizontal: Spacing.base,
    fontSize: Fonts.sm,
    color: Colors.textMuted,
  },
  socialContainer: {
    marginBottom: Spacing.xl,
  },
  socialButton: {
    marginBottom: Spacing.md,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
  },
  registerLink: {
    fontSize: Fonts.sm,
    color: Colors.primary,
    fontWeight: Fonts.bold,
  },
});

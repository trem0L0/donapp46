// ============================================
// DonApp — Register Screen (Multi-step)
// ============================================

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    Pressable,
    View,
} from 'react-native';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { BorderRadius, Colors, Fonts, Spacing } from '../lib/theme';
import { useAuthStore } from '../store/authStore';
import { UserRole } from '../types';

export default function RegisterScreen() {
  const router = useRouter();
  const { registerDonor, registerAssociation, isLoading, error, clearError } =
    useAuthStore();

  const [step, setStep] = useState(1);
  const [role, setRole] = useState<UserRole>('donor');

  // Common fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  // Association-specific fields
  const [associationName, setAssociationName] = useState('');
  const [rna, setRna] = useState('');
  const [siren, setSiren] = useState('');
  const [associationAddress, setAssociationAddress] = useState('');
  const [associationEmail, setAssociationEmail] = useState('');
  const [legalRepresentative, setLegalRepresentative] = useState('');
  const [iban, setIban] = useState('');
  const [description, setDescription] = useState('');

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const validateStep1 = () => {
    const errors: Record<string, string> = {};
    if (!email.trim()) errors.email = 'Email requis';
    if (!password.trim()) errors.password = 'Mot de passe requis';
    if (password.length < 8) errors.password = '8 caractères minimum';
    if (password !== confirmPassword) errors.confirmPassword = 'Les mots de passe ne correspondent pas';
    if (!firstName.trim()) errors.firstName = 'Prénom requis';
    if (!lastName.trim()) errors.lastName = 'Nom requis';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleRegister = async () => {
    if (role === 'donor') {
      const success = await registerDonor({
        email: email.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        address: address.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      if (success) router.replace('/(tabs)');
    } else {
      // Association-specific validation
      const errors: Record<string, string> = {};
      if (!associationName.trim()) errors.associationName = 'Nom requis';
      if (!associationAddress.trim()) errors.associationAddress = 'Adresse requise';
      if (!associationEmail.trim()) errors.associationEmail = 'Email requis';
      if (!legalRepresentative.trim()) errors.legalRepresentative = 'Responsable requis';
      if (!iban.trim()) errors.iban = 'IBAN requis';
      if (!rna.trim() && !siren.trim()) errors.rna = 'RNA ou SIREN requis';

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }

      const success = await registerAssociation({
        email: email.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        associationName: associationName.trim(),
        rna: rna.trim() || undefined,
        siren: siren.trim() || undefined,
        associationAddress: associationAddress.trim(),
        associationEmail: associationEmail.trim(),
        legalRepresentative: legalRepresentative.trim(),
        iban: iban.trim(),
        description: description.trim() || undefined,
      });
      if (success) router.replace('/(tabs)');
    }
  };

  return (
    <LinearGradient colors={Colors.gradientBackground} style={styles.gradient}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        enabled={Platform.OS !== 'web'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => (step === 2 ? setStep(1) : router.back())}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color={Colors.text} />
            </Pressable>
            <Text style={styles.headerTitle}>
              {step === 1 ? 'Créer un compte' : role === 'donor' ? 'Informations' : 'Association'}
            </Text>
            <View style={styles.backButton} />
          </View>

          {/* Progress */}
          <View style={styles.progressRow}>
            <View style={[styles.progressDot, styles.progressDotActive]} />
            <View style={[styles.progressLine, step >= 2 && styles.progressLineActive]} />
            <View style={[styles.progressDot, step >= 2 && styles.progressDotActive]} />
          </View>

          {/* Error */}
          {error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
              <Pressable onPress={clearError}>
                <Ionicons name="close" size={16} color={Colors.error} />
              </Pressable>
            </View>
          )}

          {step === 1 ? (
            <View style={styles.form}>
              {/* Role selection */}
              <Text style={styles.sectionTitle}>Je suis</Text>
              <View style={styles.roleRow}>
                <Pressable
                  style={[styles.roleCard, role === 'donor' && styles.roleCardActive]}
                  onPress={() => setRole('donor')}
                >
                  <Ionicons
                    name="heart"
                    size={28}
                    color={role === 'donor' ? Colors.primary : Colors.textMuted}
                  />
                  <Text style={[styles.roleText, role === 'donor' && styles.roleTextActive]}>
                    Donateur
                  </Text>
                </Pressable>

                <Pressable
                  style={[styles.roleCard, role === 'association' && styles.roleCardActive]}
                  onPress={() => setRole('association')}
                >
                  <Ionicons
                    name="business"
                    size={28}
                    color={role === 'association' ? Colors.primary : Colors.textMuted}
                  />
                  <Text style={[styles.roleText, role === 'association' && styles.roleTextActive]}>
                    Association
                  </Text>
                </Pressable>
              </View>

              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                error={formErrors.email}
                required
              />
              <Input
                label="Prénom"
                value={firstName}
                onChangeText={setFirstName}
                error={formErrors.firstName}
                required
              />
              <Input
                label="Nom"
                value={lastName}
                onChangeText={setLastName}
                error={formErrors.lastName}
                required
              />
              <Input
                label="Mot de passe"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                error={formErrors.password}
                hint="8 caractères minimum"
                required
              />
              <Input
                label="Confirmer le mot de passe"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                error={formErrors.confirmPassword}
                required
              />

              <Button
                title="Suivant"
                onPress={handleNext}
                variant="primary"
                size="lg"
                fullWidth
                style={{ marginTop: Spacing.md }}
              />
            </View>
          ) : (
            <View style={styles.form}>
              {role === 'donor' ? (
                <>
                  <Text style={styles.sectionTitle}>Informations complémentaires</Text>
                  <Text style={styles.sectionSubtitle}>
                    Ces informations sont nécessaires pour générer vos reçus fiscaux.
                  </Text>
                  <Input label="Adresse" value={address} onChangeText={setAddress} />
                  <Input label="Téléphone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                </>
              ) : (
                <>
                  <Text style={styles.sectionTitle}>Informations de l'association</Text>
                  <Input label="Nom de l'association" value={associationName} onChangeText={setAssociationName} error={formErrors.associationName} required />
                  <Input label="Numéro RNA" value={rna} onChangeText={setRna} error={formErrors.rna} hint="Format: W123456789" />
                  <Input label="Numéro SIREN" value={siren} onChangeText={setSiren} hint="9 chiffres" />
                  <Input label="Adresse de l'association" value={associationAddress} onChangeText={setAssociationAddress} error={formErrors.associationAddress} required />
                  <Input label="Email de l'association" value={associationEmail} onChangeText={setAssociationEmail} error={formErrors.associationEmail} keyboardType="email-address" autoCapitalize="none" required />
                  <Input label="Responsable légal" value={legalRepresentative} onChangeText={setLegalRepresentative} error={formErrors.legalRepresentative} required />
                  <Input label="IBAN" value={iban} onChangeText={setIban} error={formErrors.iban} required hint="Pour recevoir les dons" />
                  <Input label="Description" value={description} onChangeText={setDescription} multiline numberOfLines={3} />
                </>
              )}

              <Button
                title="Créer mon compte"
                onPress={handleRegister}
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                style={{ marginTop: Spacing.md }}
              />
            </View>
          )}

          {/* Login link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Déjà un compte ?</Text>
            <Pressable onPress={() => router.push('/login')}>
              <Text style={styles.loginLink}> Se connecter</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    marginBottom: Spacing.lg,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: {
    fontSize: Fonts.lg,
    fontWeight: Fonts.bold,
    color: Colors.text,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    gap: 0,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.border,
  },
  progressDotActive: { backgroundColor: Colors.primary },
  progressLine: {
    width: 60,
    height: 2,
    backgroundColor: Colors.border,
  },
  progressLineActive: { backgroundColor: Colors.primary },
  form: { gap: Spacing.xs },
  sectionTitle: {
    fontSize: Fonts.md,
    fontWeight: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  sectionSubtitle: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  roleRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  roleCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  roleCardActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
  },
  roleText: {
    fontSize: Fonts.base,
    fontWeight: Fonts.semibold,
    color: Colors.textMuted,
  },
  roleTextActive: { color: Colors.primary },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,82,82,0.1)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,82,82,0.3)',
  },
  errorText: { flex: 1, color: Colors.error, fontSize: Fonts.sm },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing['2xl'],
  },
  loginText: { color: Colors.textSecondary, fontSize: Fonts.base },
  loginLink: { color: Colors.primary, fontSize: Fonts.base, fontWeight: Fonts.semibold },
});

// ============================================
// DonApp — Donation Flow Screen
// ============================================

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import AmountSelector from '../../components/AmountSelector';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { formatCurrency, formatDeductionMessage } from '../../lib/formatters';
import { useStripe } from '../../lib/stripe';
import { BorderRadius, Colors, Fonts, Spacing } from '../../lib/theme';
import { useAuthStore } from '../../store/authStore';
import { useDonationStore } from '../../store/donationStore';

type DonationStep = 'amount' | 'info' | 'processing' | 'success' | 'error';

export default function DonateScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    campaignId: string;
    associationId: string;
    amounts: string;
    message: string;
  }>();

  const { user, isAuthenticated } = useAuthStore();
  const { currentCampaign, fetchCampaign, createDonation, confirmDonation, isLoading } = useDonationStore();

  const [step, setStep] = useState<DonationStep>('amount');
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [createdDonationId, setCreatedDonationId] = useState<string | null>(null);

  // Guest donor info
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorAddress, setDonorAddress] = useState('');

  // Animations
  const successScale = React.useRef(new Animated.Value(0)).current;
  const successOpacity = React.useRef(new Animated.Value(0)).current;

  // Parse suggested amounts from QR code
  const suggestedAmounts = useMemo(() => {
    if (params.amounts) {
      return params.amounts
        .split(',')
        .map(Number)
        .filter((n) => n > 0);
    }
    return currentCampaign?.suggestedAmounts || [5, 10, 20, 50];
  }, [params.amounts, currentCampaign]);

  useEffect(() => {
    if (params.campaignId) {
      fetchCampaign(params.campaignId);
    }
  }, [params.campaignId]);

  useEffect(() => {
    if (isAuthenticated && user) {
      setDonorName(`${user.firstName || ''} ${user.lastName || ''}`.trim());
      setDonorEmail(user.email);
      setDonorAddress(user.address || '');
    }
  }, [isAuthenticated, user]);

  const animateSuccess = () => {
    Animated.parallel([
      Animated.spring(successScale, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(successOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleProceedToInfo = () => {
    if (!selectedAmount || selectedAmount <= 0) return;
    if (isAuthenticated) {
      handlePayment();
    } else {
      setStep('info');
    }
  };

  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const handlePayment = async () => {
    if (!selectedAmount || selectedAmount <= 0) return;

    setStep('processing');

    try {
      // 1. Create donation (intent) on backend
      const result = await createDonation({
        campaignId: params.campaignId,
        amount: selectedAmount,
        donorName: donorName || undefined,
        donorEmail: donorEmail || undefined,
        donorAddress: donorAddress || undefined,
      });

      if (!result || !result.clientSecret) {
        if (Platform.OS === 'web') { window.alert('Impossible d\'initialiser le paiement'); }
        else { Alert.alert('Erreur', 'Impossible d\'initialiser le paiement'); }
        setStep('amount');
        return;
      }

      // 2. Check if this is a mocked payment intent from backend
      if (result.clientSecret.startsWith('pi_mock')) {
        console.log('Using mock payment intent, bypassing Stripe PaymentSheet');
        setCreatedDonationId(result.donation.id);
        
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Success
        await confirmDonation(result.donation.id);
        
        setStep('success');
        animateSuccess();
        return;
      }

      // 3. Initialize Payment Sheet
      const { error: initError } = await initPaymentSheet({
        paymentIntentClientSecret: result.clientSecret,
        merchantDisplayName: 'DonApp',
        returnURL: 'donapp://stripe-redirect',
        defaultBillingDetails: {
            email: donorEmail,
            name: donorName,
        }
      });

      if (initError) {
        if (Platform.OS === 'web') { window.alert(initError.message); }
        else { Alert.alert('Erreur', initError.message); }
        setStep('amount');
        return;
      }

      setCreatedDonationId(result.donation.id);

      // 4. Present Payment Sheet
      const { error: paymentError } = await presentPaymentSheet();

      if (paymentError) {
        // Payment failed or canceled
        if (paymentError.code !== 'Canceled') {
            if (Platform.OS === 'web') { window.alert(paymentError.message); }
            else { Alert.alert('Erreur', paymentError.message); }
        }
        setStep('amount');
      } else {
        // Success
        await confirmDonation(result.donation.id);
        
        setStep('success');
        animateSuccess();
      }

    } catch (error) {
      console.error(error);
      if (Platform.OS === 'web') { window.alert('Une erreur est survenue'); }
      else { Alert.alert('Erreur', 'Une erreur est survenue'); }
      setStep('error');
    }
  };

  const handleClose = () => {
    router.back();
  };

  // Loading campaign
  if (isLoading && !currentCampaign && step === 'amount') {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Chargement de la campagne...</Text>
      </View>
    );
  }

  // Success screen
  if (step === 'success') {
    return (
      <LinearGradient colors={Colors.gradientBackground} style={styles.container}>
        <Animated.View
          style={[
            styles.successContainer,
            {
              transform: [{ scale: successScale }],
              opacity: successOpacity,
            },
          ]}
        >
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
          </View>
          <Text style={styles.successTitle}>Merci pour votre don !</Text>
          <Text style={styles.successAmount}>
            {formatCurrency(selectedAmount || 0)}
          </Text>
          <Text style={styles.successAssociation}>
            à {currentCampaign?.association?.name || 'l\'association'}
          </Text>
          <Text style={styles.successDeduction}>
            {formatDeductionMessage(selectedAmount || 0)}
          </Text>

          <View style={styles.successActions}>
            <Button
              title="Télécharger le reçu fiscal"
              onPress={() => {}}
              variant="outline"
              fullWidth
              icon={<Ionicons name="document-text-outline" size={18} color={Colors.primary} />}
            />
            <Button
              title="Retour au scanner"
              onPress={handleClose}
              variant="primary"
              fullWidth
            />
          </View>
        </Animated.View>
      </LinearGradient>
    );
  }

  // Error screen
  if (step === 'error') {
    return (
      <View style={[styles.container, styles.center]}>
        <Ionicons name="alert-circle-outline" size={64} color={Colors.error} />
        <Text style={styles.errorTitle}>Erreur de paiement</Text>
        <Text style={styles.errorText}>
          Le paiement n'a pas pu être effectué. Veuillez réessayer.
        </Text>
        <Button
          title="Réessayer"
          onPress={() => setStep('amount')}
          variant="primary"
        />
        <Button
          title="Retour"
          onPress={handleClose}
          variant="ghost"
        />
      </View>
    );
  }

  // Processing screen
  if (step === 'processing') {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Traitement du paiement...</Text>
        <Text style={styles.loadingSubtext}>
          Ne fermez pas l'application
        </Text>
      </View>
    );
  }

  return (
    <LinearGradient colors={Colors.gradientBackground} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header with close button */}
        <View style={styles.header}>
          <Pressable onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={Colors.text} />
          </Pressable>
        </View>

        {/* Association info */}
        <Card variant="elevated" style={styles.associationCard}>
          <View style={styles.associationRow}>
            <View style={styles.associationLogo}>
              <Ionicons name="business" size={28} color={Colors.primary} />
            </View>
            <View style={styles.associationInfo}>
              <Text style={styles.associationName} numberOfLines={1}>
                {currentCampaign?.association?.name || 'Association'}
              </Text>
              <Text style={styles.campaignTitle} numberOfLines={2}>
                {currentCampaign?.title || 'Campagne de dons'}
              </Text>
            </View>
          </View>
          {(currentCampaign?.description || params.message) && (
            <Text style={styles.campaignDescription} numberOfLines={3}>
              {params.message || currentCampaign?.description}
            </Text>
          )}
        </Card>

        {step === 'amount' && (
          <>
            {/* Amount selector */}
            <View style={styles.amountSection}>
              <AmountSelector
                amounts={suggestedAmounts}
                selectedAmount={selectedAmount}
                onAmountSelect={setSelectedAmount}
                showDeduction
              />
            </View>

            {/* Pay button */}
            <Button
              title={
                selectedAmount
                  ? `Donner ${formatCurrency(selectedAmount)}`
                  : 'Sélectionnez un montant'
              }
              onPress={handleProceedToInfo}
              variant="primary"
              size="lg"
              fullWidth
              disabled={!selectedAmount || selectedAmount <= 0}
              style={styles.payButton}
              testID="donate-button"
            />

            <Text style={styles.secureText}>
              <Ionicons name="lock-closed" size={12} color={Colors.textMuted} />
              {'  '}Paiement sécurisé par Stripe
            </Text>
          </>
        )}

        {step === 'info' && (
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>Vos informations</Text>
            <Text style={styles.infoSubtitle}>
              Pour recevoir votre reçu fiscal
            </Text>

            <Input
              label="Nom complet"
              value={donorName}
              onChangeText={setDonorName}
              required
            />
            <Input
              label="Email"
              value={donorEmail}
              onChangeText={setDonorEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              required
            />
            <Input
              label="Adresse"
              value={donorAddress}
              onChangeText={setDonorAddress}
              hint="Nécessaire pour le reçu fiscal"
            />

            <Button
              title={`Payer ${formatCurrency(selectedAmount || 0)}`}
              onPress={handlePayment}
              variant="primary"
              size="lg"
              fullWidth
              disabled={!donorName.trim() || !donorEmail.trim()}
              style={{ marginTop: Spacing.lg }}
            />

            <Button
              title="Retour"
              onPress={() => setStep('amount')}
              variant="ghost"
              fullWidth
            />
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    marginBottom: Spacing.md,
  },
  closeButton: {
    padding: Spacing.sm,
  },
  associationCard: {
    marginBottom: Spacing.xl,
  },
  associationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  associationLogo: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(108, 92, 231, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  associationInfo: {
    flex: 1,
  },
  associationName: {
    fontSize: Fonts.md,
    fontWeight: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.xxs,
  },
  campaignTitle: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  campaignDescription: {
    fontSize: Fonts.sm,
    color: Colors.textMuted,
    lineHeight: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  amountSection: {
    marginBottom: Spacing.lg,
  },
  payButton: {
    marginBottom: Spacing.md,
  },
  secureText: {
    textAlign: 'center',
    fontSize: Fonts.xs,
    color: Colors.textMuted,
  },
  infoSection: {
    marginTop: Spacing.md,
  },
  infoTitle: {
    fontSize: Fonts.lg,
    fontWeight: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  infoSubtitle: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  // Success styles
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  successIcon: {
    marginBottom: Spacing.md,
  },
  successTitle: {
    fontSize: Fonts['2xl'],
    fontWeight: Fonts.extrabold,
    color: Colors.text,
  },
  successAmount: {
    fontSize: Fonts['3xl'],
    fontWeight: Fonts.extrabold,
    color: Colors.success,
    marginBottom: Spacing.xs,
  },
  successAssociation: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
  },
  successDeduction: {
    fontSize: Fonts.sm,
    color: Colors.primaryLight,
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginVertical: Spacing.md,
  },
  successActions: {
    width: '100%',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  // Error styles
  errorTitle: {
    fontSize: Fonts.xl,
    fontWeight: Fonts.bold,
    color: Colors.text,
  },
  errorText: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  // Loading
  loadingText: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  loadingSubtext: {
    fontSize: Fonts.sm,
    color: Colors.textMuted,
  },
});

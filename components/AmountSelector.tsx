// ============================================
// DonApp — Amount Selector Component
// ============================================

import React, { useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';
import { CURRENCY_SYMBOL, DEFAULT_AMOUNTS, MAX_DONATION_AMOUNT, MIN_DONATION_AMOUNT, IMPACT_MESSAGES } from '../lib/constants';
import { formatAmount, formatDeductionMessage, getImpactMessage } from '../lib/formatters';
import { BorderRadius, Colors, Fonts, Shadows, Spacing } from '../lib/theme';

interface AmountSelectorProps {
  amounts?: number[];
  selectedAmount: number | null;
  onAmountSelect: (amount: number) => void;
  showDeduction?: boolean;
  showImpact?: boolean;
  testID?: string;
}

export default function AmountSelector({
  amounts = DEFAULT_AMOUNTS,
  selectedAmount,
  onAmountSelect,
  showDeduction = true,
  showImpact = true,
  testID,
}: AmountSelectorProps) {
  const [customMode, setCustomMode] = useState(false);
  const [customValue, setCustomValue] = useState('');

  const handlePresetSelect = (amount: number) => {
    setCustomMode(false);
    setCustomValue('');
    onAmountSelect(amount);
  };

  const handleCustomToggle = () => {
    setCustomMode(true);
    onAmountSelect(0);
  };

  const handleCustomChange = (text: string) => {
    // Only allow numbers and decimal point
    const cleaned = text.replace(/[^0-9.,]/g, '').replace(',', '.');
    setCustomValue(cleaned);

    const num = parseFloat(cleaned);
    if (!isNaN(num) && num >= MIN_DONATION_AMOUNT && num <= MAX_DONATION_AMOUNT) {
      onAmountSelect(num);
    }
  };

  const isSelected = (amount: number) =>
    !customMode && selectedAmount === amount;

  // Get impact message for selected amount
  const impactMessage = showImpact && selectedAmount ? getImpactMessage(selectedAmount) : null;

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.title}>Choisissez un montant</Text>

      <View style={styles.grid}>
        {amounts.map((amount) => (
          <Pressable
            key={amount}
            style={[
              styles.amountButton,
              isSelected(amount) && styles.amountButtonSelected,
            ]}
            onPress={() => handlePresetSelect(amount)}
            testID={`amount-${amount}`}
          >
            <Text
              style={[
                styles.amountText,
                isSelected(amount) && styles.amountTextSelected,
              ]}
            >
              {formatAmount(amount)}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Custom amount */}
      <Pressable
        style={[
          styles.customButton,
          customMode && styles.customButtonActive,
        ]}
        onPress={handleCustomToggle}
        testID="amount-custom"
      >
        {customMode ? (
          <View style={styles.customInputContainer}>
            <TextInput
              style={styles.customInput}
              value={customValue}
              onChangeText={handleCustomChange}
              keyboardType="decimal-pad"
              placeholder="Montant"
              placeholderTextColor={Colors.textMuted}
              autoFocus
              testID="amount-custom-input"
            />
            <Text style={styles.currencySymbol}>{CURRENCY_SYMBOL}</Text>
          </View>
        ) : (
          <Text style={styles.customText}>Autre montant</Text>
        )}
      </Pressable>

      {/* Impact message - shown first for better UX */}
      {showImpact && impactMessage && (
        <View style={styles.impactContainer}>
          <Text style={styles.impactText}>{impactMessage}</Text>
        </View>
      )}

      {/* Fiscal deduction info */}
      {showDeduction && (selectedAmount ?? 0) > 0 && !impactMessage && (
        <View style={styles.deductionContainer}>
          <Text style={styles.deductionIcon}>🏛️</Text>
          <Text style={styles.deductionText}>
            {formatDeductionMessage(selectedAmount || 0)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  title: {
    fontSize: Fonts.md,
    fontWeight: Fonts.semibold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  amountButton: {
    width: '48%',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountButtonSelected: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(108, 92, 231, 0.15)',
    ...Shadows.glow(Colors.primary),
  },
  amountText: {
    fontSize: Fonts.lg,
    fontWeight: Fonts.bold,
    color: Colors.textSecondary,
  },
  amountTextSelected: {
    color: Colors.primary,
  },
  customButton: {
    width: '100%',
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  customButtonActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(0, 210, 255, 0.08)',
  },
  customText: {
    fontSize: Fonts.base,
    fontWeight: Fonts.medium,
    color: Colors.textSecondary,
  },
  customInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customInput: {
    fontSize: Fonts.xl,
    fontWeight: Fonts.bold,
    color: Colors.text,
    textAlign: 'center',
    minWidth: 80,
    paddingVertical: 0,
  },
  currencySymbol: {
    fontSize: Fonts.xl,
    fontWeight: Fonts.bold,
    color: Colors.accent,
    marginLeft: Spacing.xs,
  },
  impactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
    marginTop: Spacing.sm,
  },
  impactText: {
    fontSize: Fonts.base,
    color: Colors.success,
    flex: 1,
    fontWeight: Fonts.medium,
  },
  deductionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.2)',
    marginTop: Spacing.sm,
  },
  deductionIcon: {
    fontSize: 18,
    marginRight: Spacing.sm,
  },
  deductionText: {
    fontSize: Fonts.sm,
    color: Colors.primaryLight,
    flex: 1,
  },
});

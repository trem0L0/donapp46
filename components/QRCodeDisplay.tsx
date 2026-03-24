// ============================================
// DonApp — QR Code Display Component (Web Compatible)
// ============================================

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { encodeQRData, generateShareableLink } from '../lib/qr';
import { BorderRadius, Colors, Fonts, Spacing } from '../lib/theme';
import { QRCodeData } from '../types';

// Dynamic import for QR code SVG (not available on web)
let QRCode: any = null;
if (Platform.OS !== 'web') {
  try {
    QRCode = require('react-native-qrcode-svg').default;
  } catch {
    // QR code SVG not available
  }
}

interface QRCodeDisplayProps {
  data: Omit<QRCodeData, 'version'>;
  size?: number;
  title?: string;
  testID?: string;
}

// Web-based QR Code fallback using a free API
function WebQRCode({ value, size }: { value: string; size: number }) {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&bgcolor=FFFFFF&color=0F0F1A`;

  return (
    <View style={[styles.qrContainer, { width: size + 32, height: size + 32 }]}>
      {/* Use a simple image on web */}
      <img
        src={qrUrl}
        width={size}
        height={size}
        alt="QR Code"
        style={{ borderRadius: 8 }}
      />
    </View>
  );
}

export default function QRCodeDisplay({
  data,
  size = 200,
  title,
  testID,
}: QRCodeDisplayProps) {
  const qrValue = encodeQRData(data);
  const shareableLink = generateShareableLink({ ...data, version: 1 });

  const handleShare = async () => {
    try {
      if (Platform.OS === 'web') {
        // Use Web Share API or clipboard
        if (navigator.share) {
          await navigator.share({
            title: title || 'Faire un don',
            text: `Faites un don : ${shareableLink}`,
            url: shareableLink,
          });
        } else {
          await navigator.clipboard.writeText(shareableLink);
          alert('Lien copié dans le presse-papier !');
        }
      } else {
        await Share.share({
          message: `Faites un don : ${shareableLink}`,
          url: shareableLink,
          title: title || 'Faire un don',
        });
      }
    } catch (error) {
      // Silently fail
    }
  };

  return (
    <View style={styles.container} testID={testID}>
      {Platform.OS === 'web' ? (
        <WebQRCode value={qrValue} size={size} />
      ) : QRCode ? (
        <View style={styles.qrContainer}>
          <QRCode
            value={qrValue}
            size={size}
            backgroundColor={Colors.text}
            color={Colors.background}
            ecl="M"
          />
        </View>
      ) : (
        <View style={[styles.qrContainer, styles.qrPlaceholder, { width: size, height: size }]}>
          <Ionicons name="qr-code-outline" size={size * 0.5} color={Colors.textMuted} />
          <Text style={styles.placeholderText}>QR non disponible</Text>
        </View>
      )}

      {title && <Text style={styles.title}>{title}</Text>}

      <View style={styles.actions}>
        <Pressable
          style={styles.actionButton}
          onPress={handleShare}
          testID="qr-share"
        >
          <Ionicons name="share-outline" size={20} color={Colors.primary} />
          <Text style={styles.actionText}>Partager</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  qrContainer: {
    padding: Spacing.lg,
    backgroundColor: Colors.text,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrPlaceholder: {
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  placeholderText: {
    color: Colors.textMuted,
    fontSize: Fonts.sm,
  },
  title: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    gap: Spacing.xs,
  },
  actionText: {
    fontSize: Fonts.sm,
    color: Colors.primary,
    fontWeight: Fonts.medium,
  },
});

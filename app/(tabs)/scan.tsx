// ============================================
// DonApp — Scan Screen (Web + Mobile Compatible)
// ============================================

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Animated,
    Dimensions,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    Pressable,
    View,
} from 'react-native';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { decodeQRData } from '../../lib/qr';
import { BorderRadius, Colors, Fonts, Spacing } from '../../lib/theme';
import { useAuthStore } from '../../store/authStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SCAN_AREA_SIZE = Math.min(SCREEN_WIDTH * 0.7, 300);

// Dynamic import for camera (mobile only)
let CameraView: any = null;
let useCameraPermissions: any = null;

if (Platform.OS !== 'web') {
  try {
    const camera = require('expo-camera');
    CameraView = camera.CameraView;
    useCameraPermissions = camera.useCameraPermissions;
  } catch {
    // Camera not available
  }
}

// Web fallback component (for testing without camera)
function WebScanFallback() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [qrInput, setQrInput] = useState('');
  const [error, setError] = useState('');

  const handleManualScan = () => {
    setError('');
    
    // Try parsing as QR data
    const qrData = decodeQRData(qrInput.trim());
    if (qrData) {
      router.push({
        pathname: '/donate/[campaignId]',
        params: {
          campaignId: qrData.campaignId,
          associationId: qrData.associationId,
          amounts: qrData.amounts?.join(',') || '',
          message: qrData.message || '',
        },
      });
      return;
    }

    // Try parsing as campaign ID directly
    if (qrInput.trim().length > 5) {
      router.push({
        pathname: '/donate/[campaignId]',
        params: { campaignId: qrInput.trim() },
      });
      return;
    }

    setError('QR code invalide. Essayez un ID de campagne valide.');
  };

  // Demo campaign for testing
  const handleDemoDonation = () => {
    router.push({
      pathname: '/donate/[campaignId]',
      params: {
        campaignId: 'demo-campaign-001',
        associationId: 'demo-association-001',
        amounts: '5,10,20,50',
        message: 'Campagne de démonstration — Testez le flux de don',
      },
    });
  };

  return (
    <View style={styles.container}>
      <View style={webStyles.content}>
        {/* Header */}
        <View style={styles.webHeader}>
          <Text style={styles.headerTitle}>DonApp</Text>
          {!isAuthenticated && (
            <Pressable
              style={styles.loginButton}
              onPress={() => router.push('/login')}
            >
              <Text style={styles.loginButtonText}>Connexion</Text>
            </Pressable>
          )}
        </View>

        {/* Scanner icon */}
        <View style={webStyles.scannerIllustration}>
          <View style={webStyles.iconCircle}>
            <Ionicons name="scan" size={48} color={Colors.primary} />
          </View>
          <Text style={webStyles.title}>Scanner un QR code</Text>
          <Text style={webStyles.subtitle}>
            La caméra n'est pas disponible sur le web.{'\n'}
            Utilisez la saisie manuelle ou testez avec la démo.
          </Text>
        </View>

        {/* Manual input */}
        <Card variant="elevated" style={webStyles.inputCard}>
          <Text style={webStyles.inputLabel}>Saisie manuelle du code</Text>
          <View style={webStyles.inputRow}>
            <TextInput
              style={webStyles.input}
              value={qrInput}
              onChangeText={setQrInput}
              placeholder="ID de campagne ou données QR..."
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="none"
            />
            <Button
              title="Valider"
              onPress={handleManualScan}
              variant="primary"
              size="sm"
              disabled={!qrInput.trim()}
            />
          </View>
          {error ? <Text style={webStyles.errorText}>{error}</Text> : null}
        </Card>

        {/* Demo button */}
        <Button
          title="Tester avec une campagne démo"
          onPress={handleDemoDonation}
          variant="outline"
          fullWidth
          icon={<Ionicons name="rocket-outline" size={18} color={Colors.primary} />}
          style={webStyles.demoButton}
        />
      </View>
    </View>
  );
}

// Mobile camera component
function MobileScanScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [permission, requestPermission] = useCameraPermissions ? useCameraPermissions() : [null, () => {}];
  const [scanned, setScanned] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const scanLineAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const translateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCAN_AREA_SIZE / 2, SCAN_AREA_SIZE / 2],
  });

  const handleBarCodeScanned = useCallback(
    ({ data }: { data: string }) => {
      if (scanned) return;
      setScanned(true);

      const qrData = decodeQRData(data);
      if (qrData) {
        router.push({
          pathname: '/donate/[campaignId]',
          params: {
            campaignId: qrData.campaignId,
            associationId: qrData.associationId,
            amounts: qrData.amounts?.join(',') || '',
            message: qrData.message || '',
          },
        });
      } else {
        setTimeout(() => setScanned(false), 2000);
      }
    },
    [scanned, router]
  );

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>Chargement...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={64} color={Colors.primary} />
          <Text style={styles.permissionTitle}>Accès à la caméra</Text>
          <Text style={styles.permissionText}>
            Pour scanner les QR codes des campagnes de dons, nous avons besoin d'accéder à votre caméra.
          </Text>
          <Button
            title="Autoriser la caméra"
            onPress={requestPermission}
            variant="primary"
            size="lg"
            fullWidth
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {CameraView && (
        <CameraView
          style={StyleSheet.absoluteFillObject}
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        />
      )}

      <View style={styles.overlay}>
        <View style={styles.overlayTop}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>DonApp</Text>
            {!isAuthenticated && (
              <Pressable
                style={styles.loginButton}
                onPress={() => router.push('/login')}
              >
                <Text style={styles.loginButtonText}>Connexion</Text>
              </Pressable>
            )}
          </View>
          <Text style={styles.instruction}>
            Scannez le QR code d'une campagne
          </Text>
        </View>

        <View style={styles.scanAreaRow}>
          <View style={styles.overlaySide} />
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
            <Animated.View
              style={[
                styles.scanLine,
                { transform: [{ translateY }] },
              ]}
            />
          </View>
          <View style={styles.overlaySide} />
        </View>

        <View style={styles.overlayBottom}>
          {scanned && (
            <Pressable
              style={styles.rescanButton}
              onPress={() => setScanned(false)}
            >
              <Ionicons name="refresh-outline" size={20} color={Colors.text} />
              <Text style={styles.rescanText}>Rescanner</Text>
            </Pressable>
          )}

        </View>
      </View>
    </View>
  );
}

// Main export — picks the right component based on platform
export default function ScanScreen() {
  if (Platform.OS === 'web') {
    return <WebScanFallback />;
  }
  return <MobileScanScreen />;
}

const webStyles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: 40,
    maxWidth: 480,
    alignSelf: 'center',
    width: '100%',
  },
  scannerIllustration: {
    alignItems: 'center',
    marginVertical: Spacing['2xl'],
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(108, 92, 231, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Fonts.xl,
    fontWeight: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  inputCard: {
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    fontSize: Fonts.sm,
    fontWeight: Fonts.semibold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    color: Colors.text,
    fontSize: Fonts.base,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  errorText: {
    color: Colors.error,
    fontSize: Fonts.sm,
    marginTop: Spacing.sm,
  },
  demoButton: {
    marginBottom: Spacing.xl,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  webHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingTop: Spacing.md,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  overlayTop: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    backgroundColor: 'rgba(15,15,26,0.7)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: Fonts['2xl'],
    fontWeight: Fonts.extrabold,
    color: '#FFF',
    letterSpacing: -0.5,
  },
  loginButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    backgroundColor: Colors.glass,
  },
  loginButtonText: {
    color: Colors.text,
    fontSize: Fonts.sm,
    fontWeight: Fonts.medium,
  },
  instruction: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  scanAreaRow: {
    flexDirection: 'row',
    height: SCAN_AREA_SIZE,
    zIndex: 1,
  },
  overlaySide: {
    flex: 1,
    backgroundColor: 'rgba(15,15,26,0.7)',
  },
  scanArea: {
    width: SCAN_AREA_SIZE,
    height: SCAN_AREA_SIZE,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: Colors.primary,
    borderWidth: 3,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 12,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 12,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 12,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 12,
  },
  scanLine: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: 2,
    backgroundColor: Colors.primary,
    top: '50%',
    ...Platform.select({
      default: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 10,
      },
      web: {},
    }),
  },
  overlayBottom: {
    paddingBottom: Platform.OS === 'ios' ? 120 : 90,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: 'rgba(15,15,26,0.7)',
    paddingTop: Spacing.xl,
  },
  rescanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rescanText: {
    color: Colors.text,
    fontSize: Fonts.base,
    fontWeight: Fonts.medium,
  },
  flashButton: {
    padding: Spacing.md,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing['2xl'],
    gap: Spacing.base,
  },
  permissionTitle: {
    fontSize: Fonts.xl,
    fontWeight: Fonts.bold,
    color: Colors.text,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: Fonts.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 22,
  },
});

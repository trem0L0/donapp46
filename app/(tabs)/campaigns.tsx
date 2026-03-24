// ============================================
// DonApp — Campaigns Management Screen (Association)
// ============================================

import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    Platform,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import CampaignCard from '../../components/CampaignCard';
import QRCodeDisplay from '../../components/QRCodeDisplay';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { Colors, Fonts, Spacing } from '../../lib/theme';
import { useCampaignStore } from '../../store/campaignStore';
import { Campaign, CreateCampaignInput } from '../../types';

export default function CampaignsScreen() {
  const {
    campaigns,
    isLoading,
    fetchCampaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
  } = useCampaignStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amounts, setAmounts] = useState('5,10,20,50');

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleCreateCampaign = async () => {
    if (!title.trim() || !description.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Veuillez remplir tous les champs obligatoires.');
      } else {
        Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires.');
      }
      return;
    }

    const suggestedAmounts = amounts
      .split(',')
      .map((a) => parseFloat(a.trim()))
      .filter((a) => !isNaN(a) && a > 0);

    const input: CreateCampaignInput = {
      title: title.trim(),
      description: description.trim(),
      suggestedAmounts: suggestedAmounts.length > 0 ? suggestedAmounts : [5, 10, 20, 50],
    };

    const result = await createCampaign(input);
    if (result) {
      setShowCreateModal(false);
      resetForm();
    }
  };

  const handleDeleteCampaign = (campaign: Campaign) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`Êtes-vous sûr de vouloir supprimer "${campaign.title}" ?`)) {
        deleteCampaign(campaign.id);
      }
    } else {
      Alert.alert(
        'Supprimer la campagne',
        `Êtes-vous sûr de vouloir supprimer "${campaign.title}" ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Supprimer',
            style: 'destructive',
            onPress: () => deleteCampaign(campaign.id),
          },
        ]
      );
    }
  };

  const handleViewQR = useCallback((campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setShowQRModal(true);
  }, []);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setAmounts('5,10,20,50');
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={campaigns}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={fetchCampaigns}
            tintColor={Colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Campagnes</Text>
              <Button
                title="Nouvelle"
                onPress={() => setShowCreateModal(true)}
                variant="primary"
                size="sm"
                icon={<Ionicons name="add" size={18} color={Colors.text} />}
              />
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <CampaignCard
            campaign={item}
            onPress={() => handleDeleteCampaign(item)}
            onViewQR={() => handleViewQR(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="megaphone-outline" size={64} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>Aucune campagne</Text>
            <Text style={styles.emptyText}>
              Créez votre première campagne de dons pour commencer à recevoir des dons.
            </Text>
            <Button
              title="Créer une campagne"
              onPress={() => setShowCreateModal(true)}
              variant="primary"
            />
          </View>
        }
      />

      {/* Create Campaign Modal */}
      <Modal
        visible={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetForm();
        }}
        title="Nouvelle campagne"
      >
        <Input
          label="Titre de la campagne"
          value={title}
          onChangeText={setTitle}
          required
          testID="campaign-title-input"
        />
        <Input
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          required
          testID="campaign-description-input"
        />
        <Input
          label="Montants suggérés (séparés par des virgules)"
          value={amounts}
          onChangeText={setAmounts}
          keyboardType="numeric"
          hint="Ex: 5,10,20,50"
          testID="campaign-amounts-input"
        />
        <Button
          title="Créer la campagne"
          onPress={handleCreateCampaign}
          variant="primary"
          fullWidth
          loading={isLoading}
          style={{ marginTop: Spacing.md }}
          testID="create-campaign-button"
        />
      </Modal>

      {/* QR Code Modal */}
      <Modal
        visible={showQRModal}
        onClose={() => setShowQRModal(false)}
        title="QR Code"
      >
        {selectedCampaign && (
          <View style={styles.qrModalContent}>
            <QRCodeDisplay
              data={{
                associationId: selectedCampaign.associationId,
                campaignId: selectedCampaign.id,
                amounts: selectedCampaign.suggestedAmounts,
              }}
              title={selectedCampaign.title}
              size={220}
            />
            <Text style={styles.qrHint}>
              Imprimez ou partagez ce QR code pour recevoir des dons
            </Text>
          </View>
        )}
      </Modal>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: Fonts['2xl'],
    fontWeight: Fonts.extrabold,
    color: Colors.text,
  },
  emptyContainer: {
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
    marginBottom: Spacing.md,
  },
  qrModalContent: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  qrHint: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.lg,
    lineHeight: 20,
  },
});

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import api from '../services/api';

interface Milestone {
  id: string;
  description: string;
  amount: number;
  status: string;
  created_at: string;
  approved_at?: string;
}

interface EscrowStatusProps {
  escrowId: string;
  isClient: boolean;
  onRefresh?: () => void;
}

export default function EscrowStatus({ escrowId, isClient, onRefresh }: EscrowStatusProps) {
  const [escrowData, setEscrowData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    loadEscrowStatus();
    // Poll for updates every 10 seconds
    const interval = setInterval(loadEscrowStatus, 10000);
    return () => clearInterval(interval);
  }, [escrowId]);

  const loadEscrowStatus = async () => {
    try {
      const response = await api.get(`/api/escrow/${escrowId}`);
      setEscrowData(response.data);
      onRefresh?.();
    } catch (error) {
      console.error('Failed to load escrow:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveMilestone = async (milestoneId: string) => {
    setActionLoading(milestoneId);

    try {
      await api.post(`/api/escrow/${escrowId}/approve-milestone`, {
        milestone_id: milestoneId,
      });
      Alert.alert('Успех', 'Milestone одобрен!');
      await loadEscrowStatus();
    } catch (error: any) {
      Alert.alert('Ошибка', error.response?.data?.detail || 'Не удалось одобрить');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReleaseEscrow = () => {
    Alert.alert(
      'Выпустить средства?',
      'Средства будут переведены фрилансеру. Это действие нельзя отменить.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Выпустить',
          style: 'destructive',
          onPress: async () => {
            setActionLoading('release');
            try {
              await api.post(`/api/escrow/${escrowId}/release`);
              Alert.alert('Успех', 'Средства выпущены фрилансеру!');
              await loadEscrowStatus();
            } catch (error: any) {
              Alert.alert('Ошибка', error.response?.data?.detail || 'Не удалось выпустить');
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!escrowData) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.error} />
        <Text style={styles.errorText}>Не удалось загрузить escrow</Text>
      </View>
    );
  }

  const statusColors: Record<string, string> = {
    pending_funding: Colors.warning,
    funded: Colors.success,
    pending_approval: Colors.info,
    approved: Colors.success,
    disputed: Colors.error,
    released: Colors.primary,
  };

  const statusText: Record<string, string> = {
    pending_funding: 'Ожидание оплаты',
    funded: 'Оплачено',
    pending_approval: 'На проверке',
    approved: 'Одобрено',
    disputed: 'Спор',
    released: 'Выпущено',
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="shield-checkmark" size={32} color={Colors.primary} />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Escrow</Text>
            <Text style={styles.headerSubtitle}>Безопасная сделка</Text>
          </View>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: statusColors[escrowData.status] || Colors.textSecondary },
          ]}
        >
          <Text style={styles.statusText}>{statusText[escrowData.status] || escrowData.status}</Text>
        </View>
      </View>

      <View style={styles.amountCard}>
        <View style={styles.amountRow}>
          <Text style={styles.amountLabel}>Общая сумма:</Text>
          <Text style={styles.amountValue}>
            {escrowData.total_amount.toLocaleString()} {escrowData.currency}
          </Text>
        </View>
        <View style={styles.amountRow}>
          <Text style={styles.amountLabel}>Оплачено:</Text>
          <Text style={[styles.amountValue, { color: Colors.success }]}>
            {escrowData.funded_amount.toLocaleString()} {escrowData.currency}
          </Text>
        </View>
        {escrowData.released_amount > 0 && (
          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Выпущено:</Text>
            <Text style={[styles.amountValue, { color: Colors.info }]}>
              {escrowData.released_amount.toLocaleString()} {escrowData.currency}
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.sectionTitle}>Milestones</Text>
      <FlatList
        data={escrowData.milestones}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item }: { item: Milestone }) => (
          <View style={styles.milestoneCard}>
            <View style={styles.milestoneHeader}>
              <View style={styles.milestoneLeft}>
                <Ionicons
                  name={item.status === 'approved' ? 'checkmark-circle' : 'ellipse-outline'}
                  size={24}
                  color={item.status === 'approved' ? Colors.success : Colors.textSecondary}
                />
                <View style={styles.milestoneInfo}>
                  <Text style={styles.milestoneDescription}>{item.description}</Text>
                  <Text style={styles.milestoneAmount}>
                    {item.amount.toLocaleString()} {escrowData.currency}
                  </Text>
                </View>
              </View>
            </View>

            {isClient && item.status === 'pending_approval' && (
              <TouchableOpacity
                style={styles.approveButton}
                onPress={() => handleApproveMilestone(item.id)}
                disabled={actionLoading === item.id}
              >
                {actionLoading === item.id ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={20} color={Colors.white} />
                    <Text style={styles.approveButtonText}>Одобрить</Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            {item.status === 'approved' && (
              <View style={styles.approvedBadge}>
                <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                <Text style={styles.approvedText}>Одобрено</Text>
              </View>
            )}
          </View>
        )}
      />

      {isClient &&
        escrowData.status === 'approved' &&
        escrowData.funded_amount >= escrowData.total_amount && (
          <TouchableOpacity
            style={styles.releaseButton}
            onPress={handleReleaseEscrow}
            disabled={actionLoading === 'release'}
          >
            {actionLoading === 'release' ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Ionicons name="send" size={20} color={Colors.white} />
                <Text style={styles.releaseButtonText}>Выпустить средства фрилансеру</Text>
              </>
            )}
          </TouchableOpacity>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  loadingContainer: {
    padding: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    padding: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: Colors.error,
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: {
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  amountCard: {
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  amountLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  amountValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  milestoneCard: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  milestoneHeader: {
    marginBottom: 8,
  },
  milestoneLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  milestoneInfo: {
    marginLeft: 12,
    flex: 1,
  },
  milestoneDescription: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: 4,
  },
  milestoneAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  approveButton: {
    flexDirection: 'row',
    backgroundColor: Colors.success,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  approveButtonText: {
    color: Colors.white,
    fontWeight: '600',
    marginLeft: 4,
  },
  approvedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  approvedText: {
    color: Colors.success,
    fontWeight: '600',
    marginLeft: 4,
  },
  releaseButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  releaseButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
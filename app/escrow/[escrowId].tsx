import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface Milestone {
  id: string;
  description: string;
  amount: number;
  status: string;
  approved_at?: string;
}

interface EscrowData {
  escrow_id: string;
  project_id: string;
  client_id: string;
  freelancer_id: string;
  total_amount: number;
  funded_amount: number;
  released_amount: number;
  currency: string;
  status: string;
  milestones: Milestone[];
  description: string;
}

export default function EscrowDetailScreen() {
  const { escrowId } = useLocalSearchParams<{ escrowId: string }>();
  const [escrow, setEscrow] = useState<EscrowData | null>(null);
  const [loading, setLoading] = useState(true);
  const [releasing, setReleasing] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  const isClient = user?._id === escrow?.client_id;

  useEffect(() => {
    loadEscrow();
  }, [escrowId]);

  const loadEscrow = async () => {
    try {
      const response = await api.get(`/api/escrow/${escrowId}`);
      setEscrow(response.data);
    } catch (error) {
      console.error('Error loading escrow:', error);
      Alert.alert('Ошибка', 'Не удалось загрузить данные escrow');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveMilestone = async (milestoneId: string) => {
    Alert.alert(
      'Подтвердить этап?',
      'Вы уверены, что работа по этому этапу выполнена качественно?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Подтвердить',
          onPress: async () => {
            try {
              await api.post(`/api/escrow/${escrowId}/approve-milestone`, null, {
                params: { milestone_id: milestoneId },
              });
              Alert.alert('Успех', 'Этап подтверждён');
              loadEscrow();
            } catch (error: any) {
              Alert.alert('Ошибка', error.response?.data?.detail || 'Не удалось подтвердить этап');
            }
          },
        },
      ]
    );
  };

  const handleReleaseEscrow = async () => {
    Alert.alert(
      'Выплатить средства?',
      `Вы подтверждаете перевод ${escrow?.total_amount.toLocaleString()} ${escrow?.currency} фрилансеру?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Выплатить',
          style: 'destructive',
          onPress: async () => {
            setReleasing(true);
            try {
              const response = await api.post(`/api/escrow/${escrowId}/release`);
              Alert.alert(
                'Успех',
                response.data.is_mock
                  ? 'Средства успешно выплачены! (Тестовый режим)'
                  : 'Средства успешно переведены фрилансеру!'
              );
              loadEscrow();
            } catch (error: any) {
              Alert.alert('Ошибка', error.response?.data?.detail || 'Не удалось выплатить средства');
            } finally {
              setReleasing(false);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'funded':
        return Colors.info;
      case 'approved':
        return Colors.warning;
      case 'released':
        return Colors.success;
      case 'pending_funding':
        return Colors.textSecondary;
      default:
        return Colors.textSecondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending_funding':
        return 'Ожидает финансирования';
      case 'funded':
        return 'Профинансирован';
      case 'pending_approval':
        return 'Ожидает подтверждения';
      case 'approved':
        return 'Подтверждён';
      case 'released':
        return 'Средства выплачены';
      case 'disputed':
        return 'Спор';
      case 'refunded':
        return 'Возврат';
      default:
        return status;
    }
  };

  const getMilestoneStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <Ionicons name="checkmark-circle" size={24} color={Colors.success} />;
      case 'pending_approval':
        return <Ionicons name="time" size={24} color={Colors.warning} />;
      default:
        return <Ionicons name="ellipse-outline" size={24} color={Colors.textSecondary} />;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!escrow) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Escrow не найден</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Назад</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const allMilestonesApproved = escrow.milestones.every((m) => m.status === 'approved');
  const canRelease = isClient && escrow.status === 'approved' && allMilestonesApproved;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBackButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Escrow</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Status Card */}
        <View style={styles.card}>
          <View style={styles.statusRow}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(escrow.status) }]}>
              <Text style={styles.statusText}>{getStatusText(escrow.status)}</Text>
            </View>
          </View>

          <View style={styles.amountSection}>
            <Text style={styles.amountLabel}>Общая сумма</Text>
            <Text style={styles.amountValue}>
              {escrow.total_amount.toLocaleString()} {escrow.currency}
            </Text>
          </View>

          <View style={styles.progressRow}>
            <View style={styles.progressItem}>
              <Text style={styles.progressLabel}>Профинансировано</Text>
              <Text style={styles.progressValue}>
                {escrow.funded_amount.toLocaleString()} {escrow.currency}
              </Text>
            </View>
            <View style={styles.progressItem}>
              <Text style={styles.progressLabel}>Выплачено</Text>
              <Text style={styles.progressValue}>
                {escrow.released_amount.toLocaleString()} {escrow.currency}
              </Text>
            </View>
          </View>
        </View>

        {/* Description */}
        {escrow.description && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Описание</Text>
            <Text style={styles.description}>{escrow.description}</Text>
          </View>
        )}

        {/* Milestones */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Этапы работы</Text>
          {escrow.milestones.map((milestone, index) => (
            <View key={milestone.id} style={styles.milestoneCard}>
              <View style={styles.milestoneHeader}>
                {getMilestoneStatusIcon(milestone.status)}
                <View style={styles.milestoneInfo}>
                  <Text style={styles.milestoneDescription}>{milestone.description}</Text>
                  <Text style={styles.milestoneAmount}>
                    {milestone.amount.toLocaleString()} {escrow.currency}
                  </Text>
                </View>
              </View>
              {isClient && milestone.status === 'pending_approval' && (
                <TouchableOpacity
                  style={styles.approveButton}
                  onPress={() => handleApproveMilestone(milestone.id)}
                >
                  <Ionicons name="checkmark" size={20} color={Colors.white} />
                  <Text style={styles.approveButtonText}>Подтвердить</Text>
                </TouchableOpacity>
              )}
              {milestone.status === 'approved' && milestone.approved_at && (
                <Text style={styles.approvedDate}>
                  Подтверждён: {new Date(milestone.approved_at).toLocaleDateString('ru-RU')}
                </Text>
              )}
            </View>
          ))}
        </View>

        {/* Release Button */}
        {canRelease && (
          <View style={styles.card}>
            <View style={styles.releaseInfo}>
              <Ionicons name="information-circle" size={20} color={Colors.info} />
              <Text style={styles.releaseInfoText}>
                Все этапы подтверждены. Вы можете выплатить средства фрилансеру.
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.releaseButton, releasing && styles.releaseButtonDisabled]}
              onPress={handleReleaseEscrow}
              disabled={releasing}
            >
              {releasing ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <>
                  <Ionicons name="wallet" size={24} color={Colors.white} />
                  <Text style={styles.releaseButtonText}>
                    Выплатить {escrow.total_amount.toLocaleString()} {escrow.currency}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {escrow.status === 'released' && (
          <View style={styles.completedCard}>
            <Ionicons name="checkmark-circle" size={48} color={Colors.success} />
            <Text style={styles.completedTitle}>Проект завершён!</Text>
            <Text style={styles.completedSubtitle}>
              Средства успешно переведены фрилансеру
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerBackButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 18,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: Colors.primary,
    borderRadius: 8,
  },
  backButtonText: {
    color: Colors.white,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  amountSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  amountLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  progressItem: {
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  progressValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 22,
  },
  milestoneCard: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  milestoneHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  milestoneInfo: {
    flex: 1,
    marginLeft: 12,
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
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.success,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  approveButtonText: {
    color: Colors.white,
    fontWeight: '600',
    marginLeft: 8,
  },
  approvedDate: {
    fontSize: 12,
    color: Colors.success,
    marginTop: 8,
    marginLeft: 36,
  },
  releaseInfo: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  releaseInfoText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  releaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.success,
    paddingVertical: 16,
    borderRadius: 12,
  },
  releaseButtonDisabled: {
    opacity: 0.6,
  },
  releaseButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  completedCard: {
    backgroundColor: Colors.white,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  completedTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.success,
    marginTop: 12,
  },
  completedSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
});

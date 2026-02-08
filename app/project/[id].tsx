import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, CategoryColors } from '../../constants/Colors';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';
import { pluralizeProjects } from '../../utils/pluralize';

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);
  const [bids, setBids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [bidModalVisible, setBidModalVisible] = useState(false);
  
  // Bid form fields - short term
  const [bidAmount, setBidAmount] = useState('');
  const [bidProposal, setBidProposal] = useState('');
  const [bidDays, setBidDays] = useState('');
  
  // Bid form fields - long term
  const [expectedSalary, setExpectedSalary] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  
  const router = useRouter();
  const { user } = useAuth();
  const isClient = user?.role === 'client';
  const isOwner = project?.client_id === user?._id;
  const isLongTerm = project?.project_type === 'long_term';

  useEffect(() => {
    loadProject();
    if (isClient) {
      loadBids();
    }
  }, [id]);

  const loadProject = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/projects/${id}`);
      setProject(response.data);
    } catch (error) {
      console.error('Error loading project:', error);
      Alert.alert('Ошибка', 'Не удалось загрузить проект');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const loadBids = async () => {
    try {
      const response = await api.get(`/api/projects/${id}/bids`);
      setBids(response.data);
    } catch (error: any) {
      // 403 is expected for non-owners, silently ignore
      if (error.response?.status !== 403) {
        console.error('Error loading bids:', error);
      }
    }
  };

  const handleSubmitBid = async () => {
    if (isLongTerm) {
      if (!expectedSalary || !bidProposal) {
        Alert.alert('Ошибка', 'Заполните все поля');
        return;
      }
    } else {
      if (!bidAmount || !bidProposal || !bidDays) {
        Alert.alert('Ошибка', 'Заполните все поля');
        return;
      }
    }

    setSubmitting(true);
    try {
      const bidData: any = {
        project_id: id,
        proposal: bidProposal,
        currency: 'KGS',
      };

      if (isLongTerm) {
        bidData.expected_salary = parseFloat(expectedSalary);
      } else {
        bidData.amount = parseFloat(bidAmount);
        bidData.delivery_time_days = parseInt(bidDays);
      }
      
      await api.post('/api/bids', bidData);
      
      Alert.alert('Успех', 'Отклик отправлен!');
      setBidModalVisible(false);
      router.back();
    } catch (error: any) {
      Alert.alert('Ошибка', error.response?.data?.detail || 'Не удалось отправить отклик');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptBid = async (bidId: string) => {
    Alert.alert(
      'Принять отклик?',
      'Средства будут заморожены в escrow',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Принять',
          onPress: async () => {
            try {
              await api.put(`/api/bids/${bidId}/accept`);
              Alert.alert('Успех', 'Отклик принят, escrow создан');
              loadProject();
              loadBids();
            } catch (error: any) {
              Alert.alert('Ошибка', error.response?.data?.detail || 'Не удалось принять отклик');
            }
          },
        },
      ]
    );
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Детали проекта</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.categoryBadge, { backgroundColor: CategoryColors[project?.category] || Colors.textSecondary }]}>
              <Text style={styles.categoryText}>{project?.category || 'Другое'}</Text>
            </View>
            {isLongTerm && (
              <View style={styles.longTermBadge}>
                <Ionicons name="calendar" size={12} color={Colors.white} />
                <Text style={styles.longTermText}>Долгосрочный</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{project?.title}</Text>
          
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="wallet" size={20} color={Colors.primary} />
              <Text style={styles.metaText}>
                {isLongTerm 
                  ? `${(project?.monthly_salary || 0).toLocaleString()} ${project?.currency}/мес`
                  : `${(project?.budget_min || 0).toLocaleString()} - ${(project?.budget_max || 0).toLocaleString()} ${project?.currency}`
                }
              </Text>
            </View>
            
            <View style={styles.metaItem}>
              <Ionicons name="people" size={20} color={Colors.textSecondary} />
              <Text style={styles.metaText}>{project.bids_count} откликов</Text>
            </View>
          </View>

          {project.deadline && (
            <View style={styles.metaItem}>
              <Ionicons name="calendar" size={20} color={Colors.textSecondary} />
              <Text style={styles.metaText}>
                Дедлайн: {format(new Date(project.deadline), 'dd.MM.yyyy')}
              </Text>
            </View>
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Описание</Text>
          <Text style={styles.description}>{project.description}</Text>

          {project.skills_required && project.skills_required.length > 0 && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Требуемые навыки</Text>
              <View style={styles.skillsContainer}>
                {project.skills_required.map((skill: string, index: number) => (
                  <View key={index} style={styles.skillBadge}>
                    <Text style={styles.skillText}>{skill}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Информация о заказчике */}
          {project.client && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Заказчик</Text>
              <TouchableOpacity 
                style={styles.clientCard}
                onPress={() => router.push({
                  pathname: '/user/[userId]',
                  params: { userId: project.client.id }
                })}
              >
                <View style={styles.clientAvatar}>
                  <Ionicons name="person" size={24} color={Colors.white} />
                </View>
                <View style={styles.clientInfo}>
                  <Text style={styles.clientName}>{project.client.full_name}</Text>
                  <View style={styles.clientStats}>
                    {project.client.rating > 0 && (
                      <View style={styles.clientStatItem}>
                        <Ionicons name="star" size={14} color={Colors.secondary} />
                        <Text style={styles.clientStatText}>{project.client.rating.toFixed(1)}</Text>
                      </View>
                    )}
                    <View style={styles.clientStatItem}>
                      <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                      <Text style={styles.clientStatText}>{pluralizeProjects(project.client.projects_completed || 0)}</Text>
                    </View>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </>
          )}
        </View>

        {isOwner && bids.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Отклики ({bids.length})</Text>
            {bids.map((bid) => (
              <View key={bid._id} style={styles.bidCard}>
                <TouchableOpacity 
                  style={styles.bidFreelancerRow}
                  onPress={() => router.push({
                    pathname: '/user/[userId]',
                    params: { userId: bid.freelancer_id }
                  })}
                >
                  <View style={styles.bidAvatar}>
                    <Ionicons name="person" size={16} color={Colors.white} />
                  </View>
                  <Text style={styles.bidFreelancerName}>{bid.freelancer_name || 'Фрилансер'}</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
                </TouchableOpacity>
                <View style={styles.bidHeader}>
                  <Text style={styles.bidAmount}>{bid.amount.toLocaleString()} {bid.currency}</Text>
                  <Text style={styles.bidDays}>{bid.delivery_time_days} дней</Text>
                </View>
                <Text style={styles.bidProposal}>{bid.proposal}</Text>
                {bid.status === 'pending' && project.status === 'open' && (
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => handleAcceptBid(bid._id)}
                  >
                    <Text style={styles.acceptButtonText}>Принять</Text>
                  </TouchableOpacity>
                )}
                {bid.status === 'accepted' && (
                  <>
                    <View style={styles.acceptedBadge}>
                      <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                      <Text style={styles.acceptedText}>Принят</Text>
                    </View>
                    <View style={styles.bidActions}>
                      <TouchableOpacity
                        style={styles.chatButton}
                        onPress={() => router.push({
                          pathname: '/chat/[userId]',
                          params: {
                            userId: bid.freelancer_id,
                            userName: bid.freelancer_name || 'Фрилансер',
                          }
                        })}
                      >
                        <Ionicons name="chatbubble-outline" size={16} color={Colors.primary} />
                        <Text style={styles.chatButtonText}>Написать</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.payButton}
                        onPress={() => router.push({
                          pathname: '/payment/[projectId]',
                          params: {
                            projectId: id,
                            amount: bid.amount.toString(),
                            freelancerId: bid.freelancer_id,
                          }
                        })}
                      >
                        <Ionicons name="wallet-outline" size={16} color={Colors.white} />
                        <Text style={styles.payButtonText}>Оплатить</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {!isClient && project.status === 'open' && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.bidButton}
            onPress={() => setBidModalVisible(true)}
          >
            <Text style={styles.bidButtonText}>Откликнуться</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal
        visible={bidModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setBidModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
          >
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                onPress={() => setBidModalVisible(false)}
                style={styles.closeButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={28} color={Colors.text} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Ваш отклик</Text>
              <View style={{ width: 44 }} />
            </View>

            <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
              {/* Тип проекта - информация */}
              <View style={styles.projectTypeInfo}>
                <Ionicons 
                  name={isLongTerm ? "calendar" : "flash"} 
                  size={20} 
                  color={Colors.primary} 
                />
                <Text style={styles.projectTypeText}>
                  {isLongTerm ? 'Долгосрочный проект (ежемесячная оплата)' : 'Краткосрочный проект (фиксированная цена)'}
                </Text>
              </View>

              {isLongTerm ? (
                <>
                  <Text style={styles.label}>Ожидаемая зарплата в месяц (KGS)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Например: 80000"
                    value={expectedSalary}
                    onChangeText={setExpectedSalary}
                    keyboardType="numeric"
                  />
                </>
              ) : (
                <>
                  <Text style={styles.label}>Стоимость (KGS)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Например: 50000"
                    value={bidAmount}
                    onChangeText={setBidAmount}
                    keyboardType="numeric"
                  />

                  <Text style={styles.label}>Срок выполнения (дней)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Например: 14"
                    value={bidDays}
                    onChangeText={setBidDays}
                    keyboardType="numeric"
                  />
                </>
              )}

              <Text style={styles.label}>Предложение</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Опишите как вы выполните этот проект..."
                value={bidProposal}
                onChangeText={setBidProposal}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />

              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                onPress={handleSubmitBid}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.submitButtonText}>Отправить отклик</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setBidModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Отмена</Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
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
  backButton: {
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
  content: {
    flex: 1,
  },
  card: {
    backgroundColor: Colors.white,
    padding: 16,
    marginBottom: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  categoryText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  longTermBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  longTermText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    marginBottom: 8,
  },
  metaText: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: 6,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  skillBadge: {
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  skillText: {
    fontSize: 14,
    color: Colors.text,
  },
  clientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 12,
  },
  clientAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clientInfo: {
    flex: 1,
    marginLeft: 12,
  },
  clientName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  clientStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clientStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  clientStatText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  bidCard: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  bidFreelancerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  bidAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  bidFreelancerName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  bidHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  bidAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  bidDays: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  bidProposal: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
    marginBottom: 12,
  },
  acceptButton: {
    backgroundColor: Colors.success,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: Colors.white,
    fontWeight: '600',
  },
  acceptedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  acceptedText: {
    color: Colors.success,
    marginLeft: 4,
    fontWeight: '600',
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  chatButtonText: {
    color: Colors.primary,
    marginLeft: 4,
    fontWeight: '600',
  },
  bidActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.success,
  },
  payButtonText: {
    color: Colors.white,
    marginLeft: 4,
    fontWeight: '600',
  },
  footer: {
    backgroundColor: Colors.white,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  bidButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  bidButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: Colors.background,
  },
  textArea: {
    height: 120,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  projectTypeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  projectTypeText: {
    marginLeft: 8,
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
});
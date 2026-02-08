import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

interface Transaction {
  id: string;
  type: 'topup' | 'withdraw' | 'payment' | 'escrow';
  amount: number;
  currency: string;
  status: string;
  description: string;
  created_at: string;
}

export default function WalletScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [topUpModalVisible, setTopUpModalVisible] = useState(false);
  const [withdrawModalVisible, setWithdrawModalVisible] = useState(false);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [localTransactions, setLocalTransactions] = useState<Transaction[]>([]);

  // Balance state
  const [balance, setBalance] = useState({
    available: 0,
    pending: 0,
    escrow: 0,
  });

  const loadTransactions = useCallback(async () => {
    try {
      const response = await api.get('/api/payments/my-payments');
      // Map API transactions to local format
      const apiTransactions = response.data.map((t: any) => ({
        id: t.transaction_id,
        type: 'payment',
        amount: t.amount,
        currency: t.currency || 'KGS',
        status: t.status,
        description: t.description,
        created_at: t.created_at,
      }));
      
      // Combine with local transactions
      const allTransactions = [...localTransactions.filter(lt => lt.type === 'topup' || lt.type === 'withdraw'), ...apiTransactions];
      allTransactions.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  }, [localTransactions]);

  useEffect(() => {
    loadTransactions();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadTransactions();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleTopUp = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Ошибка', 'Введите корректную сумму');
      return;
    }

    setLoading(true);
    const amountValue = parseFloat(amount);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      
      // Create local transaction
      const newTransaction: Transaction = {
        id: `topup_${Date.now()}`,
        type: 'topup',
        amount: amountValue,
        currency: 'KGS',
        status: 'completed',
        description: 'Пополнение баланса',
        created_at: new Date().toISOString(),
      };
      
      setLocalTransactions(prev => [newTransaction, ...prev]);
      setBalance(prev => ({
        ...prev,
        available: prev.available + amountValue,
      }));
      
      Alert.alert(
        'Успешно!',
        `Баланс пополнен на ${amountValue.toLocaleString()} KGS\n\n(Тестовый режим)`,
        [{ text: 'OK' }]
      );
      
      setAmount('');
      setTopUpModalVisible(false);
    }, 1500);
  };

  const handleWithdraw = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Ошибка', 'Введите корректную сумму');
      return;
    }

    const amountValue = parseFloat(amount);
    
    if (amountValue > balance.available) {
      Alert.alert('Ошибка', 'Недостаточно средств на балансе');
      return;
    }

    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      
      // Create local transaction
      const newTransaction: Transaction = {
        id: `withdraw_${Date.now()}`,
        type: 'withdraw',
        amount: amountValue,
        currency: 'KGS',
        status: 'pending',
        description: 'Вывод средств',
        created_at: new Date().toISOString(),
      };
      
      setLocalTransactions(prev => [newTransaction, ...prev]);
      setBalance(prev => ({
        ...prev,
        available: prev.available - amountValue,
        pending: prev.pending + amountValue,
      }));
      
      Alert.alert(
        'Заявка создана!',
        `Заявка на вывод ${amountValue.toLocaleString()} KGS создана\n\n(Тестовый режим)`,
        [{ text: 'OK' }]
      );
      
      setAmount('');
      setWithdrawModalVisible(false);
    }, 1500);
  };

  const quickAmounts = [500, 1000, 5000, 10000];

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'topup':
        return <Ionicons name="add-circle" size={24} color={Colors.success} />;
      case 'withdraw':
        return <Ionicons name="arrow-up-circle" size={24} color={Colors.primary} />;
      case 'payment':
        return <Ionicons name="cart" size={24} color={Colors.warning} />;
      case 'escrow':
        return <Ionicons name="lock-closed" size={24} color={Colors.info} />;
      default:
        return <Ionicons name="cash" size={24} color={Colors.textSecondary} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return Colors.success;
      case 'pending':
        return Colors.warning;
      case 'failed':
        return Colors.error;
      default:
        return Colors.textSecondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Выполнено';
      case 'pending':
        return 'В обработке';
      case 'failed':
        return 'Ошибка';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionCard}>
      <View style={styles.transactionLeft}>
        {getTransactionIcon(item.type)}
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionDescription}>{item.description}</Text>
          <Text style={styles.transactionDate}>{formatDate(item.created_at)}</Text>
        </View>
      </View>
      <View style={styles.transactionRight}>
        <Text style={[
          styles.transactionAmount,
          item.type === 'topup' ? styles.positiveAmount : styles.negativeAmount
        ]}>
          {item.type === 'topup' ? '+' : '-'}{item.amount.toLocaleString()} {item.currency}
        </Text>
        <Text style={[styles.transactionStatus, { color: getStatusColor(item.status) }]}>
          {getStatusText(item.status)}
        </Text>
      </View>
    </View>
  );

  const renderAmountModal = (
    isVisible: boolean,
    onClose: () => void,
    onSubmit: () => void,
    title: string,
    buttonText: string,
    buttonColor: string
  ) => (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.inputLabel}>Сумма (KGS)</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholderTextColor={Colors.textSecondary}
            />

            <Text style={styles.quickAmountsLabel}>Быстрый выбор</Text>
            <View style={styles.quickAmountsContainer}>
              {quickAmounts.map((quickAmount) => (
                <TouchableOpacity
                  key={quickAmount}
                  style={styles.quickAmountButton}
                  onPress={() => setAmount(quickAmount.toString())}
                >
                  <Text style={styles.quickAmountText}>{quickAmount.toLocaleString()}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                { backgroundColor: buttonColor },
                loading && styles.submitButtonDisabled,
              ]}
              onPress={onSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.submitButtonText}>{buttonText}</Text>
              )}
            </TouchableOpacity>

            <View style={styles.infoNote}>
              <Ionicons name="information-circle-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.infoNoteText}>
                Это тестовый режим. Реальные транзакции требуют настройки API ключей Paybox.money
              </Text>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Доступный баланс</Text>
          <Text style={styles.balanceAmount}>
            {balance.available.toLocaleString()} <Text style={styles.currency}>KGS</Text>
          </Text>
          
          <View style={styles.balanceDetails}>
            <View style={styles.balanceItem}>
              <Ionicons name="time-outline" size={16} color={Colors.warning} />
              <Text style={styles.balanceItemLabel}>В ожидании</Text>
              <Text style={styles.balanceItemValue}>{balance.pending.toLocaleString()} KGS</Text>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceItem}>
              <Ionicons name="lock-closed-outline" size={16} color={Colors.info} />
              <Text style={styles.balanceItemLabel}>В escrow</Text>
              <Text style={styles.balanceItemValue}>{balance.escrow.toLocaleString()} KGS</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setTopUpModalVisible(true)}
          >
            <View style={[styles.actionIcon, { backgroundColor: Colors.success + '20' }]}>
              <Ionicons name="add" size={24} color={Colors.success} />
            </View>
            <Text style={styles.actionLabel}>Пополнить</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setWithdrawModalVisible(true)}
          >
            <View style={[styles.actionIcon, { backgroundColor: Colors.primary + '20' }]}>
              <Ionicons name="arrow-up" size={24} color={Colors.primary} />
            </View>
            <Text style={styles.actionLabel}>Вывести</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.info + '20' }]}>
              <Ionicons name="time" size={24} color={Colors.info} />
            </View>
            <Text style={styles.actionLabel}>История</Text>
          </TouchableOpacity>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Ionicons name="shield-checkmark" size={24} color={Colors.success} />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Безопасные платежи</Text>
            <Text style={styles.infoText}>
              Все платежи защищены escrow-системой. Средства переводятся исполнителю только после
              подтверждения выполнения работы.
            </Text>
          </View>
        </View>

        {/* Transaction History */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Последние операции</Text>
          
          {localTransactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={64} color={Colors.textSecondary} />
              <Text style={styles.emptyTitle}>Нет транзакций</Text>
              <Text style={styles.emptySubtitle}>История ваших платежей появится здесь</Text>
            </View>
          ) : (
            <FlatList
              data={localTransactions}
              renderItem={renderTransaction}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          )}
        </View>
      </ScrollView>

      {/* Top Up Modal */}
      {renderAmountModal(
        topUpModalVisible,
        () => {
          setTopUpModalVisible(false);
          setAmount('');
        },
        handleTopUp,
        'Пополнение баланса',
        'Пополнить',
        Colors.success
      )}

      {/* Withdraw Modal */}
      {renderAmountModal(
        withdrawModalVisible,
        () => {
          setWithdrawModalVisible(false);
          setAmount('');
        },
        handleWithdraw,
        'Вывод средств',
        'Вывести',
        Colors.primary
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  balanceCard: {
    backgroundColor: Colors.primary,
    margin: 16,
    padding: 24,
    borderRadius: 16,
  },
  balanceLabel: {
    fontSize: 14,
    color: Colors.white + 'CC',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 20,
  },
  currency: {
    fontSize: 20,
    fontWeight: 'normal',
  },
  balanceDetails: {
    flexDirection: 'row',
    backgroundColor: Colors.white + '15',
    borderRadius: 12,
    padding: 12,
  },
  balanceItem: {
    flex: 1,
    alignItems: 'center',
  },
  balanceDivider: {
    width: 1,
    backgroundColor: Colors.white + '30',
  },
  balanceItemLabel: {
    fontSize: 12,
    color: Colors.white + 'AA',
    marginTop: 4,
  },
  balanceItemValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.white,
    marginTop: 2,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  actionButton: {
    alignItems: 'center',
    marginHorizontal: 16,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '500',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  historySection: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.white,
    borderRadius: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionInfo: {
    marginLeft: 12,
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
  },
  transactionDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  positiveAmount: {
    color: Colors.success,
  },
  negativeAmount: {
    color: Colors.text,
  },
  transactionStatus: {
    fontSize: 12,
    marginTop: 4,
  },
  separator: {
    height: 8,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  modalContent: {
    padding: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  amountInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    backgroundColor: Colors.background,
  },
  quickAmountsLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  quickAmountsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  quickAmountButton: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: Colors.background,
    alignItems: 'center',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
  },
  infoNoteText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
});

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

interface PaymentFormProps {
  projectId: string;
  freelancerId: string;
  amount: number;
  escrowId?: string;
  onSuccess?: (transactionId: string) => void;
  onCancel?: () => void;
}

export default function PaymentForm({
  projectId,
  freelancerId,
  amount,
  escrowId,
  onSuccess,
  onCancel,
}: PaymentFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    return formatted.substring(0, 19);
  };

  const formatExpiryDate = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
    }
    return cleaned;
  };

  const handlePayment = async () => {
    if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
      Alert.alert('Ошибка', 'Заполните все поля карты');
      return;
    }

    if (cardNumber.replace(/\s/g, '').length < 13) {
      Alert.alert('Ошибка', 'Неверный номер карты');
      return;
    }

    setLoading(true);

    try {
      // Create payment intent
      const response = await api.post('/api/payments/create-intent', {
        user_id: user?._id || 'current_user',
        amount: amount,
        currency: 'KGS',
        payment_method: 'card',
        description: `Оплата проекта ${projectId}`,
        escrow_id: escrowId,
        metadata: {
          project_id: projectId,
          freelancer_id: freelancerId,
        },
      });

      const { transaction_id, is_mock } = response.data;

      if (is_mock) {
        // Mock payment - auto complete after 2 seconds
        setTimeout(async () => {
          try {
            const statusResponse = await api.get(`/api/payments/status/${transaction_id}`);
            if (statusResponse.data.status === 'completed') {
              Alert.alert(
                'Успех',
                'Платёж успешно проведён!\n\n(Это тестовый платёж. Замените API ключи для реальных платежей)',
                [
                  {
                    text: 'OK',
                    onPress: () => onSuccess?.(transaction_id),
                  },
                ]
              );
            }
          } catch (error) {
            console.error('Error checking payment status:', error);
          } finally {
            setLoading(false);
          }
        }, 2000);
      } else {
        // Real payment - would redirect to PayBox.money
        Alert.alert('Успех', 'Платёж создан! Перенаправление на страницу оплаты...');
        onSuccess?.(transaction_id);
        setLoading(false);
      }
    } catch (error: any) {
      setLoading(false);
      Alert.alert(
        'Ошибка',
        error.response?.data?.detail || 'Не удалось создать платёж'
      );
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Ionicons name="card" size={48} color={Colors.primary} />
        <Text style={styles.title}>Безопасная оплата</Text>
        <Text style={styles.amount}>{amount.toLocaleString()} KGS</Text>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="shield-checkmark" size={20} color={Colors.success} />
        <Text style={styles.infoText}>
          Платёж защищён escrow-системой. Средства будут переведены фрилансеру после завершения проекта.
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Имя держателя карты</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="person-outline" size={20} color={Colors.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="IVAN IVANOV"
            value={cardholderName}
            onChangeText={setCardholderName}
            autoCapitalize="characters"
            editable={!loading}
          />
        </View>

        <Text style={styles.label}>Номер карты</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="card-outline" size={20} color={Colors.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="1234 5678 9012 3456"
            value={cardNumber}
            onChangeText={(text) => setCardNumber(formatCardNumber(text))}
            keyboardType="numeric"
            maxLength={19}
            editable={!loading}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.halfInput}>
            <Text style={styles.label}>Срок действия</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="calendar-outline" size={20} color={Colors.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="MM/YY"
                value={expiryDate}
                onChangeText={(text) => setExpiryDate(formatExpiryDate(text))}
                keyboardType="numeric"
                maxLength={5}
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.halfInput}>
            <Text style={styles.label}>CVV</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color={Colors.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="123"
                value={cvv}
                onChangeText={setCvv}
                keyboardType="numeric"
                maxLength={4}
                secureTextEntry
                editable={!loading}
              />
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.payButton, loading && styles.payButtonDisabled]}
          onPress={handlePayment}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={24} color={Colors.white} />
              <Text style={styles.payButtonText}>Оплатить {amount.toLocaleString()} KGS</Text>
            </>
          )}
        </TouchableOpacity>

        {onCancel && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onCancel}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Отмена</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.securityInfo}>
        <Ionicons name="information-circle-outline" size={16} color={Colors.textSecondary} />
        <Text style={styles.securityText}>
          Ваши данные защищены и не сохраняются на сервере
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: Colors.white,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 12,
  },
  amount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.primary,
    marginTop: 8,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  form: {
    backgroundColor: Colors.white,
    padding: 16,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
    marginTop: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: Colors.background,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    marginLeft: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 1,
    marginRight: 8,
  },
  payButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  payButtonDisabled: {
    opacity: 0.6,
  },
  payButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  cancelButton: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  cancelButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
  securityInfo: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  securityText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
});
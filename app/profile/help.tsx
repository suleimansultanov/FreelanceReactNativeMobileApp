import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    question: 'Как создать проект?',
    answer: 'Нажмите кнопку "+" на главном экране, заполните форму с описанием проекта, укажите бюджет и категорию, затем опубликуйте проект. Фрилансеры смогут откликнуться на ваш проект.',
  },
  {
    question: 'Как работает система escrow?',
    answer: 'Escrow — это безопасная система платежей. Заказчик замораживает средства на платформе, и они переводятся фрилансеру только после подтверждения выполнения работы. Это защищает обе стороны.',
  },
  {
    question: 'Какую комиссию берёт платформа?',
    answer: 'Комиссия платформы составляет от 5% до 15% в зависимости от суммы проекта. Чем выше сумма, тем ниже процент комиссии.',
  },
  {
    question: 'Как вывести заработанные средства?',
    answer: 'Перейдите в раздел "Кошелёк", нажмите "Вывести" и укажите сумму. Средства будут переведены на вашу банковскую карту в течение 1-3 рабочих дней.',
  },
  {
    question: 'Что делать при споре с заказчиком/исполнителем?',
    answer: 'Свяжитесь со службой поддержки через форму ниже или по email. Наша команда поможет разрешить спор и найти справедливое решение.',
  },
  {
    question: 'Как повысить свой рейтинг?',
    answer: 'Качественно выполняйте проекты в срок, поддерживайте хорошую коммуникацию с заказчиками и получайте положительные отзывы. Чем выше ваш рейтинг, тем больше заказов вы получите.',
  },
  {
    question: 'Можно ли отменить проект?',
    answer: 'Да, проект можно отменить до начала работ. Если работа уже началась, необходимо договориться с другой стороной или обратиться в службу поддержки.',
  },
];

export default function HelpScreen() {
  const router = useRouter();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState('');

  const filteredFAQ = FAQ_DATA.filter(
    (item) =>
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = () => {
    if (!message.trim()) {
      Alert.alert('Ошибка', 'Введите сообщение');
      return;
    }
    Alert.alert(
      'Отправлено',
      'Ваше сообщение отправлено в службу поддержки. Мы ответим в течение 24 часов.',
      [{ text: 'OK', onPress: () => setMessage('') }]
    );
  };

  const handleEmail = () => {
    Linking.openURL('mailto:support@freelance.kg');
  };

  const handlePhone = () => {
    Linking.openURL('tel:+996555123456');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Помощь</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Поиск по вопросам..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={Colors.textSecondary}
          />
        </View>

        {/* Quick Contact */}
        <View style={styles.quickContact}>
          <TouchableOpacity style={styles.contactButton} onPress={handleEmail}>
            <View style={[styles.contactIcon, { backgroundColor: Colors.primary + '20' }]}>
              <Ionicons name="mail" size={24} color={Colors.primary} />
            </View>
            <Text style={styles.contactLabel}>Email</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactButton} onPress={handlePhone}>
            <View style={[styles.contactIcon, { backgroundColor: Colors.success + '20' }]}>
              <Ionicons name="call" size={24} color={Colors.success} />
            </View>
            <Text style={styles.contactLabel}>Позвонить</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactButton}>
            <View style={[styles.contactIcon, { backgroundColor: Colors.info + '20' }]}>
              <Ionicons name="chatbubbles" size={24} color={Colors.info} />
            </View>
            <Text style={styles.contactLabel}>Telegram</Text>
          </TouchableOpacity>
        </View>

        {/* FAQ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Часто задаваемые вопросы</Text>
          
          {filteredFAQ.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.faqItem}
              onPress={() => setExpandedIndex(expandedIndex === index ? null : index)}
              activeOpacity={0.7}
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{item.question}</Text>
                <Ionicons
                  name={expandedIndex === index ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={Colors.textSecondary}
                />
              </View>
              {expandedIndex === index && (
                <Text style={styles.faqAnswer}>{item.answer}</Text>
              )}
            </TouchableOpacity>
          ))}

          {filteredFAQ.length === 0 && (
            <View style={styles.noResults}>
              <Ionicons name="search" size={48} color={Colors.textSecondary} />
              <Text style={styles.noResultsText}>Ничего не найдено</Text>
            </View>
          )}
        </View>

        {/* Contact Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Не нашли ответ?</Text>
          <Text style={styles.sectionSubtitle}>Напишите нам, и мы поможем вам</Text>
          
          <TextInput
            style={styles.messageInput}
            placeholder="Опишите вашу проблему..."
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            placeholderTextColor={Colors.textSecondary}
          />

          <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
            <Ionicons name="send" size={20} color={Colors.white} />
            <Text style={styles.sendButtonText}>Отправить</Text>
          </TouchableOpacity>
        </View>

        {/* Contact Info */}
        <View style={styles.infoCard}>
          <Ionicons name="time" size={20} color={Colors.primary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Время работы поддержки</Text>
            <Text style={styles.infoText}>Пн-Пт: 9:00 - 18:00</Text>
            <Text style={styles.infoText}>Сб-Вс: 10:00 - 15:00</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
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
  content: {
    flex: 1,
    padding: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: Colors.text,
  },
  quickContact: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  contactButton: {
    alignItems: 'center',
  },
  contactIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactLabel: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '500',
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 16,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
    marginRight: 12,
  },
  faqAnswer: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginTop: 12,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  noResultsText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 12,
  },
  messageInput: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
  },
  sendButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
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
  },
});

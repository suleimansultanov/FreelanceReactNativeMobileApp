import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

export default function TermsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Условия использования</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdated}>Последнее обновление: 1 февраля 2026 г.</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Общие положения</Text>
          <Text style={styles.paragraph}>
            Добро пожаловать в Freelance KG! Настоящие Условия использования ("Условия") регулируют использование вами мобильного приложения Freelance KG и связанных с ним услуг ("Сервис").
          </Text>
          <Text style={styles.paragraph}>
            Используя наш Сервис, вы соглашаетесь с настоящими Условиями. Если вы не согласны с какой-либо частью Условий, вы не можете использовать наш Сервис.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Регистрация и аккаунт</Text>
          <Text style={styles.paragraph}>
            Для использования определённых функций Сервиса вам необходимо зарегистрировать аккаунт. При регистрации вы обязуетесь:
          </Text>
          <Text style={styles.listItem}>• Предоставить достоверную и актуальную информацию</Text>
          <Text style={styles.listItem}>• Поддерживать безопасность вашего аккаунта</Text>
          <Text style={styles.listItem}>• Не передавать данные аккаунта третьим лицам</Text>
          <Text style={styles.listItem}>• Немедленно уведомлять нас о любом несанкционированном использовании</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Услуги платформы</Text>
          <Text style={styles.paragraph}>
            Freelance KG предоставляет платформу для связи заказчиков с фрилансерами. Мы не являемся стороной договоров между заказчиками и исполнителями и не несём ответственности за качество выполненных работ.
          </Text>
          <Text style={styles.paragraph}>
            Платформа предоставляет следующие услуги:
          </Text>
          <Text style={styles.listItem}>• Размещение проектов и поиск исполнителей</Text>
          <Text style={styles.listItem}>• Система безопасных платежей (escrow)</Text>
          <Text style={styles.listItem}>• Обмен сообщениями между пользователями</Text>
          <Text style={styles.listItem}>• Система отзывов и рейтингов</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Платежи и комиссии</Text>
          <Text style={styles.paragraph}>
            Freelance KG взимает комиссию за успешно завершённые проекты. Размер комиссии составляет от 5% до 15% в зависимости от категории проекта и суммы сделки.
          </Text>
          <Text style={styles.paragraph}>
            Все платежи обрабатываются через защищённую систему escrow. Средства переводятся исполнителю только после подтверждения заказчиком выполнения работы.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Правила поведения</Text>
          <Text style={styles.paragraph}>
            Пользователи обязуются:
          </Text>
          <Text style={styles.listItem}>• Соблюдать законодательство Кыргызской Республики</Text>
          <Text style={styles.listItem}>• Не публиковать незаконный или оскорбительный контент</Text>
          <Text style={styles.listItem}>• Не использовать платформу для мошенничества</Text>
          <Text style={styles.listItem}>• Уважать права других пользователей</Text>
          <Text style={styles.listItem}>• Не обходить систему платежей платформы</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Разрешение споров</Text>
          <Text style={styles.paragraph}>
            В случае возникновения споров между заказчиком и исполнителем, стороны могут обратиться в службу поддержки Freelance KG для медиации. Мы постараемся помочь сторонам достичь справедливого решения.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Ограничение ответственности</Text>
          <Text style={styles.paragraph}>
            Freelance KG предоставляет Сервис "как есть" без каких-либо гарантий. Мы не несём ответственности за любые прямые, косвенные, случайные или последующие убытки, возникшие в результате использования Сервиса.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Изменения условий</Text>
          <Text style={styles.paragraph}>
            Мы оставляем за собой право изменять настоящие Условия в любое время. Продолжая использовать Сервис после внесения изменений, вы соглашаетесь с обновлёнными Условиями.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Контакты</Text>
          <Text style={styles.paragraph}>
            Если у вас есть вопросы относительно настоящих Условий, свяжитесь с нами:
          </Text>
          <Text style={styles.contactInfo}>Email: support@freelance.kg</Text>
          <Text style={styles.contactInfo}>Телефон: +996 XXX XXX XXX</Text>
          <Text style={styles.contactInfo}>Адрес: г. Бишкек, Кыргызстан</Text>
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
  lastUpdated: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
  },
  section: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 24,
    marginBottom: 12,
  },
  listItem: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 24,
    marginLeft: 8,
    marginBottom: 4,
  },
  contactInfo: {
    fontSize: 15,
    color: Colors.primary,
    marginBottom: 4,
  },
});

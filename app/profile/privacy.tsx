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

export default function PrivacyScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Политика конфиденциальности</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdated}>Последнее обновление: 1 февраля 2026 г.</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Введение</Text>
          <Text style={styles.paragraph}>
            Freelance KG ("мы", "нас", "наш") уважает вашу конфиденциальность и стремится защитить ваши персональные данные. Настоящая Политика конфиденциальности объясняет, как мы собираем, используем и защищаем вашу информацию.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Собираемые данные</Text>
          <Text style={styles.paragraph}>
            Мы собираем следующие типы данных:
          </Text>
          <Text style={styles.subTitle}>Данные, предоставляемые вами:</Text>
          <Text style={styles.listItem}>• Имя и контактная информация</Text>
          <Text style={styles.listItem}>• Адрес электронной почты</Text>
          <Text style={styles.listItem}>• Номер телефона</Text>
          <Text style={styles.listItem}>• Информация профиля (навыки, портфолио)</Text>
          <Text style={styles.listItem}>• Платёжная информация</Text>
          
          <Text style={styles.subTitle}>Данные, собираемые автоматически:</Text>
          <Text style={styles.listItem}>• Информация об устройстве</Text>
          <Text style={styles.listItem}>• IP-адрес</Text>
          <Text style={styles.listItem}>• Данные об использовании приложения</Text>
          <Text style={styles.listItem}>• Файлы cookie и аналогичные технологии</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Использование данных</Text>
          <Text style={styles.paragraph}>
            Мы используем собранные данные для:
          </Text>
          <Text style={styles.listItem}>• Предоставления и улучшения наших услуг</Text>
          <Text style={styles.listItem}>• Обработки платежей и транзакций</Text>
          <Text style={styles.listItem}>• Связи с вами по вопросам сервиса</Text>
          <Text style={styles.listItem}>• Отправки уведомлений и обновлений</Text>
          <Text style={styles.listItem}>• Предотвращения мошенничества</Text>
          <Text style={styles.listItem}>• Анализа использования платформы</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Передача данных третьим лицам</Text>
          <Text style={styles.paragraph}>
            Мы можем передавать ваши данные:
          </Text>
          <Text style={styles.listItem}>• Платёжным системам для обработки транзакций</Text>
          <Text style={styles.listItem}>• Поставщикам услуг, помогающим нам в работе</Text>
          <Text style={styles.listItem}>• Государственным органам по законному запросу</Text>
          <Text style={styles.paragraph}>
            Мы не продаём ваши персональные данные третьим лицам.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Защита данных</Text>
          <Text style={styles.paragraph}>
            Мы применяем современные меры безопасности для защиты ваших данных:
          </Text>
          <Text style={styles.listItem}>• Шифрование данных при передаче (SSL/TLS)</Text>
          <Text style={styles.listItem}>• Безопасное хранение паролей (хеширование)</Text>
          <Text style={styles.listItem}>• Ограниченный доступ к персональным данным</Text>
          <Text style={styles.listItem}>• Регулярный аудит безопасности</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Хранение данных</Text>
          <Text style={styles.paragraph}>
            Мы храним ваши персональные данные столько, сколько необходимо для предоставления услуг и выполнения юридических обязательств. После удаления аккаунта большинство данных удаляется в течение 30 дней.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Ваши права</Text>
          <Text style={styles.paragraph}>
            Вы имеете право:
          </Text>
          <Text style={styles.listItem}>• Получить доступ к своим данным</Text>
          <Text style={styles.listItem}>• Исправить неточные данные</Text>
          <Text style={styles.listItem}>• Удалить свои данные</Text>
          <Text style={styles.listItem}>• Ограничить обработку данных</Text>
          <Text style={styles.listItem}>• Отозвать согласие на обработку</Text>
          <Text style={styles.listItem}>• Получить копию своих данных</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Файлы cookie</Text>
          <Text style={styles.paragraph}>
            Мы используем файлы cookie и аналогичные технологии для улучшения работы приложения, анализа использования и персонализации контента. Вы можете управлять настройками cookie в настройках вашего устройства.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Дети</Text>
          <Text style={styles.paragraph}>
            Наш Сервис не предназначен для лиц младше 18 лет. Мы сознательно не собираем данные несовершеннолетних. Если вам стало известно, что ребёнок предоставил нам свои данные, свяжитесь с нами.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>10. Изменения политики</Text>
          <Text style={styles.paragraph}>
            Мы можем обновлять настоящую Политику конфиденциальности. О существенных изменениях мы уведомим вас через приложение или по электронной почте.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>11. Контакты</Text>
          <Text style={styles.paragraph}>
            По вопросам конфиденциальности обращайтесь:
          </Text>
          <Text style={styles.contactInfo}>Email: privacy@freelance.kg</Text>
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
    fontSize: 17,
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
  subTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 8,
    marginBottom: 8,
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

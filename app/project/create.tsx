import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { CATEGORIES } from '../../constants/api';
import api from '../../services/api';

type ProjectType = 'short_term' | 'long_term';

export default function CreateProjectScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>('short_term');
  
  // Short-term fields
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [durationDays, setDurationDays] = useState('');
  
  // Long-term fields
  const [monthlySalary, setMonthlySalary] = useState('');
  const [durationMonths, setDurationMonths] = useState('3');
  
  const [loading, setLoading] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  
  // AI fields
  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [aiKeywords, setAiKeywords] = useState('');
  const [aiBudget, setAiBudget] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  
  const router = useRouter();

  const handleGenerateWithAI = async () => {
    if (!category || !aiKeywords || !aiBudget) {
      Alert.alert('Ошибка', 'Заполните категорию, ключевые слова и бюджет');
      return;
    }

    setAiLoading(true);
    try {
      const response = await api.post('/api/ai/generate-description', {
        category,
        keywords: aiKeywords,
        budget: parseFloat(aiBudget),
      });

      setTitle(response.data.title);
      setDescription(response.data.description);
      setAiModalVisible(false);
      
      Alert.alert('Успех', 'Описание сгенерировано! Вы можете отредактировать его.');
    } catch (error: any) {
      console.error('AI error:', error);
      Alert.alert('Ошибка', error.response?.data?.detail || 'Не удалось сгенерировать описание');
    } finally {
      setAiLoading(false);
    }
  };

  const validateForm = () => {
    if (!title || !description || !category) {
      Alert.alert('Ошибка', 'Заполните все обязательные поля');
      return false;
    }

    if (projectType === 'short_term') {
      if (!budgetMin || !budgetMax) {
        Alert.alert('Ошибка', 'Укажите бюджет проекта');
        return false;
      }
      const minBudget = parseFloat(budgetMin);
      const maxBudget = parseFloat(budgetMax);
      if (minBudget >= maxBudget) {
        Alert.alert('Ошибка', 'Минимальный бюджет должен быть меньше максимального');
        return false;
      }
    } else {
      if (!monthlySalary) {
        Alert.alert('Ошибка', 'Укажите месячную зарплату');
        return false;
      }
      const months = parseInt(durationMonths);
      if (months < 3) {
        Alert.alert('Ошибка', 'Минимальная длительность - 3 месяца');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const projectData: any = {
        title,
        description,
        category,
        project_type: projectType,
        currency: 'KGS',
        skills_required: [],
      };

      if (projectType === 'short_term') {
        projectData.budget_min = parseFloat(budgetMin);
        projectData.budget_max = parseFloat(budgetMax);
        projectData.duration_days = durationDays ? parseInt(durationDays) : null;
      } else {
        projectData.monthly_salary = parseFloat(monthlySalary);
        projectData.duration_months = parseInt(durationMonths);
      }

      await api.post('/api/projects', projectData);

      Alert.alert('Успех', 'Проект создан!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Ошибка', error.response?.data?.detail || 'Не удалось создать проект');
    } finally {
      setLoading(false);
    }
  };

  const durationMonthsOptions = ['3', '6', '12', '24'];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Создать проект</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.aiButton}
            onPress={() => setAiModalVisible(true)}
          >
            <Ionicons name="sparkles" size={24} color={Colors.secondary} />
            <Text style={styles.aiButtonText}>Сгенерировать с помощью AI</Text>
          </TouchableOpacity>

          {/* Project Type Selector */}
          <Text style={styles.label}>Тип проекта *</Text>
          <View style={styles.typeSelector}>
            <TouchableOpacity
              style={[
                styles.typeOption,
                projectType === 'short_term' && styles.typeOptionActive,
              ]}
              onPress={() => setProjectType('short_term')}
            >
              <Ionicons 
                name="flash" 
                size={24} 
                color={projectType === 'short_term' ? Colors.white : Colors.primary} 
              />
              <Text style={[
                styles.typeOptionText,
                projectType === 'short_term' && styles.typeOptionTextActive,
              ]}>
                Краткосрочный
              </Text>
              <Text style={[
                styles.typeOptionHint,
                projectType === 'short_term' && styles.typeOptionHintActive,
              ]}>
                Разовая работа
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeOption,
                projectType === 'long_term' && styles.typeOptionActive,
              ]}
              onPress={() => setProjectType('long_term')}
            >
              <Ionicons 
                name="calendar" 
                size={24} 
                color={projectType === 'long_term' ? Colors.white : Colors.primary} 
              />
              <Text style={[
                styles.typeOptionText,
                projectType === 'long_term' && styles.typeOptionTextActive,
              ]}>
                Долгосрочный
              </Text>
              <Text style={[
                styles.typeOptionHint,
                projectType === 'long_term' && styles.typeOptionHintActive,
              ]}>
                От 3 месяцев
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Категория *</Text>
          <TouchableOpacity
            style={styles.categoryInput}
            onPress={() => setCategoryModalVisible(true)}
          >
            <Text style={[styles.categoryText, !category && styles.placeholder]}>
              {category || 'Выберите категорию'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>

          <Text style={styles.label}>Название проекта *</Text>
          <TextInput
            style={styles.input}
            placeholder="Краткое название проекта"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />

          <Text style={styles.label}>Описание проекта *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Подробно опишите что нужно сделать..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={8}
            textAlignVertical="top"
          />

          {/* Short-term Fields */}
          {projectType === 'short_term' && (
            <>
              <Text style={styles.label}>Бюджет (KGS) *</Text>
              <View style={styles.budgetRow}>
                <View style={styles.budgetInputContainer}>
                  <Text style={styles.budgetLabel}>От</Text>
                  <TextInput
                    style={styles.budgetInput}
                    placeholder="5000"
                    value={budgetMin}
                    onChangeText={setBudgetMin}
                    keyboardType="numeric"
                  />
                </View>
                <Text style={styles.budgetSeparator}>—</Text>
                <View style={styles.budgetInputContainer}>
                  <Text style={styles.budgetLabel}>До</Text>
                  <TextInput
                    style={styles.budgetInput}
                    placeholder="50000"
                    value={budgetMax}
                    onChangeText={setBudgetMax}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Text style={styles.label}>Срок выполнения (дней)</Text>
              <TextInput
                style={styles.input}
                placeholder="Например: 14"
                value={durationDays}
                onChangeText={setDurationDays}
                keyboardType="numeric"
              />
            </>
          )}

          {/* Long-term Fields */}
          {projectType === 'long_term' && (
            <>
              <Text style={styles.label}>Месячная зарплата (KGS) *</Text>
              <TextInput
                style={styles.input}
                placeholder="Например: 50000"
                value={monthlySalary}
                onChangeText={setMonthlySalary}
                keyboardType="numeric"
              />

              <Text style={styles.label}>Длительность проекта *</Text>
              <View style={styles.durationSelector}>
                {durationMonthsOptions.map((months) => (
                  <TouchableOpacity
                    key={months}
                    style={[
                      styles.durationOption,
                      durationMonths === months && styles.durationOptionActive,
                    ]}
                    onPress={() => setDurationMonths(months)}
                  >
                    <Text style={[
                      styles.durationOptionText,
                      durationMonths === months && styles.durationOptionTextActive,
                    ]}>
                      {months} мес
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.submitButtonText}>Опубликовать проект</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Category Modal */}
      <Modal
        visible={categoryModalVisible}
        animationType="slide"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setCategoryModalVisible(false)}>
              <Ionicons name="close" size={28} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Выберите категорию</Text>
            <View style={{ width: 28 }} />
          </View>

          <ScrollView>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={styles.categoryOption}
                onPress={() => {
                  setCategory(cat);
                  setCategoryModalVisible(false);
                }}
              >
                <Text style={styles.categoryOptionText}>{cat}</Text>
                {category === cat && (
                  <Ionicons name="checkmark" size={24} color={Colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* AI Modal */}
      <Modal
        visible={aiModalVisible}
        animationType="slide"
        onRequestClose={() => setAiModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setAiModalVisible(false)}>
              <Ionicons name="close" size={28} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>AI Помощник</Text>
            <View style={{ width: 28 }} />
          </View>

          <ScrollView style={styles.aiModalContent}>
            <View style={styles.aiInfoCard}>
              <Ionicons name="information-circle" size={24} color={Colors.info} />
              <Text style={styles.aiInfoText}>
                AI создаст описание проекта на основе ваших данных. Вы сможете отредактировать его.
              </Text>
            </View>

            <Text style={styles.label}>Категория *</Text>
            <TouchableOpacity
              style={styles.categoryInput}
              onPress={() => {
                setAiModalVisible(false);
                setCategoryModalVisible(true);
              }}
            >
              <Text style={[styles.categoryText, !category && styles.placeholder]}>
                {category || 'Выберите категорию'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>

            <Text style={styles.label}>Ключевые слова *</Text>
            <TextInput
              style={styles.input}
              placeholder="Например: сайт, магазин, React, современный дизайн"
              value={aiKeywords}
              onChangeText={setAiKeywords}
            />

            <Text style={styles.label}>Примерный бюджет (KGS) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Например: 50000"
              value={aiBudget}
              onChangeText={setAiBudget}
              keyboardType="numeric"
            />

            <TouchableOpacity
              style={[styles.submitButton, aiLoading && styles.submitButtonDisabled]}
              onPress={handleGenerateWithAI}
              disabled={aiLoading}
            >
              {aiLoading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <>
                  <Ionicons name="sparkles" size={20} color={Colors.white} style={{ marginRight: 8 }} />
                  <Text style={styles.submitButtonText}>Сгенерировать</Text>
                </>
              )}
            </TouchableOpacity>
          </ScrollView>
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
  keyboardView: {
    flex: 1,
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
  },
  contentContainer: {
    padding: 16,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: Colors.secondary,
  },
  aiButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  typeOption: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    alignItems: 'center',
  },
  typeOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 8,
  },
  typeOptionTextActive: {
    color: Colors.white,
  },
  typeOptionHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  typeOptionHintActive: {
    color: Colors.white + 'CC',
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: Colors.white,
  },
  textArea: {
    height: 150,
  },
  categoryInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 20,
    backgroundColor: Colors.white,
  },
  categoryText: {
    fontSize: 16,
    color: Colors.text,
  },
  placeholder: {
    color: Colors.textSecondary,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  budgetInputContainer: {
    flex: 1,
  },
  budgetLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  budgetInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: Colors.white,
  },
  budgetSeparator: {
    fontSize: 20,
    color: Colors.textSecondary,
    marginHorizontal: 12,
  },
  durationSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  durationOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    alignItems: 'center',
  },
  durationOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  durationOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  durationOptionTextActive: {
    color: Colors.white,
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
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
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  categoryOptionText: {
    fontSize: 16,
    color: Colors.text,
  },
  aiModalContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  aiInfoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  aiInfoText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    marginLeft: 12,
    lineHeight: 20,
  },
});

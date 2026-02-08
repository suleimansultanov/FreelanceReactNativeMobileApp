import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, CategoryColors } from '../../constants/Colors';
import { CATEGORIES } from '../../constants/api';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { pluralizeProjects, pluralizeBids } from '../../utils/pluralize';

interface Project {
  _id: string;
  title: string;
  description: string;
  category: string;
  budget_min: number;
  budget_max: number;
  currency: string;
  bids_count: number;
  created_at: string;
  project_type?: string;
  client?: {
    full_name: string;
    rating: number;
    projects_completed: number;
  };
}

export default function HomeScreen() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Дополнительные фильтры
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedProjectType, setSelectedProjectType] = useState<string | null>(null);
  const [tempProjectType, setTempProjectType] = useState<string | null>(null);
  
  const router = useRouter();
  const { user } = useAuth();

  const allCategories = ['Все', ...CATEGORIES];

  useEffect(() => {
    loadProjects();
  }, [selectedCategory, selectedProjectType]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const params: any = { status: 'open' };
      if (selectedCategory && selectedCategory !== 'Все') {
        params.category = selectedCategory;
      }
      if (selectedProjectType) {
        params.project_type = selectedProjectType;
      }
      
      const response = await api.get('/api/projects', { params });
      setProjects(response.data);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProjects();
    setRefreshing(false);
  };

  const openFilterModal = () => {
    setTempProjectType(selectedProjectType);
    setFilterModalVisible(true);
  };

  const applyFilters = () => {
    setSelectedProjectType(tempProjectType);
    setFilterModalVisible(false);
  };

  const resetFilters = () => {
    setTempProjectType(null);
    setSelectedProjectType(null);
    setFilterModalVisible(false);
  };

  const hasActiveFilters = selectedProjectType !== null;

  const filteredProjects = projects.filter(project => 
    project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCategoryPress = (category: string) => {
    if (category === 'Все') {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(category);
    }
  };

  const renderCategoryChip = ({ item }: { item: string }) => {
    const isActive = (item === 'Все' && !selectedCategory) || (item === selectedCategory);
    return (
      <TouchableOpacity
        style={[styles.categoryChip, isActive && styles.categoryChipActive]}
        onPress={() => handleCategoryPress(item)}
      >
        <Text style={[styles.categoryChipText, isActive && styles.categoryChipTextActive]}>
          {item}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderProjectCard = ({ item }: { item: Project }) => {
    const isLongTermProject = item.project_type === 'long_term';
    
    // Формируем текст бюджета в зависимости от типа проекта
    const getBudgetText = () => {
      if (isLongTermProject && (item as any).monthly_salary) {
        return `${(item as any).monthly_salary.toLocaleString()} ${item.currency}/мес`;
      }
      if (item.budget_min != null && item.budget_max != null) {
        return `${item.budget_min.toLocaleString()} - ${item.budget_max.toLocaleString()} ${item.currency}`;
      }
      return 'Договорная';
    };
    
    return (
      <TouchableOpacity
        style={styles.projectCard}
        onPress={() => router.push(`/project/${item._id}`)}
      >
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardHeaderLeft}>
            <View style={[styles.categoryBadge, { backgroundColor: CategoryColors[item.category] || Colors.textSecondary }]}>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
            {isLongTermProject && (
              <View style={styles.projectTypeBadge}>
                <Ionicons name="calendar" size={10} color={Colors.white} />
                <Text style={styles.projectTypeText}>Долгоср.</Text>
              </View>
            )}
          </View>
          <Text style={styles.timeAgo}>
            {getTimeAgo(item.created_at)}
          </Text>
        </View>
        
        <Text style={styles.projectTitle} numberOfLines={2}>
          {item.title}
        </Text>
        
        <Text style={styles.projectDescription} numberOfLines={3}>
          {item.description}
        </Text>

        {item.client && (
          <View style={styles.clientInfo}>
            <View style={styles.clientAvatar}>
              <Ionicons name="person" size={16} color={Colors.white} />
            </View>
            <View style={styles.clientDetails}>
              <Text style={styles.clientName}>{item.client.full_name}</Text>
              <View style={styles.clientStats}>
                {item.client.rating > 0 && (
                  <View style={styles.clientStatItem}>
                    <Ionicons name="star" size={12} color={Colors.secondary} />
                    <Text style={styles.clientStatText}>{item.client.rating.toFixed(1)}</Text>
                  </View>
                )}
                <View style={styles.clientStatItem}>
                  <Ionicons name="checkmark-circle" size={12} color={Colors.success} />
                  <Text style={styles.clientStatText}>{pluralizeProjects(item.client.projects_completed || 0)}</Text>
                </View>
              </View>
            </View>
          </View>
        )}
        
        <View style={styles.projectFooter}>
          <View style={styles.budgetContainer}>
            <Ionicons name="wallet-outline" size={16} color={Colors.primary} />
            <Text style={styles.budgetText}>{getBudgetText()}</Text>
          </View>
          
          <View style={styles.bidsContainer}>
            <Ionicons name="people-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.bidsText}>{pluralizeBids(item.bids_count || 0)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'только что';
    if (diffMins < 60) return `${diffMins} мин назад`;
    if (diffHours < 24) return `${diffHours} ч назад`;
    if (diffDays < 7) return `${diffDays} дн назад`;
    return date.toLocaleDateString('ru-RU');
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={Colors.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Поиск проектов..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity 
            style={[styles.filterButton, hasActiveFilters && styles.filterButtonActive]}
            onPress={openFilterModal}
          >
            <Ionicons 
              name="options-outline" 
              size={22} 
              color={hasActiveFilters ? Colors.white : Colors.primary} 
            />
            {hasActiveFilters && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>1</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.categoriesWrapper}>
        <FlatList
          horizontal
          data={allCategories}
          renderItem={renderCategoryChip}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContent}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredProjects}
          renderItem={renderProjectCard}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.projectsList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="folder-open-outline" size={64} color={Colors.textSecondary} />
              <Text style={styles.emptyText}>Проекты не найдены</Text>
            </View>
          }
        />
      )}

      {user?.role === 'client' && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/project/create')}
        >
          <Ionicons name="add" size={32} color={Colors.white} />
        </TouchableOpacity>
      )}

      {/* Модальное окно фильтров */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Дополнительные фильтры</Text>
              <TouchableOpacity 
                onPress={() => setFilterModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.filterLabel}>Тип проекта</Text>
            <View style={styles.filterOptions}>
              <TouchableOpacity
                style={[
                  styles.filterOption,
                  tempProjectType === null && styles.filterOptionActive
                ]}
                onPress={() => setTempProjectType(null)}
              >
                <Text style={[
                  styles.filterOptionText,
                  tempProjectType === null && styles.filterOptionTextActive
                ]}>
                  Все типы
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.filterOption,
                  tempProjectType === 'short_term' && styles.filterOptionActive
                ]}
                onPress={() => setTempProjectType('short_term')}
              >
                <Ionicons 
                  name="flash" 
                  size={16} 
                  color={tempProjectType === 'short_term' ? Colors.white : Colors.primary} 
                />
                <Text style={[
                  styles.filterOptionText,
                  tempProjectType === 'short_term' && styles.filterOptionTextActive
                ]}>
                  Краткосрочные
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.filterOption,
                  tempProjectType === 'long_term' && styles.filterOptionActive
                ]}
                onPress={() => setTempProjectType('long_term')}
              >
                <Ionicons 
                  name="calendar" 
                  size={16} 
                  color={tempProjectType === 'long_term' ? Colors.white : Colors.primary} 
                />
                <Text style={[
                  styles.filterOptionText,
                  tempProjectType === 'long_term' && styles.filterOptionTextActive
                ]}>
                  Долгосрочные
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={resetFilters}
              >
                <Text style={styles.resetButtonText}>Сбросить</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.applyButton}
                onPress={applyFilters}
              >
                <Text style={styles.applyButtonText}>Применить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
  },
  categoriesWrapper: {
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    height: 52,
  },
  categoriesContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.background,
    marginHorizontal: 4,
    minWidth: 50,
    alignItems: 'center',
    justifyContent: 'center',
    height: 36,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.text,
    textAlign: 'center',
  },
  categoryChipTextActive: {
    color: Colors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  projectsList: {
    padding: 16,
  },
  projectCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeAgo: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  projectTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  projectTypeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '600',
  },
  projectTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  projectDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  projectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginLeft: 4,
  },
  bidsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bidsText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 16,
  },
  clientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  clientAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clientDetails: {
    flex: 1,
    marginLeft: 10,
  },
  clientName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  clientStats: {
    flexDirection: 'row',
    marginTop: 2,
  },
  clientStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  clientStatText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterButton: {
    width: 44,
    height: 44,
    minWidth: 44,
    borderRadius: 12,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary,
    flexShrink: 0,
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  filterOptions: {
    gap: 12,
    marginBottom: 24,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 10,
  },
  filterOptionActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterOptionText: {
    fontSize: 16,
    color: Colors.text,
  },
  filterOptionTextActive: {
    color: Colors.white,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  resetButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  applyButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
});
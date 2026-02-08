import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { pluralizeProjects, pluralizeReviews } from '../../utils/pluralize';

interface UserProfile {
  _id: string;
  email: string;
  full_name: string;
  role: 'client' | 'freelancer';
  bio?: string;
  location?: string;
  phone?: string;
  skills?: string[];
  hourly_rate?: number;
  rating?: number;
  projects_completed?: number;
  reviews_count?: number;
  total_reviews?: number;
  created_at: string;
}

interface Review {
  _id: string;
  reviewer_id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export default function UserProfileScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [canReview, setCanReview] = useState(false);
  const [canReviewReason, setCanReviewReason] = useState<string | null>(null);
  const router = useRouter();
  const { user } = useAuth();

  // Review form state
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const isOwnProfile = user?._id === userId;

  useEffect(() => {
    loadProfile();
    loadReviews();
    checkCanReview();
  }, [userId]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/users/${userId}/profile`);
      setProfile(response.data);
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Ошибка', 'Не удалось загрузить профиль');
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const response = await api.get(`/api/reviews/user/${userId}`);
      setReviews(response.data);
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  const checkCanReview = async () => {
    if (!user || user._id === userId) {
      setCanReview(false);
      return;
    }
    
    try {
      const response = await api.get(`/api/reviews/can-review/${userId}`);
      setCanReview(response.data.can_review);
      setCanReviewReason(response.data.reason);
    } catch (error) {
      console.error('Error checking review eligibility:', error);
      setCanReview(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!reviewComment.trim()) {
      Alert.alert('Ошибка', 'Напишите текст отзыва');
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post('/api/reviews', {
        reviewee_id: userId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      
      Alert.alert('Успешно', 'Отзыв добавлен');
      setReviewModalVisible(false);
      setReviewComment('');
      setReviewRating(5);
      
      // Reload data
      loadProfile();
      loadReviews();
      setCanReview(false);
    } catch (error: any) {
      console.error('Error submitting review:', error);
      Alert.alert('Ошибка', error.response?.data?.detail || 'Не удалось отправить отзыв');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleStartChat = () => {
    router.push({
      pathname: '/chat/[userId]',
      params: {
        userId: userId,
        userName: profile?.full_name || 'Пользователь',
      },
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      month: 'long',
      year: 'numeric',
    });
  };

  const formatReviewDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const renderStars = (rating: number, interactive: boolean = false, onSelect?: (r: number) => void) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            disabled={!interactive}
            onPress={() => onSelect && onSelect(star)}
            style={styles.starButton}
          >
            <Ionicons
              name={star <= rating ? 'star' : 'star-outline'}
              size={interactive ? 32 : 16}
              color={Colors.secondary}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Профиль</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Профиль</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="person-outline" size={64} color={Colors.textSecondary} />
          <Text style={styles.errorText}>Пользователь не найден</Text>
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
        <Text style={styles.headerTitle}>Профиль</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarLarge}>
            <Ionicons name="person" size={48} color={Colors.white} />
          </View>
          
          <Text style={styles.userName}>{profile.full_name}</Text>
          
          <View style={styles.roleBadge}>
            <Ionicons 
              name={profile.role === 'freelancer' ? 'code-slash' : 'briefcase'} 
              size={14} 
              color={Colors.white} 
            />
            <Text style={styles.roleText}>
              {profile.role === 'freelancer' ? 'Фрилансер' : 'Заказчик'}
            </Text>
          </View>

          {profile.location && (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.locationText}>{profile.location}</Text>
            </View>
          )}

          <Text style={styles.memberSince}>
            На платформе с {formatDate(profile.created_at)}
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Ionicons name="star" size={24} color={Colors.secondary} />
            <Text style={styles.statValue}>
              {profile.rating ? profile.rating.toFixed(1) : '—'}
            </Text>
            <Text style={styles.statLabel}>Рейтинг</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
            <Text style={styles.statValue}>{profile.projects_completed || 0}</Text>
            <Text style={styles.statLabel}>
              {profile.role === 'client' ? 'Создано' : 'Выполнено'}
            </Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Ionicons name="chatbubbles" size={24} color={Colors.info} />
            <Text style={styles.statValue}>{profile.total_reviews || reviews.length || 0}</Text>
            <Text style={styles.statLabel}>Отзывов</Text>
          </View>
        </View>

        {/* Bio */}
        {profile.bio && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>О себе</Text>
            <Text style={styles.bioText}>{profile.bio}</Text>
          </View>
        )}

        {/* Skills (for freelancers) */}
        {profile.role === 'freelancer' && profile.skills && profile.skills.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Навыки</Text>
            <View style={styles.skillsContainer}>
              {profile.skills.map((skill, index) => (
                <View key={index} style={styles.skillBadge}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Hourly Rate (for freelancers) */}
        {profile.role === 'freelancer' && profile.hourly_rate && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Стоимость работы</Text>
            <View style={styles.rateContainer}>
              <Text style={styles.rateValue}>{profile.hourly_rate.toLocaleString()} KGS</Text>
              <Text style={styles.rateLabel}>/ час</Text>
            </View>
          </View>
        )}

        {/* Reviews Section */}
        <View style={styles.card}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.cardTitle}>{pluralizeReviews(reviews.length)}</Text>
            {canReview && (
              <TouchableOpacity 
                style={styles.addReviewButton}
                onPress={() => setReviewModalVisible(true)}
              >
                <Ionicons name="add" size={20} color={Colors.white} />
                <Text style={styles.addReviewButtonText}>Оставить отзыв</Text>
              </TouchableOpacity>
            )}
          </View>

          {!canReview && !isOwnProfile && canReviewReason && (
            <View style={styles.cannotReviewInfo}>
              <Ionicons name="information-circle-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.cannotReviewText}>{canReviewReason}</Text>
            </View>
          )}

          {reviews.length === 0 ? (
            <View style={styles.noReviewsContainer}>
              <Ionicons name="chatbubble-outline" size={40} color={Colors.textSecondary} />
              <Text style={styles.noReviewsText}>Пока нет отзывов</Text>
            </View>
          ) : (
            reviews.map((review) => (
              <View key={review._id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewerInfo}>
                    <View style={styles.reviewerAvatar}>
                      <Ionicons name="person" size={14} color={Colors.white} />
                    </View>
                    <Text style={styles.reviewerName}>{review.reviewer_name}</Text>
                  </View>
                  {renderStars(review.rating)}
                </View>
                <Text style={styles.reviewComment}>{review.comment}</Text>
                <Text style={styles.reviewDate}>{formatReviewDate(review.created_at)}</Text>
              </View>
            ))
          )}
        </View>

        {/* Contact Info */}
        {profile.phone && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Контакты</Text>
            <View style={styles.contactItem}>
              <Ionicons name="call-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.contactText}>{profile.phone}</Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Button */}
      {!isOwnProfile && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.chatButton} onPress={handleStartChat}>
            <Ionicons name="chatbubble-outline" size={20} color={Colors.white} />
            <Text style={styles.chatButtonText}>Написать сообщение</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Review Modal */}
      <Modal
        visible={reviewModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setReviewModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Оставить отзыв</Text>
              <TouchableOpacity 
                onPress={() => setReviewModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Отзыв для {profile.full_name}
            </Text>

            <Text style={styles.ratingLabel}>Оценка</Text>
            {renderStars(reviewRating, true, setReviewRating)}

            <Text style={styles.commentLabel}>Комментарий</Text>
            <TextInput
              style={styles.commentInput}
              value={reviewComment}
              onChangeText={setReviewComment}
              placeholder="Напишите ваш отзыв..."
              placeholderTextColor={Colors.textSecondary}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setReviewModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Отмена</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.submitButton, submittingReview && styles.submitButtonDisabled]}
                onPress={handleSubmitReview}
                disabled={submittingReview}
              >
                {submittingReview ? (
                  <ActivityIndicator color={Colors.white} size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>Отправить</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 18,
    color: Colors.textSecondary,
    marginTop: 16,
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    backgroundColor: Colors.white,
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  avatarLarge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
  },
  roleText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  memberSince: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: 20,
    marginTop: 12,
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.white,
    padding: 16,
    marginTop: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  bioText: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 24,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
  rateContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  rateValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  rateLabel: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  contactText: {
    fontSize: 16,
    color: Colors.text,
    marginLeft: 12,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
  },
  chatButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  // Reviews section
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addReviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  addReviewButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  cannotReviewInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8,
  },
  cannotReviewText: {
    flex: 1,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  noReviewsContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  noReviewsText: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginTop: 12,
  },
  reviewCard: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewerAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  starsContainer: {
    flexDirection: 'row',
  },
  starButton: {
    padding: 2,
  },
  reviewComment: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  // Modal styles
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
    marginBottom: 8,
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
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  commentLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 20,
    marginBottom: 12,
  },
  commentInput: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
    minHeight: 120,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  submitButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
});

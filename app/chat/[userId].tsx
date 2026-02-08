import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { format } from 'date-fns';

interface Message {
  _id: string;
  sender_id: string;
  content: string;
  timestamp: string;
  is_read: boolean;
}

export default function ChatScreen() {
  const { userId, userName } = useLocalSearchParams<{ userId: string; userName: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  
  const router = useRouter();
  const { user } = useAuth();
  const { socket, isConnected, sendMessage } = useSocket();

  const roomId = [user?._id, userId].sort().join('_');

  useEffect(() => {
    loadMessages();
  }, []);

  useEffect(() => {
    if (!socket) return;

    // Listen for new messages
    socket.on('receive_message', (message: any) => {
      if (message.room_id === roomId) {
        setMessages(prev => [message, ...prev]);
      }
    });

    socket.on('message_sent', (data: any) => {
      setSending(false);
      setNewMessage('');
    });

    return () => {
      socket.off('receive_message');
      socket.off('message_sent');
    };
  }, [socket, roomId]);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/messages/room/${roomId}`);
      setMessages(response.data.reverse());
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!newMessage.trim()) return;

    setSending(true);
    
    // Optimistically add message to UI
    const optimisticMessage: Message = {
      _id: `temp_${Date.now()}`,
      sender_id: user?._id || '',
      content: newMessage.trim(),
      timestamp: new Date().toISOString(),
      is_read: false,
    };
    setMessages(prev => [optimisticMessage, ...prev]);
    const messageContent = newMessage.trim();
    setNewMessage('');

    try {
      if (socket && isConnected) {
        // Try Socket.io first (real-time)
        sendMessage(userId, messageContent);
      } else {
        // Fallback to REST API
        await api.post('/api/messages/send', {
          receiver_id: userId,
          content: messageContent,
        });
        setSending(false);
      }
    } catch (error: any) {
      setSending(false);
      // Remove optimistic message on error
      setMessages(prev => prev.filter(m => !m._id.startsWith('temp_')));
      
      const errorMessage = error.response?.data?.detail || error.message || 'Не удалось отправить сообщение';
      Alert.alert('Ошибка', errorMessage);
    }
  };

  // Listen for errors from Socket.io
  useEffect(() => {
    if (!socket) return;

    socket.on('error', (error: any) => {
      setSending(false);
      Alert.alert('Ошибка', error.message || 'Не удалось отправить сообщение');
      // Remove optimistic message on error
      setMessages(prev => prev.filter(m => !m._id.startsWith('temp_')));
    });

    return () => {
      socket.off('error');
    };
  }, [socket]);

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = item.sender_id === user?._id;

    return (
      <View style={[styles.messageRow, isOwnMessage && styles.messageRowOwn]}>
        <View style={[styles.messageBubble, isOwnMessage ? styles.messageBubbleOwn : styles.messageBubbleOther]}>
          <Text style={[styles.messageText, isOwnMessage && styles.messageTextOwn]}>
            {item.content}
          </Text>
          <Text style={[styles.messageTime, isOwnMessage && styles.messageTimeOwn]}>
            {format(new Date(item.timestamp), 'HH:mm')}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: userName || 'Чат',
          headerShown: true,
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={Colors.white} />
            </TouchableOpacity>
          ),
          headerTitle: () => (
            <TouchableOpacity 
              onPress={() => router.push({
                pathname: '/user/[userId]',
                params: { userId: userId }
              })}
              style={styles.headerTitleButton}
            >
              <Text style={styles.headerTitleText}>{userName || 'Чат'}</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.white} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <View style={styles.connectionIndicator}>
              <View style={[styles.statusDot, isConnected && styles.statusDotConnected]} />
            </View>
          ),
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
        keyboardVerticalOffset={100}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item._id}
            inverted
            contentContainerStyle={styles.messagesList}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="chatbubbles-outline" size={64} color={Colors.textSecondary} />
                <Text style={styles.emptyText}>Начните разговор!</Text>
              </View>
            }
          />
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Написать сообщение..."
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
            maxLength={1000}
          />
          <TouchableOpacity
            style={[styles.sendButton, (!newMessage.trim() || sending) && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!newMessage.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Ionicons name="send" size={20} color={Colors.white} />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  backButton: {
    paddingHorizontal: 16,
  },
  headerTitleButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
    marginRight: 4,
  },
  connectionIndicator: {
    paddingHorizontal: 16,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  statusDotConnected: {
    backgroundColor: Colors.success,
  },
  keyboardView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesList: {
    padding: 16,
  },
  messageRow: {
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  messageRowOwn: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
  },
  messageBubbleOther: {
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 4,
  },
  messageBubbleOwn: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 16,
    color: Colors.text,
    marginBottom: 4,
  },
  messageTextOwn: {
    color: Colors.white,
  },
  messageTime: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  messageTimeOwn: {
    color: Colors.white,
    opacity: 0.7,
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
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    marginRight: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});
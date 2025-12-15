import { supabase } from '@/core/config';
import { ErrorInterceptor } from '@/core/errors';
import { Logger } from '@/core/logger';
import type { ConversationWithDetails, UserPreview } from '../../domain/entities/Conversation';

interface ConversationRow {
  id: string;
  user1_id: string;
  user2_id: string;
  created_at: string;
  user1: { id: string; username: string | null; display_name: string | null } | null;
  user2: { id: string; username: string | null; display_name: string | null } | null;
}

interface ProfileRow {
  id: string;
  username: string | null;
  display_name: string | null;
}

export class ConversationsRemoteDataSource {
  async getConversations(userId: string): Promise<ConversationWithDetails[]> {
    Logger.debug('CHAT', 'Fetching conversations', { userId });

    const { data, error } = await supabase
      .from('conversations')
      .select(`
        id,
        user1_id,
        user2_id,
        created_at,
        user1:profiles!conversations_user1_id_fkey(id, username, display_name),
        user2:profiles!conversations_user2_id_fkey(id, username, display_name)
      `)
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    return ((data ?? []) as unknown as ConversationRow[]).map((row) =>
      this.mapToConversationWithDetails(row, userId)
    );
  }

  async getUsers(currentUserId: string): Promise<UserPreview[]> {
    Logger.debug('CHAT', 'Fetching users');

    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, display_name')
      .neq('id', currentUserId)
      .order('display_name', { ascending: true });

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    return ((data ?? []) as ProfileRow[]).map((row) => ({
      id: row.id,
      username: row.username,
      displayName: row.display_name,
    }));
  }

  async getOrCreateConversation(user1Id: string, user2Id: string): Promise<string> {
    Logger.debug('CHAT', 'Getting or creating conversation', { user1Id, user2Id });

    // Check if conversation exists
    const { data: existing, error: fetchError } = await supabase
      .from('conversations')
      .select('id')
      .or(
        `and(user1_id.eq.${user1Id},user2_id.eq.${user2Id}),and(user1_id.eq.${user2Id},user2_id.eq.${user1Id})`
      )
      .single();

    if (existing) {
      return (existing as { id: string }).id;
    }

    if (fetchError && fetchError.code !== 'PGRST116') {
      throw ErrorInterceptor.intercept(fetchError);
    }

    // Create new conversation
    const insertData = {
      user1_id: user1Id,
      user2_id: user2Id,
    };

    const { data: newConversation, error: createError } = await supabase
      .from('conversations')
      .insert(insertData as any)
      .select('id')
      .single();

    if (createError) {
      throw ErrorInterceptor.intercept(createError);
    }

    return (newConversation as { id: string }).id;
  }

  private mapToConversationWithDetails(
    row: ConversationRow,
    currentUserId: string
  ): ConversationWithDetails {
    const isUser1 = row.user1_id === currentUserId;
    const otherUserData = isUser1 ? row.user2 : row.user1;

    return {
      id: row.id,
      user1Id: row.user1_id,
      user2Id: row.user2_id,
      createdAt: new Date(row.created_at),
      otherUser: {
        id: otherUserData?.id ?? '',
        username: otherUserData?.username ?? null,
        displayName: otherUserData?.display_name ?? null,
      },
      lastMessage: null,
      unreadCount: 0,
    };
  }
}

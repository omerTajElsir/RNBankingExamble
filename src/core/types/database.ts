// Supabase database types for type-safe queries

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          display_name: string | null;
          account_balance: number;
        };
        Insert: {
          id: string;
          username?: string | null;
          display_name?: string | null;
          account_balance?: number;
        };
        Update: {
          id?: string;
          username?: string | null;
          display_name?: string | null;
          account_balance?: number;
        };
      };
      conversations: {
        Row: {
          id: string;
          user1_id: string;
          user2_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user1_id: string;
          user2_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user1_id?: string;
          user2_id?: string;
          created_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          created_at: string;
          is_payment_message: boolean;
          transaction_id: string | null;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          created_at?: string;
          is_payment_message?: boolean;
          transaction_id?: string | null;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          sender_id?: string;
          content?: string;
          created_at?: string;
          is_payment_message?: boolean;
          transaction_id?: string | null;
        };
      };
      transactions: {
        Row: {
          id: string;
          created_at: string;
          sender_id: string;
          receiver_id: string;
          amount: number;
          description: string | null;
          attachment_path: string | null;
          status: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          sender_id: string;
          receiver_id: string;
          amount: number;
          description?: string | null;
          attachment_path?: string | null;
          status?: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          sender_id?: string;
          receiver_id?: string;
          amount?: number;
          description?: string | null;
          attachment_path?: string | null;
          status?: string;
        };
      };
    };
    Views: {};
    Functions: {};
  };
}


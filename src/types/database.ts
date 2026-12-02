export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type RecipeDifficulty = "easy" | "medium" | "hard";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          full_name: string | null;
          bio: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          full_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          full_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      recipes: {
        Row: {
          id: string;
          author_id: string;
          title: string;
          slug: string;
          description: string | null;
          category: string;
          ingredients: Json;
          instructions: Json;
          prep_time_minutes: number | null;
          cook_time_minutes: number | null;
          servings: number | null;
          difficulty: RecipeDifficulty;
          image_url: string | null;
          image_path: string | null;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          author_id: string;
          title: string;
          slug: string;
          description?: string | null;
          category?: string;
          ingredients?: Json;
          instructions?: Json;
          prep_time_minutes?: number | null;
          cook_time_minutes?: number | null;
          servings?: number | null;
          difficulty?: RecipeDifficulty;
          image_url?: string | null;
          image_path?: string | null;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          author_id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          category?: string;
          ingredients?: Json;
          instructions?: Json;
          prep_time_minutes?: number | null;
          cook_time_minutes?: number | null;
          servings?: number | null;
          difficulty?: RecipeDifficulty;
          image_url?: string | null;
          image_path?: string | null;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      comments: {
        Row: {
          id: string;
          recipe_id: string;
          author_id: string;
          parent_id: string | null;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          author_id: string;
          parent_id?: string | null;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          author_id?: string;
          parent_id?: string | null;
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      likes: {
        Row: {
          id: string;
          recipe_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          recipe_id: string;
          author_id: string;
          rating: number;
          body: string | null;
          image_url: string | null;
          image_path: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          author_id: string;
          rating: number;
          body?: string | null;
          image_url?: string | null;
          image_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          author_id?: string;
          rating?: number;
          body?: string | null;
          image_url?: string | null;
          image_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          sender_id: string;
          recipient_id: string;
          content: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          sender_id: string;
          recipient_id: string;
          content: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          sender_id?: string;
          recipient_id?: string;
          content?: string;
          is_read?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type RecipeRow = Database["public"]["Tables"]["recipes"]["Row"];
export type CommentRow = Database["public"]["Tables"]["comments"]["Row"];
export type LikeRow = Database["public"]["Tables"]["likes"]["Row"];
export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];
export type MessageRow = Database["public"]["Tables"]["messages"]["Row"];

export interface AuthorProfileSummary {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
}

export interface RecipeWithAuthor extends RecipeRow {
  author?: AuthorProfileSummary | null;
}

export interface CommentWithAuthor extends CommentRow {
  author?: AuthorProfileSummary | null;
}

export interface ReviewWithAuthor extends ReviewRow {
  author?: AuthorProfileSummary | null;
}

export interface MessageWithProfiles extends MessageRow {
  sender?: AuthorProfileSummary | null;
  recipient?: AuthorProfileSummary | null;
}

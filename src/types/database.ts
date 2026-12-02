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
          embedding?: number[] | string | null;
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
          embedding?: number[] | string | null;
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
          embedding?: number[] | string | null;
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
    };
    Views: Record<string, never>;
    Functions: {
      match_recipes: {
        Args: {
          query_embedding: string | number[];
          match_threshold?: number;
          match_count?: number;
          filter_category?: string | null;
          filter_difficulty?: string | null;
          filter_max_prep_time?: number | null;
        };
        Returns: Array<
          Database["public"]["Tables"]["recipes"]["Row"] & {
            similarity: number;
          }
        >;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type RecipeRow = Database["public"]["Tables"]["recipes"]["Row"];
export type RecipeMatchRow = RecipeRow & { similarity: number };


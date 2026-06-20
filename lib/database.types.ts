export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type TableDefinition<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDefinition<
        {
          id: string;
          full_name: string | null;
          headline: string | null;
          bio: string | null;
          avatar_url: string | null;
          public_slug: string | null;
          created_at: string | null;
          updated_at: string | null;
        },
        {
          id: string;
          full_name?: string | null;
          headline?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          public_slug?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        },
        {
          id?: string;
          full_name?: string | null;
          headline?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          public_slug?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        }
      >;
      tasks: TableDefinition<
        {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          status: "todo" | "doing" | "done";
          priority: "low" | "medium" | "high";
          deadline: string | null;
          category: string | null;
          created_at: string | null;
          completed_at: string | null;
        },
        {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          status?: "todo" | "doing" | "done";
          priority?: "low" | "medium" | "high";
          deadline?: string | null;
          category?: string | null;
          created_at?: string | null;
          completed_at?: string | null;
        },
        {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          status?: "todo" | "doing" | "done";
          priority?: "low" | "medium" | "high";
          deadline?: string | null;
          category?: string | null;
          created_at?: string | null;
          completed_at?: string | null;
        }
      >;
      transactions: TableDefinition<
        {
          id: string;
          user_id: string;
          type: "income" | "expense";
          amount: number;
          category: string;
          note: string | null;
          transaction_date: string;
          created_at: string | null;
        },
        {
          id?: string;
          user_id: string;
          type: "income" | "expense";
          amount: number;
          category: string;
          note?: string | null;
          transaction_date?: string;
          created_at?: string | null;
        },
        {
          id?: string;
          user_id?: string;
          type?: "income" | "expense";
          amount?: number;
          category?: string;
          note?: string | null;
          transaction_date?: string;
          created_at?: string | null;
        }
      >;
      budgets: TableDefinition<
        { id: string; user_id: string; category: string; monthly_limit: number; created_at: string | null },
        { id?: string; user_id: string; category: string; monthly_limit: number; created_at?: string | null },
        { id?: string; user_id?: string; category?: string; monthly_limit?: number; created_at?: string | null }
      >;
      habits: TableDefinition<
        { id: string; user_id: string; name: string; color: string | null; target_frequency: "daily" | "weekly" | null; created_at: string | null },
        { id?: string; user_id: string; name: string; color?: string | null; target_frequency?: "daily" | "weekly" | null; created_at?: string | null },
        { id?: string; user_id?: string; name?: string; color?: string | null; target_frequency?: "daily" | "weekly" | null; created_at?: string | null }
      >;
      habit_logs: TableDefinition<
        { id: string; habit_id: string; user_id: string; date: string; completed: boolean },
        { id?: string; habit_id: string; user_id: string; date?: string; completed?: boolean },
        { id?: string; habit_id?: string; user_id?: string; date?: string; completed?: boolean }
      >;
      notes: TableDefinition<
        { id: string; user_id: string; title: string; content: string | null; tags: string[] | null; source_file_url: string | null; created_at: string | null },
        { id?: string; user_id: string; title: string; content?: string | null; tags?: string[] | null; source_file_url?: string | null; created_at?: string | null },
        { id?: string; user_id?: string; title?: string; content?: string | null; tags?: string[] | null; source_file_url?: string | null; created_at?: string | null }
      >;
      documents: TableDefinition<
        { id: string; user_id: string; file_name: string; file_url: string; extracted_text: string | null; summary: string | null; created_at: string | null },
        { id?: string; user_id: string; file_name: string; file_url: string; extracted_text?: string | null; summary?: string | null; created_at?: string | null },
        { id?: string; user_id?: string; file_name?: string; file_url?: string; extracted_text?: string | null; summary?: string | null; created_at?: string | null }
      >;
      projects: TableDefinition<
        { id: string; user_id: string; title: string; description: string | null; tech_stack: string[] | null; github_url: string | null; demo_url: string | null; cover_image: string | null; public: boolean; created_at: string | null },
        { id?: string; user_id: string; title: string; description?: string | null; tech_stack?: string[] | null; github_url?: string | null; demo_url?: string | null; cover_image?: string | null; public?: boolean; created_at?: string | null },
        { id?: string; user_id?: string; title?: string; description?: string | null; tech_stack?: string[] | null; github_url?: string | null; demo_url?: string | null; cover_image?: string | null; public?: boolean; created_at?: string | null }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type Inserts<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type Updates<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];

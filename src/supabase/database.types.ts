export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      clauses: {
        Row: {
          active: boolean;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          id?: string;
          name: string;
        };
        Update: {
          active?: boolean;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      draws: {
        Row: {
          clause_id: string | null;
          created_at: string;
          created_by: string;
          drive_a: string | null;
          drive_b: string | null;
          id: string;
          mode: string;
          number: number;
          server: string | null;
          team_a_1: string;
          team_a_2: string;
          team_b_1: string;
          team_b_2: string;
        };
        ComputedFields: never;
        Insert: {
          clause_id?: string | null;
          created_at?: string;
          created_by: string;
          drive_a?: string | null;
          drive_b?: string | null;
          id?: string;
          mode: string;
          number: number;
          server?: string | null;
          team_a_1: string;
          team_a_2: string;
          team_b_1: string;
          team_b_2: string;
        };
        Update: {
          clause_id?: string | null;
          created_at?: string;
          created_by?: string;
          drive_a?: string | null;
          drive_b?: string | null;
          id?: string;
          mode?: string;
          number?: number;
          server?: string | null;
          team_a_1?: string;
          team_a_2?: string;
          team_b_1?: string;
          team_b_2?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'draws_clause_id_fkey';
            columns: ['clause_id'];
            isOneToOne: false;
            referencedRelation: 'clauses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draws_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draws_drive_a_fkey';
            columns: ['drive_a'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draws_drive_b_fkey';
            columns: ['drive_b'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draws_server_fkey';
            columns: ['server'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draws_team_a_1_fkey';
            columns: ['team_a_1'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draws_team_a_2_fkey';
            columns: ['team_a_2'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draws_team_b_1_fkey';
            columns: ['team_b_1'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draws_team_b_2_fkey';
            columns: ['team_b_2'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
        ];
      };
      match_sets: {
        Row: {
          games_a: number;
          games_b: number;
          match_id: string;
          set_no: number;
          tiebreak_a: number | null;
          tiebreak_b: number | null;
        };
        ComputedFields: never;
        Insert: {
          games_a: number;
          games_b: number;
          match_id: string;
          set_no: number;
          tiebreak_a?: number | null;
          tiebreak_b?: number | null;
        };
        Update: {
          games_a?: number;
          games_b?: number;
          match_id?: string;
          set_no?: number;
          tiebreak_a?: number | null;
          tiebreak_b?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'match_sets_match_id_fkey';
            columns: ['match_id'];
            isOneToOne: false;
            referencedRelation: 'matches';
            referencedColumns: ['id'];
          },
        ];
      };
      matches: {
        Row: {
          clause_id: string | null;
          created_at: string;
          created_by: string;
          draw_id: string | null;
          format: string;
          id: string;
          note: string | null;
          number: number;
          place_id: string;
          played_at: string;
          team_a_1: string;
          team_a_2: string;
          team_b_1: string;
          team_b_2: string;
        };
        ComputedFields: never;
        Insert: {
          clause_id?: string | null;
          created_at?: string;
          created_by: string;
          draw_id?: string | null;
          format: string;
          id?: string;
          note?: string | null;
          number: number;
          place_id: string;
          played_at: string;
          team_a_1: string;
          team_a_2: string;
          team_b_1: string;
          team_b_2: string;
        };
        Update: {
          clause_id?: string | null;
          created_at?: string;
          created_by?: string;
          draw_id?: string | null;
          format?: string;
          id?: string;
          note?: string | null;
          number?: number;
          place_id?: string;
          played_at?: string;
          team_a_1?: string;
          team_a_2?: string;
          team_b_1?: string;
          team_b_2?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'matches_clause_id_fkey';
            columns: ['clause_id'];
            isOneToOne: false;
            referencedRelation: 'clauses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'matches_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'matches_draw_id_fkey';
            columns: ['draw_id'];
            isOneToOne: true;
            referencedRelation: 'draws';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'matches_place_id_fkey';
            columns: ['place_id'];
            isOneToOne: false;
            referencedRelation: 'places';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'matches_team_a_1_fkey';
            columns: ['team_a_1'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'matches_team_a_2_fkey';
            columns: ['team_a_2'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'matches_team_b_1_fkey';
            columns: ['team_b_1'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'matches_team_b_2_fkey';
            columns: ['team_b_2'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
        ];
      };
      places: {
        Row: {
          active: boolean;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          id?: string;
          name: string;
        };
        Update: {
          active?: boolean;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      players: {
        Row: {
          id: string;
          name: string;
          role: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          name: string;
          role?: string;
          user_id?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          role?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_draw: { Args: { draw: Json; key: string }; Returns: Json };
      current_player: { Args: Record<PropertyKey, never>; Returns: string };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      record_match: { Args: { key: string; match: Json }; Returns: Json };
      update_match: { Args: { id: string; match: Json }; Returns: Json };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          safe_metadata: NonNullable<Json>
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          safe_metadata?: NonNullable<Json>
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          safe_metadata?: NonNullable<Json>
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      learning_paths: {
        Row: {
          branch: string
          created_at: string
          degree_course: string
          description: string
          display_order: number
          id: string
          is_archived: boolean
          path_type: string
          semester: string
          title: string
          updated_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          branch?: string
          created_at?: string
          degree_course?: string
          description?: string
          display_order?: number
          id?: string
          is_archived?: boolean
          path_type?: string
          semester?: string
          title: string
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          branch?: string
          created_at?: string
          degree_course?: string
          description?: string
          display_order?: number
          id?: string
          is_archived?: boolean
          path_type?: string
          semester?: string
          title?: string
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learning_paths_workspace_owner_fk"
            columns: ["workspace_id", "user_id"]
            isOneToOne: false
            referencedRelation: "learning_workspaces"
            referencedColumns: ["id", "owner_id"]
          },
        ]
      }
      learning_workspaces: {
        Row: {
          created_at: string
          description: string
          id: string
          is_default: boolean
          name: string
          owner_id: string
          updated_at: string
          workspace_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          is_default?: boolean
          name: string
          owner_id: string
          updated_at?: string
          workspace_type?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_default?: boolean
          name?: string
          owner_id?: string
          updated_at?: string
          workspace_type?: string
        }
        Relationships: []
      }
      modules: {
        Row: {
          created_at: string
          description: string
          display_order: number
          id: string
          is_archived: boolean
          subject_id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          is_archived?: boolean
          subject_id: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          is_archived?: boolean
          subject_id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "modules_subject_user_fk"
            columns: ["subject_id", "user_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      onboarding_status: {
        Row: {
          completed: boolean
          completed_at: string | null
          current_step: number
          selected_purposes: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          current_step?: number
          selected_purposes?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          current_step?: number
          selected_purposes?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_path: string | null
          created_at: string
          full_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          created_at?: string
          full_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          full_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      roadmap_template_activities: {
        Row: {
          activity_type: string
          created_at: string
          description: string
          display_order: number
          id: string
          source_origin: string
          template_topic_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_type?: string
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          source_origin?: string
          template_topic_id: string
          title: string
          updated_at?: string
        }
        Update: {
          activity_type?: string
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          source_origin?: string
          template_topic_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_template_activities_template_topic_id_fkey"
            columns: ["template_topic_id"]
            isOneToOne: false
            referencedRelation: "roadmap_template_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_template_modules: {
        Row: {
          created_at: string
          description: string
          display_order: number
          id: string
          template_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          template_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          template_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_template_modules_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "roadmap_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_template_topics: {
        Row: {
          created_at: string
          description: string
          difficulty: string
          display_order: number
          estimated_minutes: number
          id: string
          prerequisites: string[]
          priority: string
          source_reference: string
          template_id: string
          template_module_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          difficulty?: string
          display_order?: number
          estimated_minutes?: number
          id?: string
          prerequisites?: string[]
          priority?: string
          source_reference?: string
          template_id: string
          template_module_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          difficulty?: string
          display_order?: number
          estimated_minutes?: number
          id?: string
          prerequisites?: string[]
          priority?: string
          source_reference?: string
          template_id?: string
          template_module_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_template_topics_module_fk"
            columns: ["template_module_id", "template_id"]
            isOneToOne: false
            referencedRelation: "roadmap_template_modules"
            referencedColumns: ["id", "template_id"]
          },
          {
            foreignKeyName: "roadmap_template_topics_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "roadmap_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_templates: {
        Row: {
          accent: string
          category: string
          created_at: string
          description: string
          display_order: number
          expected_concept_count: number
          icon_key: string
          id: string
          is_published: boolean
          is_starter: boolean
          short_title: string
          slug: string
          source_reference: string
          source_seeded: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent?: string
          category?: string
          created_at?: string
          description?: string
          display_order?: number
          expected_concept_count?: number
          icon_key?: string
          id?: string
          is_published?: boolean
          is_starter?: boolean
          short_title: string
          slug: string
          source_reference?: string
          source_seeded?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          accent?: string
          category?: string
          created_at?: string
          description?: string
          display_order?: number
          expected_concept_count?: number
          icon_key?: string
          id?: string
          is_published?: boolean
          is_starter?: boolean
          short_title?: string
          slug?: string
          source_reference?: string
          source_seeded?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          accent: string
          branch: string
          category: string
          created_at: string
          degree_course: string
          description: string
          display_order: number
          icon_key: string
          id: string
          is_academic: boolean
          is_archived: boolean
          learning_path_id: string
          planned_topics_count: number
          semester: string
          short_title: string
          subject_code: string
          template_id: string | null
          title: string
          updated_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          accent?: string
          branch?: string
          category?: string
          created_at?: string
          degree_course?: string
          description?: string
          display_order?: number
          icon_key?: string
          id?: string
          is_academic?: boolean
          is_archived?: boolean
          learning_path_id: string
          planned_topics_count?: number
          semester?: string
          short_title?: string
          subject_code?: string
          template_id?: string | null
          title: string
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          accent?: string
          branch?: string
          category?: string
          created_at?: string
          degree_course?: string
          description?: string
          display_order?: number
          icon_key?: string
          id?: string
          is_academic?: boolean
          is_archived?: boolean
          learning_path_id?: string
          planned_topics_count?: number
          semester?: string
          short_title?: string
          subject_code?: string
          template_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subjects_path_user_fk"
            columns: ["learning_path_id", "user_id"]
            isOneToOne: false
            referencedRelation: "learning_paths"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "subjects_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "roadmap_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subjects_workspace_owner_fk"
            columns: ["workspace_id", "user_id"]
            isOneToOne: false
            referencedRelation: "learning_workspaces"
            referencedColumns: ["id", "owner_id"]
          },
        ]
      }
      topic_activities: {
        Row: {
          activity_type: string
          completed: boolean
          created_at: string
          description: string
          display_order: number
          id: string
          source_origin: string
          title: string
          topic_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_type?: string
          completed?: boolean
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          source_origin?: string
          title: string
          topic_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activity_type?: string
          completed?: boolean
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          source_origin?: string
          title?: string
          topic_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_activities_topic_user_fk"
            columns: ["topic_id", "user_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      topic_progress: {
        Row: {
          completed_at: string | null
          id: string
          started_at: string | null
          status: string
          topic_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          started_at?: string | null
          status?: string
          topic_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          started_at?: string | null
          status?: string
          topic_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_progress_topic_user_fk"
            columns: ["topic_id", "user_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      topics: {
        Row: {
          created_at: string
          description: string
          difficulty: string
          display_order: number
          estimated_minutes: number
          id: string
          is_archived: boolean
          module_id: string
          origin_kind: string
          prerequisites: string[]
          priority: string
          subject_id: string
          suggested_task: string
          template_topic_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          difficulty?: string
          display_order?: number
          estimated_minutes?: number
          id?: string
          is_archived?: boolean
          module_id: string
          origin_kind?: string
          prerequisites?: string[]
          priority?: string
          subject_id: string
          suggested_task?: string
          template_topic_id?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          difficulty?: string
          display_order?: number
          estimated_minutes?: number
          id?: string
          is_archived?: boolean
          module_id?: string
          origin_kind?: string
          prerequisites?: string[]
          priority?: string
          subject_id?: string
          suggested_task?: string
          template_topic_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topics_module_subject_user_fk"
            columns: ["module_id", "subject_id", "user_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id", "subject_id", "user_id"]
          },
          {
            foreignKeyName: "topics_template_topic_id_fkey"
            columns: ["template_topic_id"]
            isOneToOne: false
            referencedRelation: "roadmap_template_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      user_learning_goals: {
        Row: {
          created_at: string
          description: string
          id: string
          status: string
          target_date: string | null
          title: string
          updated_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          status?: string
          target_date?: string | null
          title: string
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          status?: string
          target_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_learning_goals_workspace_owner_fk"
            columns: ["workspace_id", "user_id"]
            isOneToOne: false
            referencedRelation: "learning_workspaces"
            referencedColumns: ["id", "owner_id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          created_at: string
          daily_study_goal_minutes: number
          learning_language: string
          notification_preferences: NonNullable<Json>
          theme_preference: string
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_study_goal_minutes?: number
          learning_language?: string
          notification_preferences?: NonNullable<Json>
          theme_preference?: string
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_study_goal_minutes?: number
          learning_language?: string
          notification_preferences?: NonNullable<Json>
          theme_preference?: string
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roadmap_enrollments: {
        Row: {
          enrolled_at: string
          id: string
          learning_path_id: string | null
          subject_id: string | null
          template_id: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          enrolled_at?: string
          id?: string
          learning_path_id?: string | null
          subject_id?: string | null
          template_id: string
          user_id: string
          workspace_id: string
        }
        Update: {
          enrolled_at?: string
          id?: string
          learning_path_id?: string | null
          subject_id?: string | null
          template_id?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roadmap_enrollments_path_fk"
            columns: ["learning_path_id", "user_id"]
            isOneToOne: false
            referencedRelation: "learning_paths"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "user_roadmap_enrollments_subject_fk"
            columns: ["subject_id", "user_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "user_roadmap_enrollments_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "roadmap_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roadmap_enrollments_workspace_fk"
            columns: ["workspace_id", "user_id"]
            isOneToOne: false
            referencedRelation: "learning_workspaces"
            referencedColumns: ["id", "owner_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          role?: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      complete_onboarding: {
        Args: {
          p_daily_goal_minutes?: number
          p_full_name?: string
          p_purposes?: string[]
          p_workspace_name?: string
          p_workspace_type?: string
        }
        Returns: string
      }
      current_user_role: { Args: Record<PropertyKey, never>; Returns: string }
      enroll_in_roadmap: {
        Args: { p_template_id: string; p_workspace_id?: string }
        Returns: string
      }
      get_admin_foundation_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          onboarded_users: number
          total_goals: number
          total_users: number
          total_workspaces: number
        }[]
      }
      import_syllabus_into_subject: {
        Args: { p_modules: Json; p_subject_id: string }
        Returns: Json
      }
      is_admin_or_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      provision_confirmed_owner: {
        Args: { target_email: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

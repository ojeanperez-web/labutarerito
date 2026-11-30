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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      budget_items: {
        Row: {
          actual_value: number
          category: string
          created_at: string
          description: string
          id: string
          org_id: string
          phase_id: string | null
          planned_value: number
          project_id: string
          updated_at: string
        }
        Insert: {
          actual_value?: number
          category?: string
          created_at?: string
          description?: string
          id?: string
          org_id?: string
          phase_id?: string | null
          planned_value?: number
          project_id: string
          updated_at?: string
        }
        Update: {
          actual_value?: number
          category?: string
          created_at?: string
          description?: string
          id?: string
          org_id?: string
          phase_id?: string | null
          planned_value?: number
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_items_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "project_phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_checkins: {
        Row: {
          blockers_tags: string[] | null
          created_at: string
          date: string
          energy_score: number
          focus_score: number
          honor_goal: string | null
          humor_score: number
          id: string
          mood_score: number
          note: string | null
          org_id: string
          user_id: string
        }
        Insert: {
          blockers_tags?: string[] | null
          created_at?: string
          date?: string
          energy_score?: number
          focus_score?: number
          honor_goal?: string | null
          humor_score?: number
          id?: string
          mood_score?: number
          note?: string | null
          org_id?: string
          user_id: string
        }
        Update: {
          blockers_tags?: string[] | null
          created_at?: string
          date?: string
          energy_score?: number
          focus_score?: number
          honor_goal?: string | null
          humor_score?: number
          id?: string
          mood_score?: number
          note?: string | null
          org_id?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_checkouts: {
        Row: {
          created_at: string
          date: string
          day_score: number
          id: string
          note: string | null
          org_id: string
          proud_moment: string | null
          user_id: string
          weighted_tags: string[] | null
        }
        Insert: {
          created_at?: string
          date?: string
          day_score?: number
          id?: string
          note?: string | null
          org_id?: string
          proud_moment?: string | null
          user_id: string
          weighted_tags?: string[] | null
        }
        Update: {
          created_at?: string
          date?: string
          day_score?: number
          id?: string
          note?: string | null
          org_id?: string
          proud_moment?: string | null
          user_id?: string
          weighted_tags?: string[] | null
        }
        Relationships: []
      }
      focus_sessions: {
        Row: {
          created_at: string
          end_at: string | null
          id: string
          interruptions_count: number | null
          minutes: number | null
          org_id: string
          start_at: string
          task_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          end_at?: string | null
          id?: string
          interruptions_count?: number | null
          minutes?: number | null
          org_id?: string
          start_at?: string
          task_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          end_at?: string | null
          id?: string
          interruptions_count?: number | null
          minutes?: number | null
          org_id?: string
          start_at?: string
          task_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_sessions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      help_requests: {
        Row: {
          assigned_to_user_id: string | null
          blocker_type: Database["public"]["Enums"]["blocker_type"] | null
          created_at: string
          id: string
          org_id: string
          reason_text: string
          requested_by_user_id: string
          resolved_at: string | null
          status: Database["public"]["Enums"]["help_request_status"]
          task_id: string | null
        }
        Insert: {
          assigned_to_user_id?: string | null
          blocker_type?: Database["public"]["Enums"]["blocker_type"] | null
          created_at?: string
          id?: string
          org_id?: string
          reason_text?: string
          requested_by_user_id: string
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["help_request_status"]
          task_id?: string | null
        }
        Update: {
          assigned_to_user_id?: string | null
          blocker_type?: Database["public"]["Enums"]["blocker_type"] | null
          created_at?: string
          id?: string
          org_id?: string
          reason_text?: string
          requested_by_user_id?: string
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["help_request_status"]
          task_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "help_requests_assigned_to_user_id_fkey"
            columns: ["assigned_to_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      inactivity_events: {
        Row: {
          detected_at: string
          id: string
          org_id: string
          resolved_at: string | null
          task_id: string | null
          threshold_minutes: number
          user_id: string
          user_response:
            | Database["public"]["Enums"]["inactivity_response"]
            | null
        }
        Insert: {
          detected_at?: string
          id?: string
          org_id?: string
          resolved_at?: string | null
          task_id?: string | null
          threshold_minutes?: number
          user_id: string
          user_response?:
            | Database["public"]["Enums"]["inactivity_response"]
            | null
        }
        Update: {
          detected_at?: string
          id?: string
          org_id?: string
          resolved_at?: string | null
          task_id?: string | null
          threshold_minutes?: number
          user_id?: string
          user_response?:
            | Database["public"]["Enums"]["inactivity_response"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "inactivity_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      measurements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          items: string
          org_id: string
          period: string
          project_id: string
          status: Database["public"]["Enums"]["measurement_status"]
          updated_at: string
          value: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          items?: string
          org_id?: string
          period?: string
          project_id: string
          status?: Database["public"]["Enums"]["measurement_status"]
          updated_at?: string
          value?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          items?: string
          org_id?: string
          period?: string
          project_id?: string
          status?: Database["public"]["Enums"]["measurement_status"]
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "measurements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean | null
          link_url: string | null
          org_id: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          link_url?: string | null
          org_id?: string
          title?: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          link_url?: string | null
          org_id?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      nr1_actions: {
        Row: {
          action_text: string
          closed_at: string | null
          due_date: string | null
          evidence_text: string | null
          id: string
          owner_id: string | null
          report_id: string
          status: string
        }
        Insert: {
          action_text?: string
          closed_at?: string | null
          due_date?: string | null
          evidence_text?: string | null
          id?: string
          owner_id?: string | null
          report_id: string
          status?: string
        }
        Update: {
          action_text?: string
          closed_at?: string | null
          due_date?: string | null
          evidence_text?: string | null
          id?: string
          owner_id?: string | null
          report_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "nr1_actions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nr1_actions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "nr1_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      nr1_reports: {
        Row: {
          category: Database["public"]["Enums"]["nr1_category"]
          created_at: string
          created_by_user_id: string | null
          description: string
          frequency: Database["public"]["Enums"]["nr1_frequency"]
          id: string
          is_anonymous: boolean | null
          org_id: string
          severity: Database["public"]["Enums"]["nr1_severity"]
          squad_id: string | null
          status: Database["public"]["Enums"]["nr1_status"]
        }
        Insert: {
          category?: Database["public"]["Enums"]["nr1_category"]
          created_at?: string
          created_by_user_id?: string | null
          description?: string
          frequency?: Database["public"]["Enums"]["nr1_frequency"]
          id?: string
          is_anonymous?: boolean | null
          org_id?: string
          severity?: Database["public"]["Enums"]["nr1_severity"]
          squad_id?: string | null
          status?: Database["public"]["Enums"]["nr1_status"]
        }
        Update: {
          category?: Database["public"]["Enums"]["nr1_category"]
          created_at?: string
          created_by_user_id?: string | null
          description?: string
          frequency?: Database["public"]["Enums"]["nr1_frequency"]
          id?: string
          is_anonymous?: boolean | null
          org_id?: string
          severity?: Database["public"]["Enums"]["nr1_severity"]
          squad_id?: string | null
          status?: Database["public"]["Enums"]["nr1_status"]
        }
        Relationships: [
          {
            foreignKeyName: "nr1_reports_squad_id_fkey"
            columns: ["squad_id"]
            isOneToOne: false
            referencedRelation: "squads"
            referencedColumns: ["id"]
          },
        ]
      }
      prevision_sync: {
        Row: {
          created_at: string
          id: string
          last_synced_at: string | null
          prevision_project_id: string
          prevision_type: string
          project_id: string
          sync_config: Json
        }
        Insert: {
          created_at?: string
          id?: string
          last_synced_at?: string | null
          prevision_project_id: string
          prevision_type?: string
          project_id: string
          sync_config?: Json
        }
        Update: {
          created_at?: string
          id?: string
          last_synced_at?: string | null
          prevision_project_id?: string
          prevision_type?: string
          project_id?: string
          sync_config?: Json
        }
        Relationships: [
          {
            foreignKeyName: "prevision_sync_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          id: string
          manager_id: string | null
          name: string
          org_id: string | null
          squad_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          id?: string
          manager_id?: string | null
          name?: string
          org_id?: string | null
          squad_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          id?: string
          manager_id?: string | null
          name?: string
          org_id?: string | null
          squad_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_members: {
        Row: {
          created_at: string
          id: string
          profile_id: string
          project_id: string
          role: string
        }
        Insert: {
          created_at?: string
          id?: string
          profile_id: string
          project_id: string
          role?: string
        }
        Update: {
          created_at?: string
          id?: string
          profile_id?: string
          project_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_members_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_phases: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          name: string
          org_id: string
          progress_percent: number
          project_id: string
          sort_order: number
          start_date: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          name: string
          org_id?: string
          progress_percent?: number
          project_id: string
          sort_order?: number
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          name?: string
          org_id?: string
          progress_percent?: number
          project_id?: string
          sort_order?: number
          start_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_phases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_squads: {
        Row: {
          created_at: string
          id: string
          project_id: string
          squad_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          project_id: string
          squad_id: string
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string
          squad_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_squads_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_squads_squad_id_fkey"
            columns: ["squad_id"]
            isOneToOne: false
            referencedRelation: "squads"
            referencedColumns: ["id"]
          },
        ]
      }
      project_templates: {
        Row: {
          created_at: string
          created_by: string
          default_duration_days: number | null
          default_status: string
          description: string
          emoji: string
          id: string
          label: string
          org_id: string
          phases: Json
          squad_ids: string[] | null
          wbs_template_id: string | null
        }
        Insert: {
          created_at?: string
          created_by: string
          default_duration_days?: number | null
          default_status?: string
          description?: string
          emoji?: string
          id?: string
          label: string
          org_id?: string
          phases?: Json
          squad_ids?: string[] | null
          wbs_template_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          default_duration_days?: number | null
          default_status?: string
          description?: string
          emoji?: string
          id?: string
          label?: string
          org_id?: string
          phases?: Json
          squad_ids?: string[] | null
          wbs_template_id?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          address: string | null
          budget: number | null
          client_name: string | null
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          name: string
          org_id: string
          progress_percent: number | null
          responsible_id: string | null
          squad_id: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["project_status"]
          updated_at: string
        }
        Insert: {
          address?: string | null
          budget?: number | null
          client_name?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name: string
          org_id?: string
          progress_percent?: number | null
          responsible_id?: string | null
          squad_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Update: {
          address?: string | null
          budget?: number | null
          client_name?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name?: string
          org_id?: string
          progress_percent?: number | null
          responsible_id?: string | null
          squad_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_squad_id_fkey"
            columns: ["squad_id"]
            isOneToOne: false
            referencedRelation: "squads"
            referencedColumns: ["id"]
          },
        ]
      }
      reminders: {
        Row: {
          created_at: string
          enabled: boolean | null
          id: string
          interval_minutes: number
          meeting_mode_enabled: boolean | null
          org_id: string
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          type: Database["public"]["Enums"]["reminder_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          enabled?: boolean | null
          id?: string
          interval_minutes?: number
          meeting_mode_enabled?: boolean | null
          org_id?: string
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          type: Database["public"]["Enums"]["reminder_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean | null
          id?: string
          interval_minutes?: number
          meeting_mode_enabled?: boolean | null
          org_id?: string
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          type?: Database["public"]["Enums"]["reminder_type"]
          user_id?: string
        }
        Relationships: []
      }
      squad_members: {
        Row: {
          id: string
          joined_at: string
          squad_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          squad_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          squad_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "squad_members_squad_id_fkey"
            columns: ["squad_id"]
            isOneToOne: false
            referencedRelation: "squads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "squad_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      squads: {
        Row: {
          created_at: string
          director_id: string | null
          id: string
          manager_id: string | null
          name: string
          org_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          director_id?: string | null
          id?: string
          manager_id?: string | null
          name: string
          org_id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          director_id?: string | null
          id?: string
          manager_id?: string | null
          name?: string
          org_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "squads_director_id_fkey"
            columns: ["director_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "squads_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_checklist_items: {
        Row: {
          assigned_to: string | null
          collaborator_ids: string[]
          created_at: string
          due_date: string | null
          id: string
          is_done: boolean | null
          is_na: boolean
          parent_id: string | null
          sort_order: number
          task_id: string
          text: string
          wbs_code: string | null
        }
        Insert: {
          assigned_to?: string | null
          collaborator_ids?: string[]
          created_at?: string
          due_date?: string | null
          id?: string
          is_done?: boolean | null
          is_na?: boolean
          parent_id?: string | null
          sort_order?: number
          task_id: string
          text: string
          wbs_code?: string | null
        }
        Update: {
          assigned_to?: string | null
          collaborator_ids?: string[]
          created_at?: string
          due_date?: string | null
          id?: string
          is_done?: boolean | null
          is_na?: boolean
          parent_id?: string | null
          sort_order?: number
          task_id?: string
          text?: string
          wbs_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_checklist_items_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_checklist_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "task_checklist_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_checklist_items_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_comments: {
        Row: {
          created_at: string
          id: string
          task_id: string
          text: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          task_id: string
          text: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          task_id?: string
          text?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_decisions: {
        Row: {
          created_at: string
          decision_text: string
          id: string
          task_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          decision_text: string
          id?: string
          task_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          decision_text?: string
          id?: string
          task_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_decisions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_decisions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_dependencies: {
        Row: {
          depends_on_task_id: string
          id: string
          task_id: string
        }
        Insert: {
          depends_on_task_id: string
          id?: string
          task_id: string
        }
        Update: {
          depends_on_task_id?: string
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_dependencies_depends_on_task_id_fkey"
            columns: ["depends_on_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_dependencies_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_squads: {
        Row: {
          created_at: string
          id: string
          role: string
          squad_id: string
          task_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: string
          squad_id: string
          task_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          squad_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_squads_squad_id_fkey"
            columns: ["squad_id"]
            isOneToOne: false
            referencedRelation: "squads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_squads_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_status_events: {
        Row: {
          changed_at: string
          from_status: Database["public"]["Enums"]["task_status"] | null
          id: string
          task_id: string
          to_status: Database["public"]["Enums"]["task_status"]
          user_id: string | null
        }
        Insert: {
          changed_at?: string
          from_status?: Database["public"]["Enums"]["task_status"] | null
          id?: string
          task_id: string
          to_status: Database["public"]["Enums"]["task_status"]
          user_id?: string | null
        }
        Update: {
          changed_at?: string
          from_status?: Database["public"]["Enums"]["task_status"] | null
          id?: string
          task_id?: string
          to_status?: Database["public"]["Enums"]["task_status"]
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_status_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_status_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          actual_minutes: number | null
          collaborator_ids: string[] | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          estimate_minutes: number | null
          first_progress_at: string | null
          id: string
          is_na: boolean
          org_id: string
          owner_id: string | null
          phase_id: string | null
          priority: Database["public"]["Enums"]["task_priority"]
          project_id: string | null
          purpose: string | null
          reopened_count: number | null
          squad_id: string | null
          start_at: string | null
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
        }
        Insert: {
          actual_minutes?: number | null
          collaborator_ids?: string[] | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          estimate_minutes?: number | null
          first_progress_at?: string | null
          id?: string
          is_na?: boolean
          org_id?: string
          owner_id?: string | null
          phase_id?: string | null
          priority?: Database["public"]["Enums"]["task_priority"]
          project_id?: string | null
          purpose?: string | null
          reopened_count?: number | null
          squad_id?: string | null
          start_at?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
        }
        Update: {
          actual_minutes?: number | null
          collaborator_ids?: string[] | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          estimate_minutes?: number | null
          first_progress_at?: string | null
          id?: string
          is_na?: boolean
          org_id?: string
          owner_id?: string | null
          phase_id?: string | null
          priority?: Database["public"]["Enums"]["task_priority"]
          project_id?: string | null
          purpose?: string | null
          reopened_count?: number | null
          squad_id?: string | null
          start_at?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "project_phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_squad_id_fkey"
            columns: ["squad_id"]
            isOneToOne: false
            referencedRelation: "squads"
            referencedColumns: ["id"]
          },
        ]
      }
      timesheet_entries: {
        Row: {
          activity_description: string
          created_at: string
          date: string
          hours: number
          id: string
          org_id: string
          project_id: string
          task_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          activity_description?: string
          created_at?: string
          date?: string
          hours?: number
          id?: string
          org_id?: string
          project_id: string
          task_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          activity_description?: string
          created_at?: string
          date?: string
          hours?: number
          id?: string
          org_id?: string
          project_id?: string
          task_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "timesheet_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_entries_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wbs_templates: {
        Row: {
          created_at: string
          created_by: string
          description: string
          emoji: string
          id: string
          label: string
          org_id: string
          themes: Json
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string
          emoji?: string
          id?: string
          label: string
          org_id?: string
          themes?: Json
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string
          emoji?: string
          id?: string
          label?: string
          org_id?: string
          themes?: Json
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      coordinator_can_manage_profile: {
        Args: { _coord_user_id: string; _profile_id: string }
        Returns: boolean
      }
      coordinator_can_manage_squad: {
        Args: { _coord_user_id: string; _squad_id: string }
        Returns: boolean
      }
      get_profile_emails: {
        Args: never
        Returns: {
          email: string
          user_id: string
        }[]
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_visible_user_ids: { Args: { _user_id: string }; Returns: string[] }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_protected_profile: { Args: { _profile_id: string }; Returns: boolean }
      user_can_see_project: {
        Args: { _project_id: string; _user_id: string }
        Returns: boolean
      }
      user_can_see_task: {
        Args: { _task_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "DIRECTOR"
        | "MANAGER"
        | "COORDINATOR"
        | "COLLABORATOR"
        | "HR_SST"
      blocker_type:
        | "dependency"
        | "lack_of_info"
        | "priority"
        | "tool"
        | "person"
        | "other"
      help_request_status: "OPEN" | "IN_PROGRESS" | "RESOLVED"
      inactivity_response:
        | "continue"
        | "pause"
        | "forgot_close"
        | "not_in_task"
        | "help_request"
        | "dismiss"
      measurement_status: "PENDING" | "SUBMITTED" | "APPROVED" | "PAID"
      nr1_category: "psychosocial" | "ergonomic" | "safety" | "other"
      nr1_frequency: "once" | "recurring"
      nr1_severity: "low" | "medium" | "high" | "critical"
      nr1_status: "NEW" | "TRIAGED" | "IN_ACTION" | "CLOSED"
      project_status:
        | "PLANNING"
        | "IN_PROGRESS"
        | "COMPLETED"
        | "ON_HOLD"
        | "MARKET_RESEARCH"
        | "FEASIBILITY_STUDY"
        | "MUNICIPAL_APPROVAL"
        | "STATE_APPROVAL"
        | "INCORPORATION"
      reminder_type: "water" | "stand_up" | "stretch" | "eyes_rest" | "breathe"
      task_priority: "low" | "medium" | "high" | "critical"
      task_status: "BACKLOG" | "TODO" | "DOING" | "BLOCKED" | "DONE"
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
  public: {
    Enums: {
      app_role: [
        "DIRECTOR",
        "MANAGER",
        "COORDINATOR",
        "COLLABORATOR",
        "HR_SST",
      ],
      blocker_type: [
        "dependency",
        "lack_of_info",
        "priority",
        "tool",
        "person",
        "other",
      ],
      help_request_status: ["OPEN", "IN_PROGRESS", "RESOLVED"],
      inactivity_response: [
        "continue",
        "pause",
        "forgot_close",
        "not_in_task",
        "help_request",
        "dismiss",
      ],
      measurement_status: ["PENDING", "SUBMITTED", "APPROVED", "PAID"],
      nr1_category: ["psychosocial", "ergonomic", "safety", "other"],
      nr1_frequency: ["once", "recurring"],
      nr1_severity: ["low", "medium", "high", "critical"],
      nr1_status: ["NEW", "TRIAGED", "IN_ACTION", "CLOSED"],
      project_status: [
        "PLANNING",
        "IN_PROGRESS",
        "COMPLETED",
        "ON_HOLD",
        "MARKET_RESEARCH",
        "FEASIBILITY_STUDY",
        "MUNICIPAL_APPROVAL",
        "STATE_APPROVAL",
        "INCORPORATION",
      ],
      reminder_type: ["water", "stand_up", "stretch", "eyes_rest", "breathe"],
      task_priority: ["low", "medium", "high", "critical"],
      task_status: ["BACKLOG", "TODO", "DOING", "BLOCKED", "DONE"],
    },
  },
} as const

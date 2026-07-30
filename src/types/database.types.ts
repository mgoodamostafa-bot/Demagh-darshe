import { SaaSProfile, SaaSWorkspace, WorkspaceMember } from './saas';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          nickname: string | null;
          avatar_url: string | null;
          bio: string | null;
          subscription_tier: 'free' | 'pro' | 'business' | 'enterprise';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name: string;
          nickname?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          subscription_tier?: 'free' | 'pro' | 'business' | 'enterprise';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string;
          nickname?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          subscription_tier?: 'free' | 'pro' | 'business' | 'enterprise';
          created_at?: string;
          updated_at?: string;
        };
      };
      workspaces: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          owner_id: string;
          subscription_tier: 'free' | 'pro' | 'business' | 'enterprise';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          owner_id: string;
          subscription_tier?: 'free' | 'pro' | 'business' | 'enterprise';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          owner_id?: string;
          subscription_tier?: 'free' | 'pro' | 'business' | 'enterprise';
          created_at?: string;
          updated_at?: string;
        };
      };
      workspace_members: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          role: 'owner' | 'admin' | 'member' | 'viewer';
          joined_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          user_id: string;
          role?: 'owner' | 'admin' | 'member' | 'viewer';
          joined_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          user_id?: string;
          role?: 'owner' | 'admin' | 'member' | 'viewer';
          joined_at?: string;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}

// Domain Model Adapters/Mappers
export function mapDbProfileToDomain(row: Database['public']['Tables']['profiles']['Row']): SaaSProfile {
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    nickname: row.nickname || undefined,
    avatarUrl: row.avatar_url || undefined,
    bio: row.bio || undefined,
    subscriptionTier: row.subscription_tier,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapDbWorkspaceToDomain(row: Database['public']['Tables']['workspaces']['Row']): SaaSWorkspace {
  return {
    id: row.id,
    name: row.name,
    description: row.description || undefined,
    ownerId: row.owner_id,
    subscriptionTier: row.subscription_tier,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapDbMemberToDomain(row: Database['public']['Tables']['workspace_members']['Row']): WorkspaceMember {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    userId: row.user_id,
    role: row.role,
    joinedAt: row.joined_at,
  };
}

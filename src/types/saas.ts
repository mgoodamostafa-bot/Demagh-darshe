/**
 * SaaS Foundation & Multi-User Architecture Types
 */

import { UserProfile, UserSettings } from './index';

export type SubscriptionTier = 'free' | 'pro' | 'business' | 'enterprise';

export interface SaaSUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaaSProfile {
  id: string;
  userId: string;
  fullName: string;
  nickname?: string;
  avatarUrl?: string;
  bio?: string;
  subscriptionTier: SubscriptionTier;
  onboarded?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaaSWorkspace {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  subscriptionTier: SubscriptionTier;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joinedAt: string;
}

export interface UserSession {
  id: string;
  userId: string;
  token: string;
  deviceInfo?: string;
  expiresAt: string;
  createdAt: string;
}

export interface WorkspaceAIConfig {
  workspaceId: string;
  provider: 'gemini' | 'openai' | 'claude' | 'custom';
  apiKey?: string;
  preferredModel: string;
  systemPrompt?: string;
  updatedAt: string;
}

export interface CloudSyncStatus {
  lastSyncedAt?: string;
  pendingSyncCount: number;
  status: 'synced' | 'syncing' | 'error' | 'offline';
}

/**
 * Common audit fields for SaaS entities.
 * All core domain entities will be extended or mapped with these fields.
 */
export interface SaaSBaseEntity {
  id: string;
  workspaceId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

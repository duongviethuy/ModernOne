export type ApiEndpointProtocol =
  | "openai-images-edit"
  | "openai-images-gen"
  | "openai-chat"
  | "gemini-native";

export type AiCapability = "image" | "chat";

export interface AiProviderConfig {
  id: string;
  slug: string;
  name: string;
  baseUrl: string;
  authHeader: string;
  authPrefix: string;
  isActive: boolean;
  notes: string;
  createdAt?: string;
}

export interface AiModelConfig {
  id: string;
  providerId: string;
  name: string;
  capability: AiCapability;
  endpointPath: string;
  protocol: ApiEndpointProtocol;
  modelId: string;
  isActive: boolean;
  notes: string;
  createdAt?: string;
}

export interface AiKeyVaultItem {
  id: string;
  providerId: string;
  label: string;
  apiKey: string;
  isDefault: boolean;
  isActive: boolean;
  usageCount: number;
  lastUsedAt: string | null;
  notes: string;
  createdAt?: string;
}

export interface UserProviderKeyAssignment {
  id: string;
  userId: string;
  providerId: string;
  aiKeyId: string;
}

export function formatEndpointDisplayUrl(ep: {
  baseUrl: string;
  endpointPath: string;
}): string {
  const base = ep.baseUrl.trim().replace(/\/+$/, "");
  const path = ep.endpointPath.trim();
  if (!path) return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

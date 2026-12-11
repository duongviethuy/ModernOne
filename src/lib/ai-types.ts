export type ApiEndpointProtocol =
  | "openai-images-edit"
  | "openai-images-gen"
  | "openai-chat"
  | "gemini-native";

export type ApiEndpointType = "image" | "chat";

export interface ApiEndpointConfig {
  id: string;
  name: string;
  endpointType: ApiEndpointType;
  provider: string;
  baseUrl: string;
  endpointPath: string;
  protocol: ApiEndpointProtocol;
  defaultModel: string;
  authHeader: string;
  authPrefix: string;
  providerApiKey: string;
  isActive: boolean;
  notes: string;
  createdAt?: string;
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

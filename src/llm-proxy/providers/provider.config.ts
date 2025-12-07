export type ProviderName = 'openai' | 'anthropic' | 'google' | 'xai';

export interface ProviderConfig {
  name: ProviderName;
  baseUrl: string;
}

export const PROVIDER_ENDPOINTS: Record<ProviderName, string> = {
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com/v1',
  google: 'https://generativelanguage.googleapis.com/v1beta/openai',
  xai: 'https://api.x.ai/v1',
};

// 2025년 12월 기준 최신 모델 매핑
export const MODEL_TO_PROVIDER: Record<string, ProviderName> = {
  // OpenAI (2025년 최신)
  'gpt-4.1': 'openai',
  'gpt-4.1-mini': 'openai',
  'gpt-4.1-nano': 'openai',
  'o3': 'openai',
  'o3-pro': 'openai',
  'o4-mini': 'openai',
  // OpenAI (레거시)
  'gpt-4o': 'openai',
  'gpt-4o-mini': 'openai',
  'gpt-4-turbo': 'openai',
  'gpt-3.5-turbo': 'openai',

  // Anthropic Claude (2025년 최신)
  'claude-opus-4.5': 'anthropic',
  'claude-sonnet-4.5': 'anthropic',
  'claude-haiku-4.5': 'anthropic',
  'claude-opus-4.1': 'anthropic',
  'claude-sonnet-4': 'anthropic',
  'claude-opus-4': 'anthropic',
  // Anthropic (레거시)
  'claude-3-5-sonnet-20241022': 'anthropic',
  'claude-3-5-haiku-20241022': 'anthropic',
  'claude-3-opus-20240229': 'anthropic',

  // Google Gemini (2025년 최신)
  'gemini-3.0-pro': 'google',
  'gemini-3.0-flash': 'google',
  'gemini-3.0-deep-think': 'google',
  'gemini-2.5-pro': 'google',
  'gemini-2.5-flash': 'google',
  'gemini-2.5-flash-lite': 'google',
  // Google (레거시)
  'gemini-2.0-flash': 'google',
  'gemini-1.5-pro': 'google',
  'gemini-1.5-flash': 'google',

  // xAI Grok (2025년 최신)
  'grok-3': 'xai',
  'grok-3-mini': 'xai',
  'grok-4': 'xai',
  // xAI (레거시)
  'grok-2': 'xai',
  'grok-beta': 'xai',
};

export const SUPPORTED_MODELS = Object.keys(MODEL_TO_PROVIDER);

export function getProviderForModel(model: string): ProviderName | null {
  return MODEL_TO_PROVIDER[model] || null;
}

import type { ProviderConfig, ModelConfig } from './types';

/**
 * Registre déclaratif central des fournisseurs d'IA.
 *
 * Ordre de priorité (1 = prioritaire → 10 = repli) :
 *  - Paliers 1..7 : Offres 100 % gratuites / quotas permanents (Groq, Cerebras,
 *    Google AI Studio, Mistral, OpenRouter :free, Zhipu BigModel Flash, SambaNova)
 *  - Paliers 8..9 : Repli payant à coût minime (DeepSeek officiel, Z.ai GLM-5.3-Flash)
 *  - Palier 10    : Repli tertiaire existant (TokenHarbor)
 *
 * Aucun fournisseur sans clé API renseignée dans l'environnement n'est sollicité.
 */
export const PROVIDERS_REGISTRY: ProviderConfig[] = [
  {
    id: 'groq',
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
    envKeyName: 'GROQ_API_KEYS',
    envModelsName: 'GROQ_MODELS',
    defaultPriority: 1, // Priorité 1 : Ultra-rapide, 1 000 RPD / 30 RPM gratuit
    timeoutMs: 8_000,
    defaultModels: [
      {
        id: 'openai/gpt-oss-120b',
        profile: 'reasoning',
        maxTokensFloor: 1400,
        extraBody: { reasoning_effort: 'low' },
      },
      {
        id: 'openai/gpt-oss-20b',
        profile: 'fast',
        maxTokensFloor: 1200,
        extraBody: { reasoning_effort: 'low' },
      },
      { id: 'qwen/qwen3.8-27b', profile: 'reasoning', maxTokensFloor: 1400 },
    ],
  },
  {
    id: 'cerebras',
    name: 'Cerebras',
    baseUrl: 'https://api.cerebras.ai/v1/chat/completions',
    envKeyName: 'CEREBRAS_API_KEYS',
    envModelsName: 'CEREBRAS_MODELS',
    defaultPriority: 2, // Priorité 2 : 1 850–3 000 tok/s, 1M TPD gratuit (Qwen 3.8 & GPT-OSS)
    timeoutMs: 6_000,
    defaultModels: [
      { id: 'qwen-3.8-27b', profile: 'reasoning', maxTokensFloor: 1400 },
      { id: 'gpt-oss-120b', profile: 'reasoning', maxTokensFloor: 1400 },
    ],
  },
  {
    id: 'google',
    name: 'Google AI Studio',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    envKeyName: 'GEMINI_API_KEYS',
    envModelsName: 'GEMINI_MODELS',
    defaultPriority: 3, // Priorité 3 : 15 RPM / 1 500 RPD gratuit, excellent français
    timeoutMs: 8_000,
    defaultModels: [
      { id: 'gemini-3.5-flash-lite', profile: 'fast' },
      { id: 'gemini-3.8-flash', profile: 'reasoning' },
      { id: 'gemini-2.5-flash', profile: 'fast' },
    ],
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    baseUrl: 'https://api.mistral.ai/v1/chat/completions',
    envKeyName: 'MISTRAL_API_KEYS',
    envModelsName: 'MISTRAL_MODELS',
    defaultPriority: 4, // Priorité 4 : 60 RPM gratuit (Experiment tier), français natif
    timeoutMs: 8_000,
    defaultModels: [
      { id: 'mistral-medium-3-5-128b', profile: 'reasoning' },
      { id: 'mistral-small-latest', profile: 'fast' },
    ],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
    envKeyName: 'OPENROUTER_API_KEY',
    envModelsName: 'OPENROUTER_MODELS',
    defaultPriority: 5, // Priorité 5 : Agrégateur gratuit (:free) avec bascule auto
    timeoutMs: 7_000,
    customHeaders: {
      'HTTP-Referer': 'https://chess-analyzer.local',
      'X-Title': 'Chess Analyzer Coach',
    },
    defaultModels: [
      { id: 'deepseek/deepseek-chat:free', profile: 'fast' },
      { id: 'openrouter/free', profile: 'fast' },
      { id: 'deepseek/deepseek-r1:free', profile: 'reasoning', maxTokensFloor: 1600 },
    ],
  },
  {
    id: 'zhipu',
    name: 'Zhipu BigModel',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    envKeyName: 'ZHIPU_API_KEYS',
    envModelsName: 'ZHIPU_MODELS',
    defaultPriority: 6, // Priorité 6 : Modèles GLM Flash gratuits à vie
    timeoutMs: 8_000,
    defaultModels: [
      { id: 'glm-4.7-flash', profile: 'fast' },
      { id: 'glm-4-flash', profile: 'fast' },
    ],
  },
  {
    id: 'sambanova',
    name: 'SambaNova',
    baseUrl: 'https://api.sambanova.ai/v1/chat/completions',
    envKeyName: 'SAMBANOVA_API_KEYS',
    envModelsName: 'SAMBANOVA_MODELS',
    defaultPriority: 7, // Priorité 7 : DeepSeek gratuit rapide (quota journalier réduit)
    timeoutMs: 8_000,
    defaultModels: [
      { id: 'deepseek-v3-2-preview', profile: 'fast' },
      { id: 'deepseek-v3-1', profile: 'fast' },
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/chat/completions',
    envKeyName: 'DEEPSEEK_API_KEYS',
    envModelsName: 'DEEPSEEK_MODELS',
    defaultPriority: 8, // Priorité 8 : Repli coût ultra-minime ($0.003–$0.15/1M + 5M gratuits)
    timeoutMs: 10_000,
    defaultModels: [
      { id: 'deepseek-flash', profile: 'fast' },
      { id: 'deepseek-v4-pro', profile: 'reasoning', maxTokensFloor: 1400 },
    ],
  },
  {
    id: 'zai',
    name: 'Z.ai',
    baseUrl: 'https://api.z.ai/api/paas/v4/chat/completions',
    envKeyName: 'ZAI_API_KEYS',
    envModelsName: 'ZAI_MODELS',
    defaultPriority: 9, // Priorité 9 : GLM-5.3-Flash ($0.15/1M) & GLM-4.7 en secours minime
    timeoutMs: 10_000,
    defaultModels: [
      { id: 'glm-5.3-flash', profile: 'fast', maxTokensFloor: 1400 },
      { id: 'glm-5.3-flashx', profile: 'fast', maxTokensFloor: 1400 },
      { id: 'glm-4.7', profile: 'reasoning', maxTokensFloor: 1400 },
    ],
  },
  {
    id: 'tokenharbor',
    name: 'TokenHarbor',
    baseUrl: 'https://tokenharbor.ai/v1/chat/completions',
    envKeyName: 'TOKENHARBOR_API_KEYS',
    envModelsName: 'TOKENHARBOR_MODELS',
    defaultPriority: 10, // Priorité 10 : Repli tertiaire existant
    timeoutMs: 8_000,
    defaultModels: [
      { id: 'deepseek-v4.1-flash:free', profile: 'fast' },
      { id: 'deepseek-v4-flash:free', profile: 'fast' },
      { id: 'mimo-v2.6-flash:free', profile: 'general' },
    ],
  },
];

/**
 * Résout les clés API configurées dans l'environnement pour un fournisseur.
 * Supporte le nom pluriel (ex: GROQ_API_KEYS) ou singulier (ex: GROQ_API_KEY).
 */
export function resolveKeysForProvider(config: ProviderConfig): string[] {
  const raw =
    process.env[config.envKeyName] ||
    process.env[config.envKeyName.replace(/S$/, '')] ||
    '';

  if (!raw.trim()) return [];

  return raw
    .split(',')
    .map(k => k.trim())
    .filter(Boolean);
}

/**
 * Résout la liste des modèles pour un fournisseur.
 * Si une variable d'environnement surcharge les modèles (ex: GROQ_MODELS),
 * elle prend le pas sur les modèles par défaut du registre.
 */
export function resolveModelsForProvider(config: ProviderConfig): ModelConfig[] {
  const envModels = config.envModelsName ? process.env[config.envModelsName] : undefined;

  if (envModels && envModels.trim().length > 0) {
    const ids = envModels.split(',').map(m => m.trim()).filter(Boolean);
    return ids.map(id => {
      // Retrouve le profil par défaut si connu
      const existing = config.defaultModels.find(
        m => (typeof m === 'string' ? m : m.id) === id
      );
      if (existing && typeof existing === 'object') return existing;
      return { id, profile: 'fast' };
    });
  }

  return config.defaultModels.map(m => (typeof m === 'string' ? { id: m, profile: 'fast' } : m));
}

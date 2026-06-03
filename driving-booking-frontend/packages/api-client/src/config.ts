import type { AppEnv } from './types'

type EnvLike = Record<string, string | undefined>

const asBoolean = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined) {
    return fallback
  }

  return value === 'true'
}

const asNumber = (value: string | undefined, fallback: number): number => {
  if (value === undefined) {
    return fallback
  }

  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    return fallback
  }

  return parsed
}

export const buildAppEnv = (env: EnvLike): AppEnv => ({
  apiBaseUrl: env.VITE_API_BASE_URL ?? '/api/v1',
  wsBaseUrl: env.VITE_WS_BASE_URL ?? '/ws',
  featureWsMessage: asBoolean(env.VITE_FEATURE_WS_MESSAGE, true),
  featureMockAuth: asBoolean(env.VITE_FEATURE_MOCK_AUTH, true),
  messagePollIntervalMs: Math.max(
    5_000,
    Math.min(120_000, asNumber(env.VITE_MESSAGE_POLL_INTERVAL_MS, 30_000)),
  ),
  releaseChannel: env.VITE_RELEASE_CHANNEL ?? 'stable',
})

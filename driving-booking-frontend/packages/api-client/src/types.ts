export type AppEnv = {
  apiBaseUrl: string
  wsBaseUrl: string
  featureWsMessage: boolean
  featureMockAuth: boolean
  messagePollIntervalMs: number
  releaseChannel: string
}

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  headers?: Record<string, string>
  signal?: AbortSignal
}

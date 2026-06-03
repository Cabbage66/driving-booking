import { HttpClient, buildAppEnv } from '@driving-booking/api-client'

export const appEnv = buildAppEnv(import.meta.env as Record<string, string | undefined>)

export const apiClient = new HttpClient(appEnv.apiBaseUrl)

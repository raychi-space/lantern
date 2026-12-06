import { publicApi } from '@/shared/api/publicApi'
import type { DiscoveryPage } from './types'

export async function readingDiscovery(
  query: URLSearchParams,
  timeout = 5000,
): Promise<DiscoveryPage | null> {
  return publicApi<DiscoveryPage>('reading/discovery?' + query, timeout)
}

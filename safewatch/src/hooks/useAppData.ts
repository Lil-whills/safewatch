import { useSyncExternalStore } from 'react'
import { getAppData, subscribeAppData } from '../services/storage'

export function useAppData() {
  return useSyncExternalStore(subscribeAppData, getAppData, getAppData)
}

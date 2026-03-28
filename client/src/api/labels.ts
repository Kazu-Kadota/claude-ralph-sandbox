import { useQuery } from '@tanstack/react-query'
import { api } from './client'
import type { Label } from '../types'

export function useLabels() {
  return useQuery({
    queryKey: ['labels'],
    queryFn: () => api.get<Label[]>('/labels'),
  })
}

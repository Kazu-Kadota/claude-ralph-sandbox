import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import type { Label } from '../types'

export function useLabels() {
  return useQuery({
    queryKey: ['labels'],
    queryFn: () => api.get<Label[]>('/labels'),
  })
}

export function useCreateLabel() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { name: string; color: string }) =>
      api.post<Label>('/labels', input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['labels'] })
    },
  })
}

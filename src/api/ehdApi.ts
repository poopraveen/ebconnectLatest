import { useMutation, useQuery } from '@tanstack/react-query'
import { apiClient } from './apiClient'

export function useAuthenticate() {
  return useMutation({
    mutationFn: (body: { tokenId: string; caseId: string; dob: string }) =>
      apiClient.post('/uat-ext/pub/ebconnect/external/authenticate/', body).then(r => r.data),
  })
}

export function useCategoryData() {
  return useMutation({
    mutationFn: () =>
      apiClient.post('/uat-ext/pub/ebconnect/external/categoryData/', {}).then(r => r.data),
  })
}

export function useBaseQuestions() {
  return useQuery({
    queryKey: ['baseQuestions'],
    queryFn: () =>
      apiClient.post('/uat-ext/pub/ebconnect/external/baseQuestions/', { tokenId: '' }).then(r => r.data),
  })
}

export function useReflexiveQuestions() {
  return useMutation({
    mutationFn: (ruleId: string) =>
      apiClient.post('/uat-ext/pub/ebconnect/external/reflexiveQuestions/', { tokenId: '', ruleId }).then(r => r.data),
  })
}

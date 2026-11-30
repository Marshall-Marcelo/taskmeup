import { useMutation,useQueryClient } from '@tanstack/react-query';
import type { LoginCredentials } from '@taskmeup/shared';

import { authService } from '@/features/auth/service/auth';
import { queryKeys } from '@/lib/query-keys';

export function useLoginAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      authService.login(credentials),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.user.current(), data.user);
    },
  });
}

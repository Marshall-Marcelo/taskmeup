import { useMutation } from '@tanstack/react-query';
import type { NewUser } from '@taskmeup/shared';

import { authService } from '@/features/auth/service/auth';

export function useRegisterAccount() {
  return useMutation({
    mutationFn: (newUser: NewUser) => authService.register(newUser),
  });
}

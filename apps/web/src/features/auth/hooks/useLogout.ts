import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { authService } from '@/features/auth/service/auth';

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: (data) => {
      queryClient.clear();
      toast.success(data.message);
      window.location.reload();
    },
  });
}

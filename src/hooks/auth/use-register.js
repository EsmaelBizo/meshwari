import { useMutation } from '@tanstack/react-query';
import { register } from '../../services/api/auth.api';

export function useRegister() {
  return useMutation({
    mutationFn: ({ firstName, lastName, fullName, phone, password, role }) =>
      register({ firstName, lastName, fullName, phone, password, role }),
  });
}

export default useRegister;

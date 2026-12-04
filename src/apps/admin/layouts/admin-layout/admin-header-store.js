import { createContext, useContext } from 'react';

export const AdminHeaderContext = createContext({
  breadcrumb: '',
  actions: null,
  setHeaderConfig: () => {},
});

export function useAdminHeader() {
  return useContext(AdminHeaderContext);
}

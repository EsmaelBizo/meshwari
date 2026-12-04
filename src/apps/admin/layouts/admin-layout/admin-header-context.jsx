import { createContext, useContext, useState } from 'react';

const AdminHeaderContext = createContext({
  breadcrumb: '',
  actions: null,
  setHeaderConfig: () => {},
});

export function AdminHeaderProvider({ children }) {
  const [config, setConfig] = useState({ breadcrumb: '', actions: null });

  return (
    <AdminHeaderContext.Provider
      value={{
        breadcrumb: config.breadcrumb,
        actions: config.actions,
        setHeaderConfig: setConfig,
      }}
    >
      {children}
    </AdminHeaderContext.Provider>
  );
}

export function useAdminHeader() {
  return useContext(AdminHeaderContext);
}

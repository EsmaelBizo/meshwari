import { useState } from 'react';
import { AdminHeaderContext } from './admin-header-store';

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

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type ConnectivityState = 'ONLINE' | 'OFFLINE' | 'CONNECTING' | 'LIMITED_CONNECTIVITY';

interface NetworkContextType {
  status: ConnectivityState;
  refreshNetworkStatus: () => Promise<ConnectivityState>;
}

const NetworkContext = createContext<NetworkContextType>({
  status: 'ONLINE',
  refreshNetworkStatus: async () => 'ONLINE'
});

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<ConnectivityState>(
    typeof navigator !== 'undefined' ? (navigator.onLine ? 'ONLINE' : 'OFFLINE') : 'ONLINE'
  );

  const refreshNetworkStatus = useCallback(async (): Promise<ConnectivityState> => {
    if (typeof window === 'undefined') return 'ONLINE';
    if (!navigator.onLine) {
      setStatus('OFFLINE');
      return 'OFFLINE';
    }

    setStatus('CONNECTING');
    try {
      const res = await fetch('/api/ping', { method: 'HEAD', cache: 'no-store' });
      const next: ConnectivityState = res.ok ? 'ONLINE' : 'LIMITED_CONNECTIVITY';
      setStatus(next);
      return next;
    } catch {
      setStatus('LIMITED_CONNECTIVITY');
      return 'LIMITED_CONNECTIVITY';
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      void refreshNetworkStatus();
    };

    const handleOffline = () => setStatus('OFFLINE');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    if (navigator.onLine) {
      void refreshNetworkStatus();
    } else {
      setStatus('OFFLINE');
    }

    // FA-081: no perpetual polling. Connectivity is driven by the
    // online/offline events above plus the initial check; consumers that
    // hit a failed API call can invoke refreshNetworkStatus() on demand
    // (it performs the single /api/ping probe) instead of the whole app
    // pinging every 30 s for its entire lifetime.
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [refreshNetworkStatus]);

  return (
    <NetworkContext.Provider value={{ status, refreshNetworkStatus }}>
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => useContext(NetworkContext);


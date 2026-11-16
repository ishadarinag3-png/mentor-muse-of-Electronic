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

    // Periodic check every 30s
    const interval = setInterval(() => {
      if (navigator.onLine) {
        fetch('/api/ping', { method: 'HEAD', cache: 'no-store' })
          .then(res => {
            if (res.ok) setStatus('ONLINE');
            else setStatus('LIMITED_CONNECTIVITY');
          })
          .catch(() => setStatus('LIMITED_CONNECTIVITY'));
      } else {
        setStatus('OFFLINE');
      }
    }, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [refreshNetworkStatus]);

  return (
    <NetworkContext.Provider value={{ status, refreshNetworkStatus }}>
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => useContext(NetworkContext);


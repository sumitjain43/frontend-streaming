import { createContext, useContext, useState } from 'react';

const SubscriptionContext = createContext();

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};

export const SubscriptionProvider = ({ children }) => {
  const [refreshProfile, setRefreshProfile] = useState(false);

  const triggerProfileRefresh = () => {
    console.log('SubscriptionContext: Triggering profile refresh');
    setRefreshProfile(prev => !prev);
  };

  return (
    <SubscriptionContext.Provider value={{ refreshProfile, triggerProfileRefresh }}>
      {children}
    </SubscriptionContext.Provider>
  );
};
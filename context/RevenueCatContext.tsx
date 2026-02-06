import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Platform } from 'react-native';
import Purchases, { LOG_LEVEL, CustomerInfo } from 'react-native-purchases';
import { REVENUECAT_API_KEY } from '@/constants/revenuecat';

interface RevenueCatContextType {
  customerInfo: CustomerInfo | null;
  isLoading: boolean;
  isPro: boolean;
  restorePurchases: () => Promise<void>;
}

const RevenueCatContext = createContext<RevenueCatContextType | undefined>(undefined);

export function RevenueCatProvider({ children }: { children: ReactNode }) {
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initRevenueCat = async () => {
      try {
        // Enable verbose logging for debugging
        Purchases.setLogLevel(LOG_LEVEL.VERBOSE);

        // Configure with Test Store API key (works for both platforms)
        Purchases.configure({ apiKey: REVENUECAT_API_KEY });

        // Get initial customer info
        const info = await Purchases.getCustomerInfo();
        setCustomerInfo(info);
      } catch (error) {
        console.error('RevenueCat initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initRevenueCat();

    // Listen for customer info updates
    const customerInfoListener = Purchases.addCustomerInfoUpdateListener((info) => {
      setCustomerInfo(info);
    });

    return () => {
      customerInfoListener.remove();
    };
  }, []);

  const restorePurchases = async () => {
    try {
      const info = await Purchases.restorePurchases();
      setCustomerInfo(info);
    } catch (error) {
      console.error('Restore purchases error:', error);
      throw error;
    }
  };

  // Check if user has active entitlement (customize entitlement ID as needed)
  const isPro = customerInfo?.entitlements.active['pro'] !== undefined;

  return (
    <RevenueCatContext.Provider
      value={{
        customerInfo,
        isLoading,
        isPro,
        restorePurchases,
      }}>
      {children}
    </RevenueCatContext.Provider>
  );
}

export function useRevenueCat() {
  const context = useContext(RevenueCatContext);
  if (context === undefined) {
    throw new Error('useRevenueCat must be used within a RevenueCatProvider');
  }
  return context;
}

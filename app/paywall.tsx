import { useRouter } from 'expo-router';
import RevenueCatUI from 'react-native-purchases-ui';

export default function PaywallScreen() {
  const router = useRouter();

  return (
    <RevenueCatUI.Paywall
      onDismiss={() => router.back()}
      onPurchaseCompleted={({ customerInfo }) => {
        console.log('Purchase completed:', customerInfo);
        router.back();
      }}
      onRestoreCompleted={({ customerInfo }) => {
        console.log('Restore completed:', customerInfo);
        router.back();
      }}
      onPurchaseError={({ error }) => {
        console.error('Purchase error:', error);
      }}
    />
  );
}

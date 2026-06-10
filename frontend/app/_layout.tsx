import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { useTrackingStore } from '@/store/trackingStore';
import { NotificationWatcher } from '@/components/cola/NotificationWatcher';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: 1000,
    },
  },
});

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const loadFromStorage = useTrackingStore((s) => s.loadFromStorage);

  useEffect(() => {
    loadFromStorage();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <NotificationWatcher />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="urgencia/[id]"
          options={{
            headerShown: true,
            headerTitle: 'Detalle Urgencia',
            headerBackTitle: 'Volver',
            headerTintColor: '#E53935',
            headerStyle: { backgroundColor: '#FFFFFF' },
            headerShadowVisible: false,
            presentation: 'card',
          }}
        />
      </Stack>
      <StatusBar style="dark" />
    </QueryClientProvider>
  );
}

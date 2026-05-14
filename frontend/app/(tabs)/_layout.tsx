import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Mapa',
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Info',
        }}
      />
    </Tabs>
  );
}
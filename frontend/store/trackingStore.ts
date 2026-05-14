import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Urgencia } from '@/types/urgencia';
import type { Notificacion } from '@/types/notificacion';

const STORAGE_KEY = '@turnosalud_tracking';

interface TrackingData {
  codigoAcceso: string;
  urgencia: Pick<Urgencia, '_id' | 'nombre' | 'comuna' | 'direccion'>;
  triage: number;
  horaIngreso: string;
}

interface TrackingState {
  tracking: TrackingData | null;
  isLoaded: boolean;
  localNotifications: Notificacion[];
  setTracking: (data: TrackingData) => Promise<void>;
  clearTracking: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
  addLocalNotification: (n: Notificacion) => void;
  clearLocalNotifications: () => void;
}

export const useTrackingStore = create<TrackingState>((set) => ({
  tracking: null,
  isLoaded: false,
  localNotifications: [],

  setTracking: async (data) => {
    set({ tracking: data, localNotifications: [] });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  clearTracking: async () => {
    set({ tracking: null, localNotifications: [] });
    await AsyncStorage.removeItem(STORAGE_KEY);
  },

  loadFromStorage: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const tracking = stored ? (JSON.parse(stored) as TrackingData) : null;
      set({ tracking, isLoaded: true });
    } catch {
      set({ isLoaded: true });
    }
  },

  addLocalNotification: (n) =>
    set((state) => ({
      localNotifications: [n, ...state.localNotifications],
    })),

  clearLocalNotifications: () => set({ localNotifications: [] }),
}));

export type { TrackingData };

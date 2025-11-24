import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Centralized app state using Zustand for scalability with localStorage persistence
export const useAppStore = create(
  persist(
    devtools((set, get) => ({
      userRole: 'collector',
      sidebarOpen: true,
      activeTab: 'dashboard',
      readings: [
        {
          id: 'R001',
          customerName: 'John Doe',
          meterNumber: '2012625982',
          town: 'Adumasa',
          previousReading: 4500,
          currentReading: 4800,
          meterPhoto: null,
          customerPhoto: null,
          readingDate: '2025-11-20',
          collector: 'Samuel Mensah',
          status: 'collected',
          processed: true,
          billGenerated: true,
          amount: 150,
          paid: false,
          units: 300
        }
      ],

  // transient UI fields
  draftCapturedImage: null,

  setDraftImage: (dataUrl) => set({ draftCapturedImage: dataUrl }),
  clearDraftImage: () => set({ draftCapturedImage: null }),

      setUserRole: (role) => set({ userRole: role }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setActiveTab: (tab) => set({ activeTab: tab }),

      addReading: (reading) => set(state => ({ readings: [...state.readings, reading] })),
      updateReading: (id, patch) => set(state => ({ readings: state.readings.map(r => r.id === id ? { ...r, ...patch } : r) })),
      replaceReadings: (newReadings) => set({ readings: newReadings })
    })), {
      name: 'ecg-app-store'
    }
  )
);
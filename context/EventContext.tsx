import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { getHives, getPublicHives, deleteHive as deleteHiveApi } from '@/api/API';

interface Hive {
  _id: string;
  hiveName: string;
  description: string;
  coverImage: string;
  privacyMode: string;
  isTemporary: boolean;
  eventDate?: string;
  expiryDate?: string;
  user: {
    _id: string;
    name: string;
    profileImage?: string;
  };
  images: any[];
  videos: any[];
  members: any[];
  createdAt: string;
}

interface EventContextType {
  hives: Hive[];
  publicHives: Hive[];
  loading: boolean;
  fetchHives: () => Promise<void>;
  fetchPublicHives: () => Promise<void>;
  deleteHive: (hiveId: string) => Promise<void>;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

export const EventProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hives, setHives] = useState<Hive[]>([]);
  const [publicHives, setPublicHives] = useState<Hive[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHives = async () => {
    try {
      setLoading(true);
      const res = await getHives();
      setHives(res.data.hives || []);
    } catch (error) {
      console.error('Error fetching hives:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicHives = async () => {
    try {
      setLoading(true);
      const res = await getPublicHives();
      setPublicHives(res.data.hives || []);
    } catch (error) {
      console.error('Error fetching public hives:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteHive = async (hiveId: string) => {
    try {
      await deleteHiveApi(hiveId);
      setHives(prev => prev.filter(h => h._id !== hiveId));
    } catch (error) {
      console.error('Error deleting hive:', error);
    }
  };

  return (
    <EventContext.Provider value={{
      hives,
      publicHives,
      loading,
      fetchHives,
      fetchPublicHives,
      deleteHive,
    }}>
      {children}
    </EventContext.Provider>
  );
};

export const useEvents = () => {
  const context = useContext(EventContext);
  if (context === undefined) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
};

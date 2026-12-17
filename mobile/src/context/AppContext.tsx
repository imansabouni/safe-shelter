import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/api';
import { UserData } from '../types/user';

interface AppContextType {
  userData: UserData | null;
  setUserData: React.Dispatch<React.SetStateAction<UserData | null>>;
  login: (data: Partial<UserData>) => void;
  logout: () => void;
  language: 'tr' | 'en' | 'ar';
  setLanguage: (lang: 'tr' | 'en' | 'ar') => void;
  hasUnread: boolean;
  setHasUnread: (val: boolean) => void;
  checkNotifications: () => Promise<void>;
  markNotificationsRead: () => void;
  globalAlert: string | null;
  setGlobalAlert: (val: string | null) => void;
  hasPromptedHealth: boolean;
  setHasPromptedHealth: (val: boolean) => void;
  pendingSosRequests: any[];
  addPendingSosRequest: (req: any) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Saved on the device so a login, the chosen language and unsent SOS requests
// survive the app being closed (important when there is no internet).
const STORAGE_KEYS = {
  user: 'safeshelter:user',
  language: 'safeshelter:language',
  pendingSos: 'safeshelter:pendingSos',
};

const isNetworkError = (err: any) =>
  !err?.response ||
  err.code === 'ECONNABORTED' ||
  String(err?.message || '').toLowerCase().includes('network');

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [language, setLanguage] = useState<'tr' | 'en' | 'ar'>('tr');
  const [hasUnread, setHasUnread] = useState(false);
  const [lastSeenId, setLastSeenId] = useState(0);
  const [globalAlert, setGlobalAlert] = useState<string | null>(null);
  const [hasPromptedHealth, setHasPromptedHealth] = useState(false);
  const [pendingSosRequests, setPendingSosRequests] = useState<any[]>([]);
  const pendingSosRequestsRef = useRef(pendingSosRequests);
  const isSyncingRef = useRef(false);
  const [storageLoaded, setStorageLoaded] = useState(false);

  // Restore saved state once at startup.
  useEffect(() => {
    (async () => {
      try {
        const [[, user], [, lang], [, pending]] = await AsyncStorage.multiGet([
          STORAGE_KEYS.user,
          STORAGE_KEYS.language,
          STORAGE_KEYS.pendingSos,
        ]);
        if (user) setUserData(JSON.parse(user));
        if (lang === 'tr' || lang === 'en' || lang === 'ar') setLanguage(lang);
        if (pending) {
          const saved = JSON.parse(pending);
          if (Array.isArray(saved)) setPendingSosRequests(saved);
        }
      } catch (e) {
        console.log('Could not restore saved state:', e);
      } finally {
        setStorageLoaded(true);
      }
    })();
  }, []);

  // Keep storage in sync (only after the first restore, so we never overwrite it with empty state).
  useEffect(() => {
    if (!storageLoaded) return;
    if (userData) AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(userData)).catch(() => {});
    else AsyncStorage.removeItem(STORAGE_KEYS.user).catch(() => {});
  }, [userData, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.language, language).catch(() => {});
  }, [language, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.pendingSos, JSON.stringify(pendingSosRequests)).catch(() => {});
  }, [pendingSosRequests, storageLoaded]);

  useEffect(() => {
    pendingSosRequestsRef.current = pendingSosRequests;
  }, [pendingSosRequests]);

  const addPendingSosRequest = useCallback((req: any) => {
    setPendingSosRequests(prev => [...prev, req]);
  }, []);

  const checkNotifications = useCallback(async () => {
    try {
      const response = await api.get('/notifications');
      if (response.data && response.data.length > 0) {
        const latestId = response.data[0].id;
        if (latestId > lastSeenId) {
          setHasUnread(true);
          setGlobalAlert(response.data[0].title || "Yeni bildiriminiz var");
          setLastSeenId(latestId);
        }
      }
    } catch (error) {
      console.log('Notification poll error:', error);
    }
  }, [lastSeenId, setGlobalAlert]);

  const checkNearbyFriends = useCallback(async () => {
    if (!userData?.user_code) return;
    try {
      const res = await api.get(`/friends/${userData.user_code}`);
      const friends = res.data.friends || [];
      
      // Filter friends who are 'outside' and simulate distance
      const nearby = friends.filter((f: any) => {
        return f.status === 'outside'; // Simplified for poll demonstration
      });

      if (nearby.length > 0) {
        setGlobalAlert(`${nearby.length} arkadaşın şu an yakında!`);
        // Auto hide after 10 seconds
        setTimeout(() => setGlobalAlert(null), 10000);
      }
    } catch (e) { 
      console.log("Global Poll Error:", e); 
    }
  }, [userData?.user_code]);

  const login = (data: any) => {
    console.log("SİSTEME KAYDEDİLEN KULLANICI (DEBUG):", data);
    setUserData(data);
  };

  const logout = () => {
    setUserData(null);
    setHasPromptedHealth(false);
  };

  useEffect(() => {
    // Poll for notifications every minute
    const notifTimer = setInterval(checkNotifications, 60000);
    // Poll for nearby friends every 5 minutes (as requested)
    const friendTimer = setInterval(checkNearbyFriends, 300000);
    
    // Offline queue processing every 5 seconds.
    // isSyncingRef stops a new run from starting while the previous one is still
    // waiting on the server, which used to send the same SOS request several times.
    const offlineSyncTimer = setInterval(async () => {
      const currentRequests = pendingSosRequestsRef.current;
      if (currentRequests.length === 0 || isSyncingRef.current) return;
      isSyncingRef.current = true;

      const done: any[] = [];
      let syncedCount = 0;
      try {
        for (const req of currentRequests) {
          try {
            await api.post('help-requests', req);
            done.push(req);
            syncedCount++;
          } catch (err: any) {
            if (isNetworkError(err)) break; // still offline: keep the rest for later
            done.push(req); // server rejected it: drop it so the queue does not get stuck
            console.log('SOS sync error (removed from queue):', err.message);
          }
        }
      } finally {
        if (done.length > 0) {
          // Functional update keeps requests that were added while we were syncing.
          setPendingSosRequests(prev => prev.filter(r => !done.includes(r)));
        }
        isSyncingRef.current = false;
      }

      if (syncedCount > 0) {
        setGlobalAlert('İnternet bağlantısı sağlandı. Bekleyen talepleriniz gönderildi.');
        setTimeout(() => setGlobalAlert(null), 5000);
      }
    }, 5000);

    return () => {
      clearInterval(notifTimer);
      clearInterval(friendTimer);
      clearInterval(offlineSyncTimer);
    };
  }, [checkNotifications, checkNearbyFriends]);

  return (
    <AppContext.Provider value={{ 
      userData, setUserData, 
      login, logout,
      language, setLanguage, 
      hasUnread, setHasUnread,
      checkNotifications,
      markNotificationsRead: () => setHasUnread(false),
      globalAlert,
      setGlobalAlert,
      hasPromptedHealth,
      setHasPromptedHealth,
      pendingSosRequests,
      addPendingSosRequest
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

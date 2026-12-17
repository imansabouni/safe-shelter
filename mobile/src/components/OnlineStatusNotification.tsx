import React, { useEffect, useState, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Animated, 
  Platform,
  Dimensions
} from 'react-native';
import * as Network from 'expo-network';
import { 
  Wifi as LucideWifi, 
  WifiOff as LucideWifiOff, 
  CheckCircle as LucideCheckCircle, 
  RefreshCw as LucideRefreshCw 
} from 'lucide-react-native';

// Silencing IDE errors for hybrid environment
const Wifi = LucideWifi as any;
const WifiOff = LucideWifiOff as any;
const CheckCircle = LucideCheckCircle as any;
const RefreshCw = LucideRefreshCw as any;


interface OnlineStatusNotificationProps {
  language: 'tr' | 'en' | 'ar';
  /** Number of SOS requests waiting to be sent; shown while offline and synced when back online. */
  pendingCount?: number;
}

export default function OnlineStatusNotification({ language = 'tr', pendingCount = 0 }: OnlineStatusNotificationProps) {
  const network = Network.useNetworkState();
  // Until the first reading arrives, assume online so nothing flashes at startup.
  // isInternetReachable can be null on Android while it is still checking.
  const isOnline = network.isConnected !== false && network.isInternetReachable !== false;

  const [showNotification, setShowNotification] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);
  const isSyncing = isOnline && wasOffline && pendingCount > 0;
  const syncComplete = isOnline && wasOffline && pendingCount === 0;

  const slideAnim = useRef(new Animated.Value(-150)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const content = {
    tr: { online: 'Çevrimiçi', offline: 'Çevrimdışı', onlineMessage: 'İnternet bağlantısı yeniden kuruldu', offlineMessage: 'İnternet bağlantısı kesildi. Çevrimdışı haritalar kullanılabilir.', pending: 'bekleyen SOS talebi, bağlantı gelince gönderilecek.', syncing: 'Bekleyen talepler gönderiliyor...', syncComplete: 'Tekrar çevrimiçisiniz', syncCompleteDesc: 'Tüm veriler güncellendi' },
    en: { online: 'Online', offline: 'Offline', onlineMessage: 'Internet connection restored', offlineMessage: 'No internet connection. Offline maps are available.', pending: 'pending SOS request(s), will be sent when back online.', syncing: 'Sending pending requests...', syncComplete: 'Back online', syncCompleteDesc: 'All data updated' },
    ar: { online: 'متصل', offline: 'غير متصل', onlineMessage: 'تم استعادة الاتصال بالإنترنت', offlineMessage: 'لا يوجد اتصال بالإنترنت. الخرائط بدون إنترنت متاحة.', pending: 'طلب SOS بانتظار الإرسال عند عودة الاتصال.', syncing: 'جاري إرسال الطلبات المعلقة...', syncComplete: 'عاد الاتصال', syncCompleteDesc: 'تم تحديث جميع البيانات' }
  };

  const t = content[language] || content.tr;

  const animateIn = () => {
    setShowNotification(true);
    Animated.spring(slideAnim, {
      toValue: Platform.OS === 'ios' ? 60 : 40,
      useNativeDriver: true,
      bounciness: 8
    }).start();
  };

  const animateOut = () => {
    Animated.timing(slideAnim, {
      toValue: -150,
      duration: 500,
      useNativeDriver: true
    }).start(() => {
      setShowNotification(false);
      setWasOffline(false);
    });
  };

  // Offline: stay visible. Back online: show progress, then hide once nothing is pending.
  useEffect(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (!isOnline) {
      setWasOffline(true);
      animateIn();
    } else if (wasOffline && pendingCount === 0) {
      hideTimer.current = setTimeout(animateOut, 3000);
    }
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, pendingCount, wasOffline]);

  if (!showNotification) return null;

  const isSuccess = isOnline && syncComplete;
  const isWarning = !isOnline;

  return (
    <Animated.View style={[
      styles.container,
      { transform: [{ translateY: slideAnim }] },
      isWarning && styles.warningBg,
      isSyncing && styles.syncBg,
      isSuccess && styles.successBg
    ]}>
      <View style={styles.iconBox}>
        {!isOnline ? (
          <WifiOff size={20} color="#EF4444" />
        ) : isSyncing ? (
          <RefreshCw size={20} color="#3B82F6" />
        ) : (
          <CheckCircle size={20} color="#10B981" />
        )}
      </View>
      <View style={styles.textBox}>
        <Text style={styles.title}>
          {!isOnline ? t.offline : isSyncing ? t.syncing : t.syncComplete}
        </Text>
        <Text style={styles.desc}>
          {!isOnline
            ? pendingCount > 0 ? `${pendingCount} ${t.pending}` : t.offlineMessage
            : isSyncing ? t.syncing : t.syncCompleteDesc}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 20,
    right: 20,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    zIndex: 9999,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 },
      android: { elevation: 10 }
    }),
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  warningBg: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  syncBg: { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' },
  successBg: { backgroundColor: '#F0FDF4', borderColor: '#DCFCE7' },
  iconBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
  textBox: { flex: 1 },
  title: { fontSize: 12, fontWeight: '900', color: '#111827', marginBottom: 1 },
  desc: { fontSize: 10, color: '#6B7280', fontWeight: '600' }
});

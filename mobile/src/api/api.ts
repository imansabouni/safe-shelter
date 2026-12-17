import axios from 'axios';
import Constants from 'expo-constants';

// API adresi sırası:
// 1. EXPO_PUBLIC_API_URL (build sırasında verilir, örn. EAS ortam değişkeni)
// 2. Geliştirme modunda Expo'nun çalıştığı bilgisayarın IP'si (WiFi değişse de çalışır)
// 3. Varsayılan adres
const DEFAULT_HOST = '1.1.12.11'; // Node.js proxy üzerinden geçiyoruz (Firewall bypass)
const devHost = __DEV__ ? Constants.expoConfig?.hostUri?.split(':')[0] : undefined;

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || `http://${devHost || DEFAULT_HOST}:8082/api/`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // Bağlantı süresini biraz daha artırdık
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  }
});

delete api.defaults.headers.common['Authorization'];

// Gerekirse Token eklemek için Interceptor
api.interceptors.request.use((config) => {
  // Eğer elinizde bir token varsa buraya ekleyebilirsiniz:
  // const token = 'BURAYA_TOKEN_GELECEK';
  // if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

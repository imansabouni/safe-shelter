// Why we do (not) have the user's position. Shown instead of a distance,
// so a missing position is never displayed as "0 km".
export type LocationStatus = 'locating' | 'ready' | 'off' | 'denied' | 'unavailable';

const LABELS = {
  tr: { locating: 'Konum alınıyor...', off: 'Konum kapalı', denied: 'Konum izni yok', unavailable: 'Konum alınamadı' },
  en: { locating: 'Locating...', off: 'Location is off', denied: 'No location permission', unavailable: 'Location unavailable' },
  ar: { locating: 'جارٍ تحديد الموقع...', off: 'الموقع مغلق', denied: 'لا يوجد إذن للموقع', unavailable: 'تعذر تحديد الموقع' },
};

export const getLocationStatusLabel = (status: LocationStatus, language: 'tr' | 'en' | 'ar' = 'tr') =>
  LABELS[language][status === 'ready' ? 'locating' : status];

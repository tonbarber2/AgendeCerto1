
const CACHE_NAME = 'agendecerto-v1';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/index.tsx',
  '/metadata.json',
  '/App.tsx',
  '/types.ts',
  '/hooks/useLocalStorage.ts',
  '/contexts/AppContext.tsx',
  '/components/icons/CalendarIcon.tsx',
  '/components/icons/DollarSignIcon.tsx',
  '/components/icons/SettingsIcon.tsx',
  '/components/Header.tsx',
  '/components/BookingLinkModal.tsx',
  '/components/BookingFlow.tsx',
  '/components/AdminDashboard.tsx',
  '/components/admin/ServiceEditor.tsx',
  '/components/admin/CalendarView.tsx',
  '/components/admin/FinancialReport.tsx',
  '/components/icons/BriefcaseIcon.tsx',
  '/components/admin/SettingsView.tsx',
  '/components/icons/UsersIcon.tsx',
  '/components/icons/UserCircleIcon.tsx',
  '/components/admin/ProfessionalEditor.tsx',
  '/components/admin/AdminBookingModal.tsx',
  '/components/admin/AdminLogin.tsx',
  '/favicon.svg',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  'https://esm.sh/uuid@^13.0.0',
  'https://esm.sh/react-dom@^19.2.3/',
  'https://esm.sh/react@^19.2.3',
  'https://esm.sh/@google/genai@^1.34.0',
  'https://esm.sh/qrcode.react@^3.1.0'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(URLS_TO_CACHE);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request).then(
          (response) => {
            if (!response || response.status !== 200) {
              return response;
            }
            var responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then((cache) => {
                if (event.request.method === 'GET') {
                  cache.put(event.request, responseToCache);
                }
              });
            return response;
          }
        );
      })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

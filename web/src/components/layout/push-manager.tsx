'use client';

import { useEffect } from 'react';

export function PushManager() {
  useEffect(() => {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return;
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return null;
}

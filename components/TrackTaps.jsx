'use client';

// Counts taps on a shop page's Call, WhatsApp and Directions buttons, for the owner's Monday call.
import { useEffect } from 'react';

export default function TrackTaps({ slug }) {
  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.('[data-track]');
      if (!link) return;
      const body = new Blob([JSON.stringify({ type: link.dataset.track })], { type: 'application/json' });
      navigator.sendBeacon(`/api/shops/${encodeURIComponent(slug)}/events`, body);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [slug]);
  return null;
}

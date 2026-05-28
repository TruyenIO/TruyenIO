import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Truyện IO',
    short_name: 'TruyệnIO',
    description: 'Nền tảng truyện chữ trực tuyến',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafafa',
    theme_color: '#ff5a00',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}

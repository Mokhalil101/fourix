import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'FOURIX', short_name: 'FOURIX', description: 'Connect. Think. Win.', start_url: '/', display: 'standalone', background_color: '#090912', theme_color: '#090912',
    icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] };
}

import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'VITRION AI — Engine Health Intelligence & Digital Twin',
    short_name: 'VITRION AI',
    description:
      'Beyond Monitoring. Into Intelligence. AI-powered engine health intelligence, digital twin visualization, and predictive maintenance research platform.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4F7F6',
    theme_color: '#0D9488',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}

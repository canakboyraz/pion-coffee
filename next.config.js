/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'www.siparisgeldi.net', pathname: '/m/img/**' },
    ],
    minimumCacheTTL: 2678400,
    formats: ['image/avif', 'image/webp'],
  },
  trailingSlash: true,
  async redirects() {
    return [
      {
        source: '/menu',
        destination: '/qr-menu',
        permanent: false,
      },
    ]
  },
}

module.exports = nextConfig

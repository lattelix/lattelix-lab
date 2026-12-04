/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'lattelix.ru' }],
        destination: 'https://lattelix.com/:path*?from=ru',
        permanent: true,
      },
      {
        source: '/%D0%B2%D1%85%D0%BE%D0%B4',
        destination: '/key',
        permanent: false,
      },
    ]
  },
  async rewrites() {
    return [{ source: '/key', destination: '/key-guide/index.html' }]
  },
}

export default nextConfig

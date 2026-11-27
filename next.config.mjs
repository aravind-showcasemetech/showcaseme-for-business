/** @type {import('next').NextConfig} */
const nextConfig = {
  // A self-contained server in .next/standalone, so the Docker image needs no node_modules.
  output: 'standalone',
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        // The call page needs the microphone; nothing else does.
        { key: 'Permissions-Policy', value: 'microphone=(self), camera=(), geolocation=()' },
      ],
    }];
  },
};

export default nextConfig;

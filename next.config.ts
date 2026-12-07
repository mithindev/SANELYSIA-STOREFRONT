import type { NextConfig } from 'next';

const isProd = process.env.NODE_ENV === 'production';

const remotePatterns: NonNullable<NextConfig['images']>['remotePatterns'] = [
  {
    protocol: 'https',
    hostname: 'pub-b05f6849bb984487a134cbeffad5332f.r2.dev',
  },
  {
    protocol: 'https',
    hostname: 'cdn.optiviz.app',
  },
  {
    protocol: 'https',
    hostname: '**.r2.dev',
  },
];

const configuredCdn = process.env.NEXT_PUBLIC_IMAGE_CDN?.trim();
if (configuredCdn) {
  try {
    const cdnUrl = new URL(configuredCdn);
    if (cdnUrl.protocol === 'https:' || !isProd) {
      remotePatterns.push({
        protocol: cdnUrl.protocol.replace(':', '') as 'https' | 'http',
        hostname: cdnUrl.hostname,
        ...(cdnUrl.port ? { port: cdnUrl.port } : {}),
      });
    }
  } catch {
    // Ignore invalid optional CDN URL
  }
}

const configuredApiUrl = process.env.NEXT_PUBLIC_STOREFRONT_API_URL?.trim();
if (configuredApiUrl) {
  try {
    const apiUrl = new URL(configuredApiUrl);
    if (apiUrl.protocol === 'https:' || !isProd) {
      remotePatterns.push({
        protocol: apiUrl.protocol.replace(':', '') as 'https' | 'http',
        hostname: apiUrl.hostname,
        ...(apiUrl.port ? { port: apiUrl.port } : {}),
      });
    }
  } catch {
    // Ignore invalid API URL
  }
}

if (!isProd) {
  remotePatterns.push(
    { protocol: 'http', hostname: 'localhost', port: '3009' },
    { protocol: 'http', hostname: '127.0.0.1', port: '3009' }
  );
}

const cspReportOnly = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns,
  },
  // Security headers for production
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy-Report-Only',
            value: cspReportOnly,
          },
        ],
      },
    ];
  },
};

export default nextConfig;

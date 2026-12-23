/** @type {import('next').NextConfig} */

const remotePatterns = [{ protocol: 'https', hostname: 'images.unsplash.com' }];

// Product photos uploaded from the admin live in this project's Supabase storage.
if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
  const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
  remotePatterns.push({
    protocol: url.protocol.replace(':', ''),
    hostname: url.hostname,
    port: url.port,
    pathname: '/storage/v1/object/public/**',
  });
}

const nextConfig = {
  images: { remotePatterns },
};

export default nextConfig;

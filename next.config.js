/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  webpack: (config) => {
   
    config.snapshot = config.snapshot || {};
    config.snapshot.managedPaths = [
      ...(config.snapshot.managedPaths || []),
      /[\\/]node_modules[\\/]@next[\\/]swc-.+$/, 
      /[\\/]node_modules[\\/]@unrs[\\/]resolver-binding-.+$/, 
      /[\\/]node_modules[\\/]fsevents$/,
    ];

   
    config.infrastructureLogging = {
      level: 'error', 
    };

    return config;
  },
};

module.exports = nextConfig;

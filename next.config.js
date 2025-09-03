/*
  ZFiles - A Selar.com-style platform tailored for Zambia
*/

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable image optimization
  images: {
    domains: [
      'res.cloudinary.com', // Cloudinary
      'firebasestorage.googleapis.com', // Firebase Storage
    ],
  },
  
  // Enable webpack optimizations
  webpack: (config) => {
    // Add support for WebAssembly
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };
    
    return config;
  },
};

module.exports = nextConfig;
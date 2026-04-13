/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
      encoding: false,
    };

    // Handle pdfjs-dist worker
    config.resolve.alias['pdfjs-dist/build/pdf.worker.min.js'] = '/pdf.worker.min.js';

    return config;
  },

  // Ensure the worker file is transpiled correctly
  transpilePackages: ['pdfjs-dist'],
};

export default nextConfig;

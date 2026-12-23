// /api request Express-e proxy hoy, tai cookie same-origin thake
export default {
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${process.env.API_URL || 'http://localhost:5000'}/api/:path*` }];
  },
};

import type { NextConfig } from 'next';
const config: NextConfig = {

  poweredByHeader: false,

  async redirects() {
    return [
      { source: '/admin', destination: '/admin/appointments', permanent: false }
    ];
  },

  async headers() {




    return [{




      source: '/:path*',



      headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'DENY' }]



    }, {



      source: '/api/:path*',


      headers: [{ key: 'Cache-Control', value: 'no-store' }]


    }, {



      source: '/sw.js',



      headers: [{ key: 'Cache-Control', value: 'no-cache' }, { key: 'Service-Worker-Allowed', value: '/' }]



    }];




  }
};
export default config;

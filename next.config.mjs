

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'ts', 'tsx'],
  // page generation timeout
  staticPageGenerationTimeout: 30,
  // This deployment only hosts the NYC game
  async redirects() {
    return [{ source: '/', destination: '/ny', permanent: false }]
  },
}


export default nextConfig

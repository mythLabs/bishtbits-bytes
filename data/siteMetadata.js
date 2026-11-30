const siteMetadata = {
  title: 'Amit.Brews.Code',
  author: 'Amit Bisht',
  headerTitle: 'Amit.Brews.Code',
  description: 'Concepts over code. Ideas over implementations.',
  language: 'en-us',
  theme: 'dark', // system, dark or light
  siteUrl: 'https://amitbrewscode.in',
  siteRepo: 'https://github.com/mythLabs/bishtbits-bytes',
  siteLogo: '/static/images/logo.png',
  socialBanner: '/static/images/social-banner.png',
  email: 'amitbisht744@gmail.com',
  github: 'https://github.com/mythLabs',
  linkedin: 'https://linkedin.com/in/amit-bisht744',
  locale: 'en-US',
  analytics: {
    // If you want to use an analytics provider you have to add it to the
    // content security policy in the `next.config.js` file.
    umamiAnalytics: {
      umamiWebsiteId: process.env.NEXT_UMAMI_ID,
    },
  },
  search: {
    provider: 'kbar',
    kbarConfig: {
      searchDocumentsPath: 'search.json',
    },
  },
}

module.exports = siteMetadata

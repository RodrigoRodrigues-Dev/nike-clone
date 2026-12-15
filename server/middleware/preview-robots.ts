export default defineEventHandler((event) => {
  if (process.env.VERCEL_ENV === 'preview')
    setHeader(event, 'X-Robots-Tag', 'noindex, nofollow');
});

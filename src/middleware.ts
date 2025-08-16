import { defineMiddleware } from 'astro/middleware';
import { getAuthenticatedAdmin } from './utils/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  // Only protect admin routes
  if (context.url.pathname.startsWith('/admin') && context.url.pathname !== '/admin/login') {
    const adminUser = await getAuthenticatedAdmin();
    
    if (!adminUser) {
      return context.redirect('/admin/login');
    }
  }

  return next();
});

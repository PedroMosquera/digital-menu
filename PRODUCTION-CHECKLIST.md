# 🚀 Production Deployment Checklist

## ✅ Pre-Deployment Setup

### **Environment Configuration**
- [ ] Copy `.env.example` to `.env` with production values
- [ ] Set `SUPABASE_URL` with your production Supabase URL
- [ ] Set `SUPABASE_ANON_KEY` with your production anon key
- [ ] Set `SUPABASE_SERVICE_ROLE_KEY` with your production service role key
- [ ] Verify `NODE_ENV=production` is set

### **Database Setup (Supabase)**
- [ ] Production Supabase project created
- [ ] `dishes` table created with proper schema
- [ ] Row Level Security (RLS) policies applied:
  ```sql
  -- Allow public read access
  CREATE POLICY "Allow public read access" ON dishes FOR SELECT USING (true);
  
  -- Allow admin insert/update/delete
  CREATE POLICY "Allow admin insert" ON dishes FOR INSERT WITH CHECK (auth.role() = 'authenticated');
  CREATE POLICY "Allow admin update" ON dishes FOR UPDATE USING (auth.role() = 'authenticated');
  CREATE POLICY "Allow admin delete" ON dishes FOR DELETE USING (auth.role() = 'authenticated');
  ```
- [ ] Storage bucket `images` created with public access
- [ ] Storage bucket `videos` created with public access
- [ ] Admin user account created in Supabase Auth

## 🏗️ Build & Deploy Options

### **Option 1: Vercel (Recommended for SSR)**
```bash
# Install Vercel CLI
pnpm add -g vercel

# Deploy
vercel --prod

# Or use specific config
pnpm run build:vercel && vercel --prod
```

**Vercel Setup:**
- [ ] Connect GitHub repository to Vercel
- [ ] Set build command: `pnpm run build:vercel`
- [ ] Set output directory: `dist`
- [ ] Add environment variables in Vercel dashboard
- [ ] Enable Web Analytics (optional)

### **Option 2: Netlify**
```bash
# Install Netlify CLI
pnpm add -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist

# Or use specific config
pnpm run build:netlify && netlify deploy --prod --dir=dist
```

**Netlify Setup:**
- [ ] Connect GitHub repository to Netlify
- [ ] Build settings configured via `netlify.toml`
- [ ] Add environment variables in Netlify dashboard
- [ ] Enable form handling (optional)

### **Option 3: GitHub Pages (Static Only)**
```bash
# Build static version (no admin features)
pnpm run build:static
```

**GitHub Setup:**
- [ ] Enable GitHub Pages in repository settings
- [ ] Add Supabase secrets to GitHub repository
- [ ] Workflow file already configured in `.github/workflows/deploy.yml`
- [ ] Push to main branch to trigger deployment

### **Option 4: Self-Hosted (VPS/Docker)**
```bash
# Build for production
pnpm run build

# Start production server
pnpm start
```

**Server Setup:**
- [ ] Node.js 18+ installed
- [ ] PM2 or similar process manager configured
- [ ] Nginx reverse proxy configured
- [ ] SSL certificate installed
- [ ] Firewall configured

## 🔒 Security Verification

### **Application Security**
- [ ] Admin routes protected by authentication middleware
- [ ] Environment variables not exposed to client
- [ ] File upload restrictions in place (10MB max)
- [ ] CORS configured for Supabase domain only
- [ ] Rate limiting configured

### **Infrastructure Security**
- [ ] HTTPS enabled with valid SSL certificate
- [ ] Security headers configured:
  - [ ] `X-Frame-Options: DENY`
  - [ ] `X-XSS-Protection: 1; mode=block`
  - [ ] `X-Content-Type-Options: nosniff`
  - [ ] `Referrer-Policy: strict-origin-when-cross-origin`
- [ ] Content Security Policy (CSP) configured
- [ ] Database RLS policies active

## 🧪 Testing Checklist

### **Functionality Testing**
- [ ] Public menu loads correctly
- [ ] All dish sections display properly
- [ ] Images and videos load correctly
- [ ] Admin login works
- [ ] Create new dish functionality
- [ ] Edit existing dish functionality
- [ ] Delete dish functionality
- [ ] File upload (images/videos) works
- [ ] File deletion works on dish update/delete
- [ ] Form validation works
- [ ] Success/error messages display
- [ ] Responsive design on mobile/tablet

### **Performance Testing**
- [ ] Page load times < 3 seconds
- [ ] Images optimized and loading efficiently
- [ ] JavaScript bundle size reasonable
- [ ] CSS properly minified
- [ ] No console errors in production

## 📊 Monitoring Setup

### **Analytics & Monitoring**
- [ ] Web analytics configured (Vercel Analytics, Google Analytics, etc.)
- [ ] Error tracking setup (Sentry, LogRocket, etc.)
- [ ] Performance monitoring active
- [ ] Uptime monitoring configured

### **Backup Strategy**
- [ ] Supabase automatic backups enabled
- [ ] Regular database exports scheduled
- [ ] Storage bucket backup strategy
- [ ] Code repository backed up

## 🚀 Go-Live Process

### **Final Steps**
1. [ ] Run final build: `pnpm run build`
2. [ ] Test production build locally: `pnpm run preview`
3. [ ] Deploy to staging environment first
4. [ ] Run full functionality test on staging
5. [ ] Deploy to production
6. [ ] Verify production deployment
7. [ ] Test admin functionality on production
8. [ ] Monitor for 24 hours post-deployment

### **Post-Deployment**
- [ ] Update DNS records if using custom domain
- [ ] Configure CDN if needed
- [ ] Set up monitoring alerts
- [ ] Document admin credentials securely
- [ ] Create user documentation
- [ ] Plan regular maintenance schedule

## 🎯 Quick Deploy Commands

```bash
# Development
pnpm run dev

# Production builds
pnpm run build              # Default Node.js build
pnpm run build:vercel       # Vercel optimized
pnpm run build:netlify      # Netlify optimized  
pnpm run build:static       # Static build (GitHub Pages)

# Testing
pnpm run preview            # Preview production build
pnpm run check              # Type checking
pnpm run lint               # Code linting

# Production server
pnpm start                  # Start production server
```

## 🆘 Troubleshooting

### **Common Issues**
- **Build fails**: Check Node.js version (18+), clear node_modules, reinstall
- **Admin login fails**: Verify Supabase credentials, check RLS policies
- **Images not loading**: Check storage bucket permissions, CORS settings
- **404 errors**: Verify routing configuration, check deployment settings

### **Support Resources**
- [Astro Documentation](https://docs.astro.build/)
- [Supabase Documentation](https://supabase.com/docs)
- [Deployment Guide](./DEPLOYMENT.md)

---

**Your digital menu is production-ready! 🎉**

Choose your preferred hosting platform and follow the checklist above for a smooth deployment.

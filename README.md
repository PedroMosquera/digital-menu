# Digital Menu - Proof of Concept

> **This is a Proof of Concept (POC)** - A modern, swipeable digital menu application designed to showcase innovative restaurant technology and user experience.

This project demonstrates a next-generation digital menu built with [Astro](https://astro.build/) and [Supabase](https://supabase.com/). The interface focuses on a mobile-first experience where each dish is showcased with high-quality photos or videos, creating an Instagram-story-like browsing experience.

## Project Overview

### Business Context
This POC addresses the growing need for digital transformation in the restaurant industry. Traditional paper menus are being replaced by interactive digital experiences that can showcase dishes with rich media, provide real-time updates, and offer seamless content management for restaurant staff.

### Target Audience
- **Restaurant owners** seeking modern digital menu solutions
- **Software developers** evaluating modern web technologies
- **UX designers** interested in mobile-first navigation patterns
- **Technical stakeholders** assessing scalability and deployment options

## POC Objectives

- **Demonstrate modern web technologies** for restaurant digitization
- **Showcase mobile-first UX/UI** with intuitive swipe navigation
- **Prove scalability** with cloud-based backend (Supabase)
- **Validate admin workflow** for restaurant staff
- **Test production deployment** across multiple platforms

## Features

### Customer Experience
- **Mobile-first design** with swipe navigation optimized for touch devices
- **Rich media support** - high-quality photos and videos for each dish
- **Intuitive navigation** - vertical swipe through dishes, horizontal swipe between sections
- **Elegant dark theme** with sophisticated color palette and typography
- **Fast loading** with optimized images, lazy loading, and performance monitoring
- **Responsive design** that works seamlessly across all device sizes

### Admin Dashboard
- **Secure authentication** with Supabase Auth and session management
- **Full CRUD operations** - create, edit, delete dishes with form validation
- **Media management** - upload, replace, and delete images and videos
- **Real-time updates** - changes reflect immediately on the public menu
- **Clean interface** with form validation, success notifications, and error handling
- **Bulk operations** - manage multiple dishes efficiently

### Technical Stack
- **Astro** - Modern web framework with Server-Side Rendering (SSR) and Static Site Generation (SSG)
- **Tailwind CSS** - Utility-first CSS framework for rapid UI development
- **Supabase** - Backend-as-a-Service with PostgreSQL, authentication, and storage
- **Embla Carousel** - Performant carousel library for smooth swipe interactions
- **Row Level Security** - Database-level permissions and access control
- **TypeScript** - Type-safe development with compile-time error checking
- **Production-ready** - Multiple deployment options with CI/CD support

## Quick Start

### Prerequisites

Before starting development, ensure you have the following installed and configured:

**Required Software:**
- **Node.js 18+** - JavaScript runtime environment ([Download](https://nodejs.org/))
- **pnpm** - Fast, disk space efficient package manager ([Install guide](https://pnpm.io/installation))
- **Git** - Version control system ([Download](https://git-scm.com/))

**Required Accounts:**
- **Supabase account** - Backend-as-a-Service platform ([Sign up free](https://supabase.com))

**Recommended Tools:**
- **VS Code** - Code editor with Astro extension
- **Browser DevTools** - For debugging and testing
- **Postman/Insomnia** - For API testing (optional)

### Step 1: Clone and Install Dependencies
```bash
git clone <repository-url>
cd digital-menu
pnpm install
```

### Step 2: Supabase Backend Setup

#### Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be ready (2-3 minutes)
3. Go to **Settings > API** and copy your project URL and keys

#### Run Database Setup Script
You can either copy the SQL from below or use the standalone file `database-setup.sql` in the project root.

Copy and run this SQL script in your Supabase SQL Editor:

```sql
-- Digital Menu Database Setup Script
-- Run this in Supabase SQL Editor to set up everything needed

-- 1. Create dishes table
CREATE TABLE IF NOT EXISTS dishes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  section VARCHAR(100) NOT NULL,
  image_url TEXT,
  video_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create storage buckets for media files
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('images', 'images', true),
  ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Create trigger function to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 4. Create trigger to automatically update updated_at on dish updates
CREATE TRIGGER update_dishes_updated_at 
  BEFORE UPDATE ON dishes 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- 5. Set up Row Level Security (RLS) policies
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;

-- Allow public read access to dishes
CREATE POLICY "Allow public read access" ON dishes 
  FOR SELECT USING (true);

-- Allow authenticated users to insert dishes
CREATE POLICY "Allow authenticated insert" ON dishes 
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to update dishes
CREATE POLICY "Allow authenticated update" ON dishes 
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Allow authenticated users to delete dishes
CREATE POLICY "Allow authenticated delete" ON dishes 
  FOR DELETE USING (auth.role() = 'authenticated');

-- 6. Set up storage policies for images bucket
CREATE POLICY "Allow public read access on images" ON storage.objects 
  FOR SELECT USING (bucket_id = 'images');

CREATE POLICY "Allow authenticated upload to images" ON storage.objects 
  FOR INSERT WITH CHECK (
    bucket_id = 'images' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Allow authenticated update images" ON storage.objects 
  FOR UPDATE USING (
    bucket_id = 'images' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Allow authenticated delete images" ON storage.objects 
  FOR DELETE USING (
    bucket_id = 'images' AND 
    auth.role() = 'authenticated'
  );

-- 7. Set up storage policies for videos bucket
CREATE POLICY "Allow public read access on videos" ON storage.objects 
  FOR SELECT USING (bucket_id = 'videos');

CREATE POLICY "Allow authenticated upload to videos" ON storage.objects 
  FOR INSERT WITH CHECK (
    bucket_id = 'videos' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Allow authenticated update videos" ON storage.objects 
  FOR UPDATE USING (
    bucket_id = 'videos' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Allow authenticated delete videos" ON storage.objects 
  FOR DELETE USING (
    bucket_id = 'videos' AND 
    auth.role() = 'authenticated'
  );

-- 8. Insert sample data (optional)
INSERT INTO dishes (title, description, price, section, image_url) VALUES
  ('Grilled Salmon', 'Fresh Atlantic salmon with herbs and lemon', 24.99, 'Main Dishes', null),
  ('Caesar Salad', 'Crisp romaine lettuce with parmesan and croutons', 12.99, 'Salads', null),
  ('Chocolate Cake', 'Rich chocolate cake with vanilla ice cream', 8.99, 'Desserts', null),
  ('Margherita Pizza', 'Classic pizza with tomato, mozzarella, and basil', 16.99, 'Main Dishes', null),
  ('Tiramisu', 'Traditional Italian dessert with coffee and mascarpone', 9.99, 'Desserts', null)
ON CONFLICT DO NOTHING;

-- 9. Create admin user function (run after creating your admin account)
-- Replace 'your-admin-email@example.com' with your actual admin email
-- This should be run AFTER you create your admin account in Supabase Auth

-- CREATE OR REPLACE FUNCTION setup_admin_user()
-- RETURNS void AS $$
-- BEGIN
--   -- This function can be used to set up additional admin permissions if needed
--   -- For now, any authenticated user can access admin features
--   RAISE NOTICE 'Admin setup complete. Any authenticated user can access admin features.';
-- END;
-- $$ LANGUAGE plpgsql;

-- SELECT setup_admin_user();

-- Setup complete!
-- Your database is now ready for the Digital Menu application.
```

#### Create Admin Account
1. In Supabase Dashboard, go to **Authentication > Users**
2. Click **Add User** and create an admin account
3. Note down the email and password for admin access

### Step 3: Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your Supabase credentials
nano .env
```

Add your Supabase credentials to `.env`:
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NODE_ENV=development
```

### Step 4: Start Development Server
```bash
# Start development server
pnpm run dev

# Open in browser
# Public menu: http://localhost:4321
# Admin dashboard: http://localhost:4321/admin
```

## Architecture Overview

### Application Flow
1. **Public Menu** (`/`) - Customer-facing interface with dish browsing
2. **Admin Login** (`/admin/login`) - Authentication for restaurant staff
3. **Admin Dashboard** (`/admin`) - Content management interface
4. **API Routes** - Server-side endpoints for CRUD operations
5. **Database** - Supabase PostgreSQL with Row Level Security
6. **Storage** - Supabase buckets for images and videos

### Data Flow
```
Customer Request → Astro SSR → Supabase Query → Database → Response
Admin Action → Form Submission → Server Handler → Database Update → Redirect
File Upload → Supabase Storage → URL Generation → Database Reference
```

### Key Components
- **MenuCarousel.astro** - Main swipe interface for dish browsing
- **AdminDashboard Components** - Modular admin interface components
- **Middleware** - Route protection and authentication checks
- **Utils** - Shared business logic and database operations

## Application Usage

### Public Menu (Customer Interface)
- Visit `http://localhost:4321` to see the customer-facing menu
- **Swipe up/down** to browse dishes in current section
- **Swipe left/right** to switch between menu sections
- **Tap** on images to view full-screen
- **Responsive design** works on desktop, tablet, and mobile

### Admin Dashboard (Restaurant Management)
- Visit `http://localhost:4321/admin` to access admin features
- **Login** with your Supabase admin account
- **Add dishes** with images/videos and pricing
- **Edit existing dishes** by clicking the edit button
- **Delete dishes** with confirmation prompts
- **Upload media** directly through the interface
- **View real-time changes** on the public menu

## Common Development Tasks

### Adding New Dish Sections
1. Add section to the dishes table in Supabase
2. No code changes needed - sections are dynamic

### Customizing the Theme
1. Edit `tailwind.config.mjs` for color scheme changes
2. Modify component styles in respective `.astro` files
3. Update typography in `BaseLayout.astro`

### Adding New Admin Features
1. Create new components in `src/components/admin/`
2. Add server-side handlers in `src/utils/admin-handlers.ts`
3. Update admin dashboard layout as needed

### Debugging Common Issues
- **Build errors**: Check TypeScript types and imports
- **Database connection**: Verify environment variables
- **Authentication issues**: Check Supabase RLS policies
- **File uploads**: Verify storage bucket permissions

## Development Commands

```bash
# Development
pnpm run dev              # Start development server
pnpm run preview          # Preview production build locally

# Production builds
pnpm run build            # Default Node.js SSR build
pnpm run build:vercel     # Vercel optimized build
pnpm run build:netlify    # Netlify optimized build
pnpm run build:static     # Static build (GitHub Pages)

# Quality & Testing
pnpm run check            # TypeScript type checking
pnpm run lint             # ESLint code linting
pnpm start                # Start production server
```

## Production Deployment

This POC is production-ready and can be deployed to multiple platforms:

- **[Vercel](https://vercel.com)** - Recommended for SSR (use `pnpm run build:vercel`)
- **[Netlify](https://netlify.com)** - Great for edge deployment (use `pnpm run build:netlify`)
- **[GitHub Pages](https://pages.github.com)** - Free static hosting (use `pnpm run build:static`)
- **Self-hosted** - VPS or cloud servers (use `pnpm run build`)

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for detailed deployment instructions and [`PRODUCTION-CHECKLIST.md`](./PRODUCTION-CHECKLIST.md) for a complete production checklist.

## Project Structure

```
digital-menu/
├── src/
│   ├── components/
│   │   ├── admin/           # Admin dashboard components
│   │   ├── MenuCarousel.astro
│   │   └── BaseLayout.astro
│   ├── pages/
│   │   ├── admin/           # Admin routes
│   │   └── index.astro      # Public menu
│   ├── utils/
│   │   ├── admin-handlers.ts # Server-side admin logic
│   │   ├── admin-client.ts   # Client-side admin utilities
│   │   ├── auth.ts          # Authentication utilities
│   │   └── dishes.ts        # Dish data utilities
│   └── middleware.ts        # Route protection
├── lib/
│   └── supabase.ts         # Supabase client configuration
├── public/                 # Static assets
├── astro.config.mjs       # Astro configuration
├── tailwind.config.mjs    # Tailwind CSS configuration
└── package.json           # Dependencies and scripts
```

## Security Features

- **Row Level Security (RLS)** - Database-level access control
- **Authentication middleware** - Protected admin routes
- **Input validation** - Form validation and sanitization
- **File upload restrictions** - Size and type limitations
- **CORS configuration** - Secure cross-origin requests
- **Environment variables** - Secure credential management

## POC Validation Points

This POC successfully demonstrates:

- **Technical Feasibility** - Modern web stack with excellent performance
- **User Experience** - Intuitive mobile-first navigation
- **Admin Workflow** - Complete content management system
- **Scalability** - Cloud-based backend with global CDN
- **Security** - Enterprise-level authentication and permissions
- **Deployment** - Multiple hosting options with CI/CD
- **Maintenance** - Clean, documented, and modular codebase  

## Contributing and Customization

This is a POC project. For production use:

1. **Fork the repository**
2. **Customize branding** and styling
3. **Add business logic** specific to your needs
4. **Implement analytics** and monitoring
5. **Add payment integration** if needed
6. **Scale infrastructure** based on traffic

## License

This POC is provided as-is for demonstration purposes. Customize and use according to your needs.

## Support and Resources

- **Technical Issues**: Check [`DEPLOYMENT.md`](./DEPLOYMENT.md) troubleshooting section
- **Supabase Setup**: Refer to [Supabase Documentation](https://supabase.com/docs)
- **Astro Framework**: See [Astro Documentation](https://docs.astro.build/)

---

**Ready to revolutionize your restaurant's digital presence? This POC demonstrates the technical feasibility and business value of modern digital menu solutions.**

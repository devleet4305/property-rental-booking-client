# property-rental-booking-client

# Property Rental & Booking Platform - Client

Frontend application for the Property Rental & Booking Platform built with Next.js.

## Features

- Public property browsing with search, filter, sort, and pagination
- Firebase Authentication (Email/Password & Google OAuth)
- Role-based dashboards (Tenant, Owner, Admin)
- Property details with booking and review functionality
- Stripe payment integration
- Favorite properties management
- Responsive design with dark/light theme
- Analytics with charts for owners

## Technologies

- Next.js 15 (App Router)
- JavaScript (no TypeScript)
- Tailwind CSS
- Firebase Authentication
- TanStack Query (React Query)
- Axios
- Stripe.js
- Framer Motion (animations)
- Recharts (analytics charts)
- React Hook Form
- Zod (validation)
- Sonner (toast notifications)
- next-themes (dark/light mode)

## Pages

### Public Routes
- `/` - Home page with hero, featured properties, reviews, stats
- `/all-properties` - All properties with search/filter/sort/pagination
- `/login` - Login page with email/password and Google OAuth
- `/register` - Registration page with role selection
- `/properties/[id]` - Property details page (requires login)

### Private Routes
- `/payment/[propertyId]` - Payment page with Stripe
- `/payment-success` - Payment success confirmation

### Dashboard Routes
- `/dashboard` - Redirects based on role
- `/dashboard/profile` - User profile (all roles)
- `/dashboard/my-bookings` - Tenant's bookings
- `/dashboard/favorites` - Tenant's favorites
- `/dashboard/owner-home` - Owner dashboard with analytics
- `/dashboard/add-property` - Add new property
- `/dashboard/my-properties` - Manage properties
- `/dashboard/booking-requests` - Manage booking requests
- `/dashboard/admin-home` - Admin dashboard
- `/dashboard/all-users` - Manage users (Admin)
- `/dashboard/all-properties` - Review properties (Admin)
- `/dashboard/all-bookings` - View all bookings (Admin)
- `/dashboard/transactions` - View transactions (Admin)

## Environment Variables

Create a `.env.local` file in the client directory:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_firebase_measurement_id
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PK=your_stripe_publishable_key
```

## Firebase Setup

1. Create a Firebase project at [firebase.google.com](https://firebase.google.com)
2. Enable Authentication (Email/Password and Google providers)
3. Get your Firebase config from Project Settings
4. Add the config values to your `.env.local` file

## Installation

```bash
cd client
npm install
```

## Running the Application

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

## Project Structure

```
src/
├── app/              # Next.js App Router pages
├── components/       # Reusable components
│   ├── navbar/
│   ├── footer/
│   ├── properties/
│   ├── dashboard/
│   ├── ui/
│   ├── auth/
│   ├── booking/
│   └── search/
├── providers/        # Context providers
├── firebase/         # Firebase configuration
├── lib/             # Utilities and Axios
└── hooks/           # Custom hooks
```

## Key Features

### Authentication
- Email/Password login via Firebase
- Google OAuth integration
- JWT token management with backend
- Role-based route protection

### Property Management
- Search by location
- Filter by property type
- Sort by price (low-high, high-low)
- Pagination for large datasets

### Payment Flow
1. User initiates booking from property details
2. Stripe Elements payment form
3. On success, creates booking and transaction
4. Redirects to success page

### Role-Based Access
- **Tenant**: Browse, book, favorite, review
- **Owner**: List properties, manage bookings
- **Admin**: Approve properties, manage users, view all data


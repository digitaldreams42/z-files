# Deployment Guide

This guide will walk you through deploying the ZFiles platform to production.

## Prerequisites

Before deploying, ensure you have:

1. A Firebase project set up
2. Payment gateway accounts (Paystack, Flutterwave)
3. Cloudinary account
4. Resend account (for email)
5. Domain name (optional, for custom domains)
6. Vercel account

## Step 1: Firebase Setup

### 1.1 Create Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the setup wizard
3. Enable the following Firebase services:
   - Authentication
   - Firestore Database
   - Storage
   - Hosting (optional)

### 1.2 Configure Firebase Authentication

1. In the Firebase Console, go to "Authentication" → "Sign-in method"
2. Enable the following sign-in providers:
   - Email/Password
   - Google
   - Apple (if needed)

### 1.3 Set up Firestore Security Rules

1. In the Firebase Console, go to "Firestore Database" → "Rules"
2. Replace the default rules with the rules from `firestore.rules` in this project
3. Publish the rules

### 1.4 Configure Storage

1. In the Firebase Console, go to "Storage"
2. Note your storage bucket URL for use in environment variables

## Step 2: Payment Gateway Setup

### 2.1 Paystack

1. Create a Paystack account at [paystack.com](https://paystack.com)
2. Go to "Settings" → "Developer/API Keys"
3. Note your:
   - Public Key (for frontend)
   - Secret Key (for backend)

### 2.2 Flutterwave

1. Create a Flutterwave account at [flutterwave.com](https://flutterwave.com)
2. Go to "Settings" → "API"
3. Note your:
   - Public Key (for frontend)
   - Secret Key (for backend)

### 2.3 Mobile Money

For MTN, Airtel, and Zamtel mobile money integration:

1. Contact each provider directly for merchant accounts
2. Obtain API credentials for each provider
3. Configure webhooks for payment notifications

## Step 3: Cloudinary Setup

### 3.1 Create Cloudinary Account

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Note your:
   - Cloud Name
   - API Key
   - API Secret

### 3.2 Configure Upload Presets

1. In the Cloudinary Console, go to "Settings" → "Upload"
2. Create an unsigned upload preset for use in the application
3. Note the preset name for use in environment variables

## Step 4: Email Setup (Resend)

### 4.1 Create Resend Account

1. Sign up at [resend.com](https://resend.com)
2. Verify your domain (required for sending emails)
3. Note your API key

## Step 5: Environment Variables

### 5.1 Required Environment Variables

Create a `.env.production` file with the following variables:

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_firebase_measurement_id

# Payment Gateways
NEXT_PUBLIC_PAYSTACK_KEY=your_paystack_public_key
PAYSTACK_SECRET_KEY=your_paystack_secret_key
NEXT_PUBLIC_FLUTTERWAVE_KEY=your_flutterwave_public_key
FLUTTERWAVE_SECRET_KEY=your_flutterwave_secret_key

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
NEXT_PUBLIC_CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

# Resend (Email)
RESEND_API_KEY=your_resend_api_key

# Site Configuration
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
NEXT_PUBLIC_SITE_NAME=ZFiles
```

## Step 6: Vercel Deployment

### 6.1 Deploy via Vercel CLI

1. Install Vercel CLI:

   ```bash
   npm install -g vercel
   ```

2. Deploy the project:

   ```bash
   vercel --prod
   ```

3. When prompted, provide the environment variables

### 6.2 Deploy via GitHub Integration

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project"
4. Import your GitHub repository
5. Configure the project settings:
   - Framework: Next.js
   - Root directory: ./
   - Build command: `next build`
   - Output directory: `.next`
6. Add environment variables in the Vercel dashboard
7. Deploy!

## Step 7: Domain Configuration

### 7.1 Custom Domain

1. In the Vercel dashboard, go to your project settings
2. Click "Domains"
3. Add your custom domain
4. Follow the DNS configuration instructions

### 7.2 Subdomain Setup (for seller storefronts)

1. Configure a wildcard DNS record for your domain:
   ```
   *.yourdomain.com → your-vercel-domain.vercel.app
   ```
2. This allows seller subdomains like `seller1.yourdomain.com`

## Step 8: SSL Certificate

Vercel automatically provisions SSL certificates for your domains. No additional setup is required.

## Step 9: Post-Deployment Configuration

### 9.1 Initialize Firestore

After deployment, you may need to initialize some Firestore collections:

1. Create the following collections in Firestore:
   - `users`
   - `sellers`
   - `products`
   - `orders`
   - `payments`
   - `affiliates`
   - `clicks`
   - `payouts`
   - `coupons`
   - `stats_daily`
   - `webhooks_in`
   - `support_tickets`
   - `audit_logs`

### 9.2 Set up Admin User

1. Register a new user through the application
2. In the Firebase Console, go to "Authentication"
3. Find the user and copy their UID
4. In Firestore, find the user document and add the role:
   ```json
   {
     "roles": ["super-admin"]
   }
   ```

## Step 10: Monitoring and Maintenance

### 10.1 Set up Monitoring

1. In the Vercel dashboard, configure:
   - Performance monitoring
   - Error tracking
   - Uptime monitoring

### 10.2 Configure Alerts

1. Set up email alerts for:
   - Build failures
   - Performance degradation
   - High error rates

### 10.3 Backup Strategy

1. Enable daily backups for Firestore:
   - In the Firebase Console, go to "Firestore Database" → "Backups"
   - Configure automated backups

## Step 11: Testing Production

After deployment, thoroughly test all functionality:

1. User registration and login
2. Product creation (as seller)
3. Product purchase (as buyer)
4. Payment processing with all gateways
5. File delivery
6. Course access
7. Affiliate tracking
8. Subscription management
9. Admin functionality
10. Email notifications

## Troubleshooting

### Common Issues

1. **Environment Variables Not Set**
   - Ensure all required environment variables are configured in Vercel

2. **Firebase Connection Issues**
   - Verify Firebase configuration and security rules

3. **Payment Gateway Errors**
   - Check API keys and webhook configurations

4. **Email Delivery Failures**
   - Verify Resend domain verification and API key

### Support

For additional help, refer to:

- [Next.js Documentation](https://nextjs.org/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- Project README.md file

## Maintenance

Regular maintenance tasks:

1. Update dependencies monthly
2. Monitor error logs daily
3. Review security rules quarterly
4. Update payment gateway SDKs as needed
5. Review and optimize database indexes

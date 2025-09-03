# ZFiles - Selar.com-style Platform for Zambia

A full-featured e-commerce platform tailored for Zambia, built with Next.js 14, Firebase, and Tailwind CSS. ZFiles is a comprehensive digital marketplace solution that enables creators, entrepreneurs, and businesses to sell digital products, courses, subscriptions, and physical goods with support for local payment methods.

## 🌟 Features

### Core Functionality

- **Multi-product Support**: Digital downloads, online courses, subscription services, and physical products
- **Custom Storefronts**: Personalized seller stores with subdomains and custom domains
- **Multi-currency**: Native ZMW support with USD, NGN, and KES display for cross-border buyers
- **Advanced Analytics**: Revenue tracking, conversion metrics, and performance insights

### Payment Processing

- **Local Payment Methods**: Mobile Money (MTN, Airtel, Zamtel) integration
- **International Gateways**: Paystack and Flutterwave support
- **Secure Transactions**: Tokenized payments with webhook verification
- **Payout Management**: Automated seller and affiliate payouts

### Learning & Education

- **Course Builder**: Create comprehensive curricula with sections and lessons
- **Multiple Lesson Types**: Video, text, quizzes, and downloadable content
- **Progress Tracking**: Student progress monitoring and completion certificates
- **Drip Content**: Scheduled content release based on purchase date

### Marketing & Growth

- **Affiliate System**: Commission-based referral program with tracking
- **Coupon Management**: Percentage and fixed discount codes
- **SEO Optimization**: Custom meta tags, sitemaps, and Open Graph images
- **Order Bumps**: Post-purchase upsells and cross-sells

### Compliance & Security

- **Tax Management**: Configurable VAT rates and automatic calculation
- **KYC Verification**: Seller identity verification and TPIN collection
- **Refund Handling**: Automated refund processing with policy enforcement
- **Security Features**: Rate limiting, reCAPTCHA, and audit logging

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Firebase Auth, Firestore, Cloud Functions, Cloud Storage
- **Media Processing**: Cloudinary for image/video optimization and streaming
- **Payments**: Mobile Money, Paystack, Flutterwave adapters
- **Email**: Resend for transactional emails
- **Deployment**: Vercel with GitHub Actions CI/CD

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Firebase account
- Payment gateway accounts (Paystack, Flutterwave)
- Cloudinary account
- Resend account

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/zfiles.git
cd zfiles

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run development server
npm run dev
```

### Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 📁 Project Structure

```
src/
├── app/              # Next.js app router pages
├── components/       # Reusable UI components
├── contexts/         # React context providers
├── hooks/            # Custom React hooks
├── lib/              # Utility functions and services
└── types/            # TypeScript interfaces and types
```

## 🔧 Environment Variables

The application requires several environment variables for different services. See `.env.example` for a complete list.

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run end-to-end tests
npm run test:e2e

# Run tests in watch mode
npm run test:watch
```

## 📖 Documentation

- [Deployment Guide](DEPLOYMENT_GUIDE.md)
- [API Documentation](API_DOCS.md)
- [User Guide](USER_GUIDE.md)
- [Testing Plan](TESTING_PLAN.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by Selar.com's comprehensive e-commerce platform
- Built for the Zambian market with local payment methods
- Designed to empower African creators and entrepreneurs

## 📞 Support

For support, please open an issue or contact the maintainers.

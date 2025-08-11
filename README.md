# DROMIC Integrated System (DROMIC-IS)

<img src="public/DROMICIS02.png" alt="DROMIC-IS Logo" width="200" style="display: block; margin: 0 auto;">

**Disaster Response Operations Monitoring and Information Center Integrated System**

A comprehensive, modern web-based disaster response management platform built with Next.js 15, TypeScript, and PostgreSQL. The system enables seamless coordination between Local Government Units (LGUs), Field Officers (FOs), and Central Office (CO) teams through real-time data collection, validation workflows, and hierarchical reporting capabilities.

[![Next.js](https://img.shields.io/badge/Next.js-15.4.4-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Latest-blue?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [User Interface & Experience](#user-interface--experience)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Development Workflow](#development-workflow)
- [Project Structure](#project-structure)
- [User Roles & Permissions](#user-roles--permissions)
- [Contributing](#contributing)
- [Documentation](#documentation)
- [License](#license)

## Overview

DROMIC-IS is a comprehensive disaster response management system that enables different levels of government units to collaborate effectively during emergency situations. The system supports hierarchical data flow from Local Government Units (LGUs) to Field Officers (FOs) to Central Office (CO), ensuring accurate and timely disaster response coordination.

### Key Objectives

- **Real-time Monitoring**: Track disaster incidents and their impact across different locations
- **Evacuation Management**: Monitor evacuation centers, capacity, and evacuee demographics
- **Assistance Tracking**: Log and track distribution of relief goods and aid
- **Data Validation**: Ensure data accuracy through structured validation workflows
- **Hierarchical Reporting**: Generate reports at barangay, city, provincial, and national levels

## Features

### Core Functionality

- **🚨 Incident Management**: Create and manage disaster events with detailed location-specific reports
- **🏠 Evacuation Center Tracking**: Monitor shelter status, capacity, and evacuee demographics
- **📦 Assistance Distribution**: Log food and non-food item distribution with detailed tracking
- **✅ Data Validation**: Built-in validation workflows with communication threads
- **📊 Multi-level Reporting**: Generate narrative and spreadsheet reports for different jurisdictional levels
- **👥 Role-based Access Control**: Secure access based on user roles and jurisdictional assignments
- **📱 Responsive Design**: Mobile-friendly interface for field operations

### User Workflows

- **LGU Users**: Create incident details, evacuation reports, and assistance records for their jurisdiction
- **Field Officers**: Validate LGU reports and aggregate data for regional oversight
- **Central Office**: Monitor national-level data and generate consolidated reports

## User Interface & Experience

### Enhanced Landing Page

The landing page has been redesigned with modern features:

- **Hero Slideshow**: Dynamic slideshow showcasing recent disaster response operations and system capabilities
  - Auto-advancing slides with manual controls
  - Responsive images with compelling disaster response content
  - Call-to-action buttons linking to relevant sections
  - Keyboard navigation support and accessibility features

- **Real-time Statistics Dashboard**: Live operational data display
  - Active incidents counter with trend indicators
  - Total evacuees assisted across all regions
  - Relief goods distributed with monthly tracking
  - Response teams deployment status
  - Auto-refreshing data with visual loading states

- **Featured Services Section**: Quick access to critical features
  - **Responder Registry**: Emergency response personnel management
  - **e-Reklamo System**: Complaint and feedback submission portal
  - Interactive service cards with hover animations

### Advanced Navigation System

**Mega Menu Navigation**:
- **Dashboard Section**: Overview, analytics, incident management, operations
- **Reports Section**: Situation reports, historical data, export capabilities
- **Resources Section**: Documentation, support, external links
- Hover-activated dropdowns with categorized items
- Featured content recommendations
- Search integration within menu items

**Mobile Navigation**:
- Slide-out panel with full-screen overlay
- Expandable menu sections with smooth animations
- Built-in search functionality
- Touch-optimized interface
- Accessibility-compliant implementation

**Search System**:
- Global search with intelligent results
- Recent and trending search suggestions
- Category-based result filtering
- Keyboard navigation support
- Real-time search suggestions

**Breadcrumb Navigation**:
- Dynamic breadcrumb generation based on current page
- Home icon with hover animations
- Visual hierarchy with styled separators
- Responsive design for mobile devices

### Modern Design Elements

- **Government Branding**: Official Philippines government banner
- **Accessibility Features**: WCAG compliance with proper ARIA labels
- **Loading States**: Skeleton loaders for better perceived performance
- **Animations**: Smooth transitions and hover effects
- **Typography**: Optimized font hierarchy for readability
- **Color Scheme**: Professional blue-based theme with proper contrast ratios

### News & Updates System

- **Regional News Section**: Dedicated page for regional news and updates
- **News Cards**: Modern card-based layout with images
- **Responsive Grid**: Adaptive layout for different screen sizes
- **Back-to-Top**: Floating action button for quick navigation

## Technology Stack

### Frontend
- **Framework**: Next.js 15.4.4 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/UI + Radix UI
- **Forms**: React Hook Form + Zod validation
- **State Management**: TanStack Query (React Query)

### Backend
- **Runtime**: Node.js
- **Database**: PostgreSQL (Neon serverless)
- **ORM**: Prisma
- **Authentication**: NextAuth.js v5
- **API**: Next.js API Routes + Server Actions

### Development Tools
- **Package Manager**: npm
- **Linting**: ESLint
- **Type Checking**: TypeScript
- **Database Management**: Prisma Studio

## Prerequisites

Before setting up the project, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **npm** (v8.0.0 or higher)
- **Git**
- **PostgreSQL** (for local development) or access to Neon database

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd dromic-is
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/dromic_is"

# NextAuth.js
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Optional: For production
# NEXTAUTH_URL="https://your-domain.com"
```

### 4. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# (Optional) Seed the database
npx prisma db seed
```

### 5. Start Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## Development Workflow

### Branch Strategy

We follow a Git Flow branching model:

- **`main`**: Production-ready code
- **`staging`**: Pre-production testing environment
- **`development`**: Integration branch for features
- **`feature/*`**: Individual feature branches
- **`hotfix/*`**: Critical bug fixes

### Workflow Steps

1. **Create Feature Branch**
   ```bash
   git checkout development
   git pull origin development
   git checkout -b feature/your-feature-name
   ```

2. **Development**
   ```bash
   # Make your changes
   npm run dev  # Test locally
   npm run lint # Check code quality
   ```

3. **Commit Changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   git push origin feature/your-feature-name
   ```

4. **Create Pull Request**
   - Create PR from `feature/your-feature-name` to `development`
   - Request code review
   - Ensure all tests pass

5. **Deployment Process**
   ```bash
   # After PR approval and merge to development
   development → staging (for testing)
   staging → main (for production)
   ```

### Available Scripts

```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npx prisma studio    # Open Prisma database browser
npx prisma generate  # Generate Prisma client
```

## Project Structure

```
dromic-is/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication pages
│   │   ├── login/
│   │   └── register/
│   ├── dashboard/                # Protected dashboard routes
│   │   ├── profile/
│   │   └── users/
│   ├── news/                     # News and updates page
│   ├── api/                      # API routes
│   │   ├── auth/
│   │   ├── profile/
│   │   └── users/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # Enhanced landing page
├── components/                   # Reusable UI components
│   ├── ui/                       # Shadcn/UI components
│   ├── forms/                    # Form components
│   ├── dashboard/                # Dashboard-specific components
│   ├── landing/                  # Landing page components
│   │   ├── hero-slideshow.tsx    # Hero slideshow component
│   │   ├── stats-dashboard.tsx   # Real-time statistics
│   │   ├── news-card.tsx         # News card component
│   │   └── regional-news-section.tsx
│   ├── navigation/               # Navigation components
│   │   ├── mega-menu.tsx         # Desktop mega menu
│   │   ├── mobile-navigation.tsx # Mobile slide-out menu
│   │   ├── search-navigation.tsx # Global search
│   │   └── breadcrumb-navigation.tsx
│   └── providers.tsx             # Context providers
├── lib/                          # Utility functions
│   ├── auth.ts                   # NextAuth configuration
│   ├── db.ts                     # Prisma client
│   ├── utils.ts                  # General utilities
│   ├── data/                     # Static data
│   │   ├── slideshow-data.ts     # Hero slideshow content
│   │   └── stats-data.ts         # Dashboard statistics
│   └── validations/              # Zod schemas
├── prisma/
│   └── schema.prisma             # Database schema
├── types/                        # TypeScript definitions
├── documents/                    # Project documentation
└── public/                       # Static assets
    ├── DROMICIS02.png           # Official logo
    └── ...
```

## User Roles & Permissions

| Role | Level | Permissions |
|------|-------|-------------|
| **LGU User** | Barangay/City | Create incident details, evacuation reports, assistance records for assigned jurisdiction |
| **Field Officer (FO)** | Provincial/Regional | Validate LGU reports, create incidents, aggregate regional data |
| **Central Office (CO)** | National | View all data, generate national reports, monitor validation processes |
| **Admin** | System | User management, system configuration, full access |
| **Super Admin** | System | Complete system control, user role management |

## Contributing

We welcome contributions from the development team! Please follow these guidelines:

### Code Standards

- **TypeScript**: All code must be properly typed
- **ESLint**: Follow the configured linting rules
- **Naming Conventions**: 
  - Components: `PascalCase.tsx`
  - Files: `kebab-case.ts`
  - Variables: `camelCase`
  - Constants: `SCREAMING_SNAKE_CASE`

### Pull Request Process

1. Ensure your code follows the established patterns
2. Add appropriate tests for new features
3. Update documentation if needed
4. Request review from team members
5. Address feedback before merging

### Development Guidelines

- Use Server Components by default, Client Components only when necessary
- Implement proper error handling and validation
- Follow the established folder structure
- Use Prisma for all database operations
- Implement proper authentication checks
- Ensure accessibility compliance (WCAG guidelines)
- Test responsive design across devices

## Documentation

Detailed documentation is available in the `documents/` folder:

- [System Overview](documents/DROMIC-IS_System_Overview.md)
- [System Architecture](documents/DROMIC-IS_System_Architecture.md)
- [Implementation Guide](documents/06_Implementation_Guide_and_Best_Practices.md)
- [Database Documentation](documents/DbDocumentation.md)
- [Design System](documents/Design_System_and_Style_Guide.md)

## License

This project is proprietary software developed for disaster response operations. All rights reserved.

---

**For support or questions, please contact the development team or refer to the project documentation.**

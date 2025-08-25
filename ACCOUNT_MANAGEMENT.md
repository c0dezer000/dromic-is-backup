# Account Management Feature

## Overview
The Account Management feature provides comprehensive administration capabilities for managing user accounts, profiles, and monitoring system activity within the DROMIC-IS system.

## Features

### 1. Account Management Tab
- Added new "Account Management" tab in the dashboard navigation
- Only accessible to users with National or Regional level access
- Located at `/dashboard/account-management`

### 2. Account Statistics Dashboard
Displays key metrics including:
- Total number of accounts
- Active accounts with percentage breakdown
- Admin users count
- Recently active users (last 7 days)
- QRT (Quick Response Team) members
- Security issues (locked and pending accounts)

### 3. Accounts Table
- Comprehensive table view of all user accounts
- Search and filtering capabilities by status (Active, Inactive, Pending, Locked)
- Inline editing of user levels and account status
- Account actions: View, Edit, Activate/Deactivate, Delete
- Real-time status indicators and failed login attempt tracking

### 4. Profiles Table
- Detailed view of user profiles with personal information
- Filterable by region and QRT membership status
- Shows complete contact information and location details
- QRT status badges for Quick Response Team members
- Linked account information display

### 5. Activity Logs Table
- Real-time monitoring of system activities
- Filterable by activity type and status
- User activity tracking with IP address logging
- Visual status indicators for different types of activities
- Comprehensive audit trail for system actions

## Components Structure

```
components/
└── account-management/
    ├── accounts-table.tsx      # Main accounts management table
    ├── activity-logs-table.tsx # System activity monitoring
    ├── profiles-table.tsx      # User profiles management
    └── account-stats.tsx       # Statistics dashboard
```

## Page Structure

```
app/
└── dashboard/
    └── account-management/
        └── page.tsx            # Main account management page
```

## Database Integration
- Utilizes existing Prisma models: `account`, `profile`, `user_level`, `activity_log`
- Leverages existing API routes in `/api/users/[id]` for CRUD operations
- Real-time data fetching with proper error handling

## Security Features
- Role-based access control (National/Regional only)
- Prevents self-deletion of accounts
- Proper authentication and authorization checks
- Activity logging for audit trails

## Usage
1. Navigate to Dashboard → Account Management
2. Use the tabs to switch between Accounts, Profiles, and Activity Logs
3. Search and filter data using the provided controls
4. Perform administrative actions through dropdown menus
5. Monitor system activity through the activity logs

## Key Benefits
- Centralized user management
- Enhanced security monitoring
- Comprehensive audit trails
- Efficient administration workflows
- Real-time status tracking

Absolutely. Below is the **consolidated Figma prototype prompt** for your MARS application, focused on the actual goal: **Builder CRM → MARS client data fetching + eRegistration workflow + Team User Check-In/Check-Out with IP logging**.

# MARS – MANAGEMENT & REGISTRATION SYSTEM

## Complete Figma Prototype Prompt

Design a modern, enterprise-level SaaS web application named **MARS – Management & Registration System**.

MARS is a real-estate project management and eRegistration application used by developers and registration teams to manage projects, fetch customer data from Builder CRM, process customer registrations, manage documents and payments, schedule appointments, and track employee activity.

The core business workflow is:

**Builder CRM → Fetch Client → MARS Client Profile → Registration Process → Documents → Payment → Appointment → eRegistration → Registration Completed**

The system must also track Team User attendance:

**Login → Check-In → Work → Check-Out → Working Hours + IP Address + Activity Log**

---

# 1. DESIGN SYSTEM

Create a premium enterprise SaaS interface inspired by:

* Salesforce Lightning
* Microsoft Power BI
* Monday.com
* Jira
* ClickUp
* Zoho CRM
* Notion
* Linear

### Visual Style

* Modern SaaS
* Professional enterprise UI
* Clean and minimal
* Blue & White primary theme
* Material Design principles
* Subtle Glassmorphism
* Large whitespace
* 8px spacing grid
* Rounded cards
* 12px border radius
* Soft shadows
* Smooth hover effects
* Premium micro-animations
* Professional icons
* Modern tables
* Modern forms
* Beautiful charts
* Responsive design
* Dark Mode
* WCAG accessible contrast

### Colors

Primary Blue: `#2563EB`

Secondary: White

Success: Green

Warning: Orange

Danger: Red

Use blue primarily for buttons, navigation highlights, links and primary actions.

Use status colors consistently throughout the application.

### Typography

Use:

**Inter Font**

---

# 2. USER ROLES

Create six role-based logins:

1. Super Admin
2. Admin
3. Project Manager
4. Project Coordinator
5. Team User
6. Accountant

Each role must have:

* Separate dashboard
* Role-based sidebar
* Role-based permissions
* Role-specific actions
* Restricted data access

---

# 3. LOGIN PAGE

Create a premium login screen.

### Left / Main Section

Display:

* Company Logo
* MARS Logo/Application Name
* Username
* Password
* Remember Me
* Forgot Password
* Login Button

### Right Section

Create an elegant illustration showing:

**Real Estate + CRM + Customer + Documents + eRegistration + Dashboard**

### Login Flow

After login, redirect the user to the appropriate role dashboard.

---

# 4. GLOBAL APPLICATION LAYOUT

After login, use a consistent enterprise dashboard layout.

### Left Sidebar

Role-based navigation.

### Top Header

Include:

* Global Search
* Project Selector
* Date
* Notifications
* User Profile
* Role
* Dark Mode
* Help

### Main Content

Use:

* Breadcrumb
* Page Title
* Action Buttons
* Filters
* KPI Cards
* Tables
* Charts
* Activity Timeline

---

# 5. SUPER ADMIN MODULE

## Sidebar

* Dashboard
* Project Onboarding
* Projects
* CRM Integration
* Clients
* Registrations
* Appointments
* Users
* Roles & Permissions
* Attendance
* Reports
* Audit Logs
* Settings
* Logout

---

# 6. SUPER ADMIN DASHBOARD

Create KPI cards:

* Total Projects
* Active Projects
* Total Clients
* CRM Clients
* Today's Registrations
* Pending Registrations
* Total Users
* Users Checked In
* Today's Revenue
* Expenses
* Net Profit

### Charts

* Monthly Registration Trend
* Project-wise Registrations
* Revenue vs Expense
* CRM Client Fetch Trend
* Registration Status
* User Productivity

### Widgets

* Recent CRM Clients
* Today's Appointments
* Recent Registrations
* Pending Documents
* Recent Activities
* Notifications
* Team Attendance

---

# 7. PROJECT ONBOARDING MODULE

Create a multi-step project onboarding wizard.

## Step 1 – Project Details

Fields:

* Project Name
* Developer Name
* RERA Number
* Project Location
* District
* Taluka
* Village
* Survey Number
* CTS Number
* Project Type
* Launch Date
* Completion Date
* Status

## Step 2 – Documents

Upload:

* RERA Certificate
* Project Draft
* Field Mapping Excel
* Master Annexures
* Rate Card
* Master Excel
* Supporting Documents

Features:

* Drag & Drop
* File Preview
* Upload Progress
* Replace File
* Delete File

## Step 3 – CRM Connection

Fields:

* Builder CRM Name
* CRM Project ID
* API Status
* Integration Status
* Last Sync

Buttons:

* Connect CRM
* Test Connection
* Fetch Project
* Save

## Step 4 – Review

Display all project information.

Buttons:

* Edit
* Validate
* Submit

Success:

**Project Successfully Onboarded**

---

# 8. BUILDER CRM INTEGRATION

The main purpose of the CRM integration is:

**Fetch customer/client information from Builder CRM into MARS.**

Keep this module simple.

### Sidebar

* CRM Dashboard
* Client Search
* CRM Configuration
* Sync History
* Error Logs
* API Logs

---

# 9. CRM DASHBOARD

KPI cards:

* Connected CRM
* CRM Projects
* CRM Clients
* CRM Bookings
* Clients Synced
* Pending Sync
* Failed Sync
* Last Sync

### CRM Connection Card

Display:

**Builder CRM**

Status:

**Connected**

API:

**Online**

Last Sync:

**14-Aug-2026 10:30 AM**

Buttons:

* Sync Now
* Configuration
* View Logs

---

# 10. CRM CONFIGURATION

Create configuration screen.

Fields:

* CRM Name
* Base API URL
* API Type
* Authentication Type
* Client ID
* Client Secret
* API Key
* Access Token
* Environment
* Sync Frequency
* Status

Authentication:

* OAuth 2.0
* API Key
* JWT
* Basic Authentication

Buttons:

* Save
* Test Connection
* Connect
* Disconnect

Display success/error states.

Sensitive credentials must be masked.

---

# 11. CRM CLIENT SEARCH

Create a simple and fast customer search screen.

### Search By

* CRM Customer ID
* Customer Name
* Mobile Number
* PAN
* Booking ID
* Flat/Unit Number

Search button:

**Search CRM**

---

# 12. CRM SEARCH RESULTS

Display:

| CRM ID | Customer | Mobile | Project | Booking | Unit | Status | Action |
| ------ | -------- | ------ | ------- | ------- | ---- | ------ | ------ |

Actions:

**View**

**Fetch**

---

# 13. FETCH CLIENT FROM CRM

When user selects a client, fetch the data through CRM API.

Show loading state:

**Fetching client data from Builder CRM...**

After successful fetch:

**Client Data Successfully Retrieved**

Display:

### Customer Information

* CRM Customer ID
* Customer Name
* First Name
* Middle Name
* Last Name
* Mobile
* Email
* PAN
* Aadhaar
* Date of Birth
* Address
* City
* State
* Pincode

### Booking Information

* CRM Booking ID
* Booking Date
* Booking Status
* Agreement Value
* Booking Amount
* Payment Status

### Property Information

* Project
* Developer
* Building
* Wing
* Floor
* Flat/Unit
* Configuration
* Carpet Area
* Saleable Area

---

# 14. FETCH CLIENT TO MARS

Create a primary button:

**Fetch Client to MARS**

Workflow:

**Search CRM**

↓

**Select Client**

↓

**Fetch CRM Data**

↓

**Validate Data**

↓

**Duplicate Check**

↓

**Create/Update MARS Client**

↓

**MARS Client Profile**

Display:

**CRM Synced**

---

# 15. CRM DATA VALIDATION

Validate:

* Customer Name
* Mobile
* Email
* PAN
* Project
* Booking ID
* Unit
* Agreement Value

Show:

Green = Valid

Orange = Warning

Red = Error

Example:

**PAN – Valid**

**Mobile – Valid**

**Email – Invalid**

**Agreement Value – Valid**

---

# 16. DUPLICATE CLIENT CHECK

Before creating the client in MARS, check:

* CRM Customer ID
* PAN
* Mobile Number
* Booking ID

If duplicate:

**Client Already Exists**

Display:

* MARS Client ID
* CRM Customer ID
* Customer Name
* Project
* Last Updated

Actions:

* View Existing
* Update Existing
* Cancel

---

# 17. MARS CLIENT PROFILE

Create a professional client profile.

Display:

### Client

* MARS Client ID
* CRM Customer ID
* Name
* Mobile
* Email
* PAN
* Aadhaar
* Address

### Booking

* Booking ID
* Project
* Unit
* Agreement Value
* Booking Status

### CRM Information

**Source: Builder CRM**

**Sync Status: Successful**

**Last CRM Sync: 14-Aug-2026 10:30 AM**

Button:

**Refresh From CRM**

---

# 18. CLIENT REGISTRATION MODULE

Create a complete registration case based on the CRM-fetched client.

### Registration Case

Fields:

* Registration ID
* CRM Customer ID
* Client Name
* Project
* Unit
* Agreement Value
* Registration Charges
* DHC Charges
* Other Charges
* Total Amount
* Payment Status
* Registration Status

---

# 19. DOCUMENT MANAGEMENT

Display document checklist.

Documents:

* PAN
* Aadhaar
* Photograph
* Address Proof
* Booking Form
* Allotment Letter
* Payment Receipt
* Agreement
* Other Documents

Statuses:

* Pending
* Uploaded
* Verified
* Rejected

Actions:

* Upload
* Preview
* Verify
* Reject
* Download

---

# 20. PAYMENT MODULE

Display:

* Agreement Value
* Registration Charges
* Stamp Duty
* DHC Charges
* Document Charges
* Other Charges
* Total Amount
* Received Amount
* Balance Amount

Statuses:

* Pending
* Partially Paid
* Paid
* Reconciled

---

# 21. CLIENT APPOINTMENT CALENDAR

Create a simple appointment calendar connected to the client profile and registration process.

### Sidebar

**Appointments**

* Calendar
* Today's Appointments
* Upcoming
* Completed
* Cancelled

### Calendar Views

* Day
* Week
* Month
* Agenda

### New Appointment

Fields:

* Client
* CRM Customer ID
* Project
* Unit
* Appointment Type
* Date
* Start Time
* End Time
* Assigned Employee
* Location
* Remarks

Appointment Types:

* Document Verification
* Customer Verification
* Agreement Review
* Payment Discussion
* Registration
* Party Execution
* Other

Actions:

* Schedule
* Reschedule
* Cancel
* Check-In
* Complete

---

# 22. APPOINTMENT WORKFLOW

**CRM Client**

↓

**MARS Client Profile**

↓

**Create Appointment**

↓

**Select Date & Time**

↓

**Assign Team User**

↓

**Appointment Confirmed**

↓

**Client Check-In**

↓

**Document/Registration Process**

↓

**Appointment Completed**

---

# 23. TEAM USER ATTENDANCE

Create a simple attendance system.

The system must automatically track:

* Login
* Check-In
* Check-Out
* Working Hours
* IP Address
* Browser
* Device
* Session

---

# 24. TEAM USER DASHBOARD

At the top display an attendance widget.

Example:

**Good Morning, Rahul**

### Today's Attendance

Check-In:

**09:42 AM**

IP Address:

**103.xxx.xxx.45**

Status:

**Checked In**

Working Time:

**04h 32m**

Primary button:

**CHECK OUT**

---

# 25. CHECK-IN

When the user clicks:

**CHECK IN**

Automatically capture:

* User ID
* User Name
* Role
* Date
* Time
* IP Address
* Browser
* Device
* Session ID

Do not allow manual entry of time or IP.

Success:

**Check-In Successful**

---

# 26. CHECK-OUT

When user clicks:

**CHECK OUT**

Automatically capture:

* User ID
* Date
* Time
* IP Address
* Browser
* Device
* Session ID

Automatically calculate:

**Total Working Hours**

Example:

Check-In: 09:42 AM

Check-Out: 06:18 PM

Working Hours:

**08h 36m**

Success:

**Check-Out Successful**

---

# 27. MY ATTENDANCE

Create attendance history.

Columns:

* Date
* Check-In
* Check-In IP
* Check-Out
* Check-Out IP
* Working Hours
* Status

Statuses:

* Checked In
* Checked Out
* Incomplete
* Not Checked In

---

# 28. ADMIN ATTENDANCE

Admin and Super Admin can view team attendance.

KPI cards:

* Total Users
* Checked In
* Currently Working
* Checked Out
* Not Checked In

Table:

* Employee
* Role
* Date
* Check-In
* Check-In IP
* Check-Out
* Check-Out IP
* Working Hours
* Status

Filters:

* Date
* Employee
* Role
* Project
* Status

---

# 29. USER ACTIVITY LOG

Track important user activities.

Activities:

* Login
* Logout
* Check-In
* Check-Out
* CRM Client Search
* CRM Client Fetch
* Client Created
* Client Updated
* Document Upload
* Payment Update
* Appointment Created
* Registration Updated

Columns:

* Date/Time
* User
* Role
* Activity
* Record ID
* IP Address
* Device
* Status

---

# 30. IP ADDRESS LOGGING

Automatically capture the user's public IP for:

* Login
* Check-In
* Check-Out
* Important system activities

Never ask the user to manually enter IP.

Display masked IP in normal UI.

Example:

**103.xxx.xxx.45**

Store complete IP securely according to organizational security and privacy policies.

---

# 31. SESSION MANAGEMENT

Track:

* Login Time
* Logout Time
* Session Start
* Session End
* IP
* Browser
* Device
* Session Status

Admin can view currently active users.

Example:

**Rahul – Active**

Login: 09:40 AM

IP: 103.xxx.xxx.45

Device: Windows / Chrome

---

# 32. PROJECT MANAGER DASHBOARD

Cards:

* Assigned Projects
* Total Clients
* Pending Registrations
* Documents Pending
* Appointments Today
* Completed Registrations
* Team Members
* Team Members Checked In

Charts:

* Registration Progress
* Project-wise Status
* Daily Productivity
* Team Attendance

---

# 33. PROJECT COORDINATOR DASHBOARD

Display:

* Assigned Projects
* Client Records
* Pending Documents
* Today's Appointments
* Registration Queue
* Completed Registrations
* Team Activity

---

# 34. ACCOUNTANT DASHBOARD

Cards:

* Pending Payments
* Today's Collection
* Monthly Income
* Expenses
* Profit
* Reconciliation Pending

Tables:

* Token
* Client
* Project
* Expected Amount
* Received Amount
* UTR
* Payment Date
* Status

---

# 35. ADMIN MODULE

Sidebar:

* Dashboard
* Projects
* CRM Clients
* Registrations
* Appointments
* User Attendance
* Reports
* Settings

---

# 36. REPORTS

Create reporting center.

Reports:

* Project Report
* Client Report
* CRM Client Report
* Registration Report
* Payment Report
* Appointment Report
* User Attendance Report
* User Activity Report
* Revenue Report
* Expense Report

Filters:

* Project
* Date
* Employee
* Client
* CRM
* Status

Actions:

* Export Excel
* Export PDF
* Print

---

# 37. AUDIT LOG

Track all important changes.

Columns:

* User
* Role
* Module
* Action
* Record ID
* Old Value
* New Value
* IP Address
* Date/Time

Examples:

* Client Fetched From CRM
* Client Created
* Client Updated
* Payment Approved
* Appointment Created
* Registration Completed
* User Check-In
* User Check-Out

---

# 38. NOTIFICATIONS

Create notification bell.

Notifications:

* CRM Client Successfully Fetched
* CRM Sync Failed
* New Client
* Document Uploaded
* Payment Received
* Appointment Scheduled
* Appointment Reminder
* Registration Completed
* New Project Assigned
* User Check-In
* User Check-Out

---

# 39. GLOBAL SEARCH

Search across:

* Projects
* Clients
* CRM Customer ID
* Booking ID
* Token
* Unit
* Registration ID
* Appointments

---

# 40. ROLE PERMISSIONS

Create role-based access.

### Super Admin

Full system access.

### Admin

Manage projects, clients, registrations, appointments, reports and users.

### Project Manager

Access assigned projects, clients, registrations, appointments and team attendance.

### Project Coordinator

Manage assigned client and registration activities.

### Team User

Access CRM client search, client profiles, documents, appointments and own attendance.

### Accountant

Access payments, reconciliation, income, expenses and own attendance.

---

# 41. COMMON FEATURES

Include:

* Global Search
* Advanced Filters
* Pagination
* Breadcrumb
* Profile Menu
* Notification Bell
* Dark Mode
* Responsive Layout
* Keyboard Shortcuts
* Role-Based Access
* Auto Save Draft
* File Preview
* Bulk Upload
* Bulk Export
* Activity Timeline
* Comments
* Attachments
* History
* Audit Trail
* Loading States
* Empty States
* Error States
* Success States
* Confirmation Modals
* Toast Notifications

---

# 42. IMPORTANT PROTOTYPE FLOWS

Create fully connected clickable prototype flows.

## Flow 1 – Login

Login → Role Dashboard

## Flow 2 – CRM Client Fetch

CRM Search → Search Client → Select Client → Fetch CRM → Validate → Duplicate Check → Save to MARS → Client Profile

## Flow 3 – Registration

Client Profile → Create Registration → Documents → Payment → Appointment → Registration → Completed

## Flow 4 – Appointment

Client → New Appointment → Select Date → Select Time → Assign User → Confirm → Check-In → Complete

## Flow 5 – User Attendance

Login → Check-In → Working → Check-Out → Working Hours Calculated → Attendance History

## Flow 6 – Admin Attendance

Admin Dashboard → Attendance → User List → Attendance Details → IP & Activity History

## Flow 7 – CRM Error

Search CRM → Fetch → API Error → Error Message → Retry → Success

---

# 43. EMPTY / LOADING / ERROR STATES

Create professional states for every important page.

### Loading

**Fetching data from Builder CRM...**

### Empty

**No clients found**

### CRM Error

**Unable to connect to Builder CRM**

Button:

**Retry**

### Duplicate

**Client already exists in MARS**

### Success

**Client successfully fetched and saved to MARS**

---

# 44. RESPONSIVE DESIGN

Desktop is the primary experience.

Create responsive layouts for:

* Login
* Dashboard
* CRM Client Search
* Client Profile
* Registration
* Appointment Calendar
* Attendance
* Reports

Mobile should use:

* Collapsible sidebar
* Bottom/compact navigation where appropriate
* Card-based tables
* Mobile calendar agenda
* Large touch-friendly buttons
* Simplified forms

---

# 45. FINAL CORE BUSINESS FLOW

The most important end-to-end prototype should demonstrate:

### CUSTOMER REGISTRATION

**Builder CRM**

↓

**Search Client**

↓

**Fetch Client Data**

↓

**Validate**

↓

**Duplicate Check**

↓

**Save Client to MARS**

↓

**Client Profile**

↓

**Documents**

↓

**Payment**

↓

**Client Appointment**

↓

**Party Execution**

↓

**eRegistration**

↓

**Registration Completed**

---

### TEAM USER TRACKING

**User Login**

↓

**Check-In**

↓

**System Captures Date + Time + IP**

↓

**User Performs Work**

↓

**Client/CRM Activity**

↓

**Appointment/Registration Activity**

↓

**Check-Out**

↓

**System Captures Date + Time + IP**

↓

**Calculate Working Hours**

↓

**Attendance + Activity Log**

---

# 46. FINAL FIGMA PROTOTYPE REQUIREMENT

The prototype must look and behave like a real enterprise application rather than a collection of static screens.

Create:

* Connected screens
* Clickable navigation
* Working buttons
* Search interactions
* CRM fetch simulation
* Client profile flow
* Registration flow
* Appointment calendar
* Check-In/Check-Out interaction
* IP display
* Attendance history
* User activity logs
* Tables
* Filters
* Modals
* Notifications
* Validation
* Loading states
* Error states
* Success states
* Confirmation dialogs
* Role-based dashboards
* Responsive layouts

### Most Important UX Principle

Keep the system **simple and operational**.

The primary CRM action should be:

**SEARCH → FETCH → VALIDATE → SAVE TO MARS**

The primary Team User action should be:

**LOGIN → CHECK-IN → WORK → CHECK-OUT**

The primary registration action should be:

**CLIENT → DOCUMENTS → PAYMENT → APPOINTMENT → REGISTRATION**

Use consistent navigation, spacing, typography, components, status colors and interaction patterns throughout the entire MARS application.

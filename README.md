# 🔔 Sunnybell Ltd — HR Portal

A production-ready HR management portal for **Sunnybell Ltd**, built with **Next.js 15**, **TailwindCSS**, and **Google Sheets** as the backend database.

## Features

### Employee Portal
- ✅ Secure login with Employee ID + Password
- ✅ Personal dashboard with salary trends
- ✅ Profile view with employee details
- ✅ Salary breakdown with printable payslips
- ✅ Submit and track complaints

### Admin Portal
- ✅ Admin login with separate credentials
- ✅ Analytics overview (headcount, payroll, complaints)
- ✅ View all workers with search/filter
- ✅ View all salary records
- ✅ Manage complaints (update status: Pending → In Review → Resolved)

### Security
- ✅ JWT-based session authentication (httpOnly cookies)
- ✅ Middleware route protection
- ✅ Rate limiting on login (5 attempts / 15 min)
- ✅ Input sanitization
- ✅ Admin role enforcement

---

## Tech Stack

| Layer      | Technology                    |
|------------|-------------------------------|
| Framework  | Next.js 15 (App Router)       |
| Styling    | TailwindCSS 3.4               |
| Auth       | jose (JWT), httpOnly cookies   |
| Backend    | Google Sheets API v4           |
| Language   | TypeScript 5.7                 |
| Deploy     | Vercel (recommended)           |

---

## Google Sheet Setup

Your Google Spreadsheet must have these **3 tabs** with exact column headers:

### Tab 1: `WORKERS INFO`
| employee_id | password | full_name | telephone | dob | gender | department |
|---|---|---|---|---|---|---|
| SBC001 | pass123 | John Adewale | +2348012345678 | 1990-05-15 | Male | Engineering |

### Tab 2: `SALARY`
| employee_id | full_name | month | tax | netpay | monthly_deduction | allowance | bonus | total_salary |
|---|---|---|---|---|---|---|---|---|
| SBC001 | John Adewale | January 2026 | 25000 | 180000 | 10000 | 35000 | 15000 | 195000 |

### Tab 3: `COMPLAINT`
| employee_id | full_name | complaint | status | date_submitted |
|---|---|---|---|---|
| SBC001 | John Adewale | AC not working in office | Pending | 2026-01-15 |

---

## 🚀 Go Live — Step by Step

### Step 1: Create a Google Cloud Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (e.g., "sunnybell-hr")
3. Enable the **Google Sheets API**:
   - Go to **APIs & Services → Library**
   - Search "Google Sheets API" → Click **Enable**
4. Create a Service Account:
   - Go to **APIs & Services → Credentials**
   - Click **Create Credentials → Service Account**
   - Name it (e.g., "hr-portal-service")
   - Click **Done**
5. Create a key:
   - Click on the new service account
   - Go to **Keys** tab → **Add Key → Create New Key**
   - Choose **JSON** → Download the file
   - This JSON file is your `GOOGLE_SERVICE_ACCOUNT_KEY`

### Step 2: Share Your Google Sheet

1. Open your Google Spreadsheet
2. Copy the **Sheet ID** from the URL:
   ```
   https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID_HERE/edit
   ```
3. Click **Share** → Add the service account email:
   ```
   your-service-account@your-project.iam.gserviceaccount.com
   ```
   Give it **Editor** access

### Step 3: Deploy to Vercel

1. Push your project to GitHub:
   ```bash
   cd sunnybell-hr-portal
   git init
   git add .
   git commit -m "Initial commit - Sunnybell HR Portal"
   git remote add origin https://github.com/your-username/sunnybell-hr-portal.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) and sign in
3. Click **Add New → Project**
4. Import your GitHub repository
5. Add **Environment Variables** (Settings → Environment Variables):

   | Variable | Value |
   |---|---|
   | `GOOGLE_SHEET_ID` | Your spreadsheet ID |
   | `GOOGLE_SERVICE_ACCOUNT_KEY` | Paste the entire JSON from Step 1 |
   | `JWT_SECRET` | Run `openssl rand -base64 32` to generate |
   | `ADMIN_USERNAME` | Your admin username |
   | `ADMIN_PASSWORD` | Your admin password (use a strong one!) |

6. Click **Deploy**

### Step 4: Custom Domain (Optional)

1. In Vercel, go to **Settings → Domains**
2. Add your domain (e.g., `hr.sunnybell.com`)
3. Update your DNS records as instructed by Vercel
4. SSL is automatic

---

## Local Development

```bash
# Clone and install
git clone https://github.com/your-username/sunnybell-hr-portal.git
cd sunnybell-hr-portal
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your actual values

# Run development server
npm run dev
# Open http://localhost:3000
```

---

## Project Structure

```
sunnybell-hr-portal/
├── app/
│   ├── api/
│   │   ├── auth/       → login, logout, session
│   │   ├── workers/    → employee profiles
│   │   ├── salary/     → salary records
│   │   └── complaints/ → complaints CRUD
│   ├── (dashboard)/    → employee pages
│   │   └── dashboard/  → main, profile, salary, complaints
│   ├── (admin)/        → admin pages
│   │   └── admin/      → overview, workers, salary, complaints
│   ├── login/          → login page
│   └── layout.tsx      → root layout
├── components/
│   ├── ui/             → SbcLogo (company logo)
│   └── layout/         → SidebarLayout
├── hooks/              → useAuth
├── lib/                → auth (JWT), rate-limit
├── services/           → google-sheets integration
├── types/              → TypeScript interfaces
├── utils/              → sanitize
├── middleware.ts        → route protection
└── .env.example         → environment template
```

---

## Support

Built for Sunnybell Ltd. For technical support, contact the development team.

© 2026 Sunnybell Ltd. All rights reserved.

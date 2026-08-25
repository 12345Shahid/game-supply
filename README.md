# AffiliateDash (Lucky Spin Dashboard)

A modern, glassmorphism-styled React dashboard built to track affiliate marketing performance for a gaming platform (Lucky Spin Casino). It allows users to monitor their personal earnings from watching ads, view their referral network, and track lifetime 20% commissions from their referrals.

## 🎯 Purpose
To provide a gamified, engaging dashboard for users to track their passive income and referral network. It demonstrates complex real-time database queries and a sleek, responsive UI.

## 📸 Architecture & Workflow

```mermaid
flowchart TD
    U[User] -->|Login| Auth[Supabase Auth]
    Auth -->|Session Token| UI[React / Vite Frontend]
    UI -->|Load Stats| DB[(Supabase PostgreSQL)]
    UI -->|Copy Referral Link| Clip[Clipboard API]
    
    subgraph Data Flow
        DB -->|Total Ad Watches| UI
        DB -->|Referral Network| UI
        DB -->|Calculated 20% Commission| UI
    end
```

## ✨ Features
*   **Real-time Stat Cards:** Displays ads watched, personal earnings, total referrals, and referral earnings dynamically.
*   **Affiliate Logic:** Automatically calculates a 20% lifetime commission based on the ad-watching activity of referred users.
*   **Withdrawal System:** Tracks the withdrawable balance versus pending withdrawals.
*   **Glassmorphism UI:** Built with Tailwind CSS, featuring gradient text, glow effects, and a premium dark-mode aesthetic.

## 🛠️ Tech Stack
*   **Framework:** React 18, Vite
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS (with custom utility classes)
*   **Database & Auth:** Supabase (PostgreSQL)
*   **Routing:** React Router DOM v6

## ⚙️ Setup & Installation

### Prerequisites
*   Node.js (v18+)
*   A [Supabase](https://supabase.com/) project

### 1. Clone the repository
```bash
git clone https://github.com/12345Shahid/game-supply.git
cd game-supply
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env.local` and configure it:
```bash
cp .env.example .env.local
```
*   `VITE_SUPABASE_URL`: Your Supabase project URL.
*   `VITE_SUPABASE_ANON_KEY`: Your Supabase public Anon key.

### 4. Database Setup
Ensure your Supabase project includes the `users`, `ad_watches`, and `withdrawals` tables as referenced in the codebase. (Schema definitions are located in `sql/affiliate_schema.sql`).

### 5. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173` to access the dashboard.

## ⚠️ Known Limitations
*   **Game URL:** The dashboard currently links out to an external Vercel deployment of the actual game (`lucky-spin-casino-chi`).
*   **Withdrawal Processing:** The "Request Withdrawal" button creates a pending state in the database but requires a separate admin panel to fulfill the transaction.

## 🔮 Future Improvements
*   [ ] Add a graph/chart component (e.g., Recharts) to visualize earnings over time.
*   [ ] Implement a tiered referral system (e.g., 20% for Level 1, 5% for Level 2).

---
*Created by [Shahid](https://github.com/12345Shahid)*

<p align="center">
  <img src="./public/assets/aistudio/TuguTugu_Logo_fab5865f.jpg" width="128" alt="TuGuTuGu logo">
</p>

<h1 align="center">TuGuTuGu</h1>

<p align="center">
  <strong>Rescue surplus food before closing time.</strong><br>
  <a href="#features">Features</a> ·
  <a href="#tech-stack">Tech Stack</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#try-a-pickup">Try a Pickup</a> ·
  <a href="#project-structure">Project Structure</a>
</p>

**TuGuTuGu** is a surplus food marketplace for Jakarta. Local bakeries, cafés, restaurants, and grocery stores offer unsold food as discounted **Surprise Bags** or free **Community Bags**. Customers reserve a bag and collect it at the store during the pickup window.

> [!NOTE]
> This interactive frontend prototype runs on sample data and browser storage. Login, payments, QR verification, and donations are simulated. The demo runs without a live backend or payment gateway. See the [Supabase guide](./supabase/README.md) for backend development.

## Features

### Consumer App

- **Home Feed** — Choose a location, browse categories, and follow live countdowns for expiring deals. Featured carousels and nearby listings include *Midnight Deals*, *Free Food, Zero Cost*, and *Rescue Food Near You*.
- **Search & Filters** — Search by keyword or category. Filter for *Free Food Only*, *Midnight Deals*, halal, vegetarian, or nut-free items. Sort by distance, price, or discount.
- **Explore Map** — Pan and zoom the city map, switch between *Area* and *Rute* (Rescue Route), and preview stores. Nearby markers cluster as you zoom out. Drag the bottom sheet between `peek`, `half`, and `full`.
- **Checkout & QR Pickup** — Choose GoPay, ShopeePay, Cash on Pickup (COD), or a Free Community Claim (Rp 0). Each order generates a simulated QR pass and an order ID.
- **Orders & Profile** — Track active and past orders, reopen a pickup pass, edit your profile, save pickup locations, and manage linked e-wallets, dietary preferences, and alerts. The profile also includes FAQs and a demo reset.
- **VIP & Impact** — Browse membership plans, apply eligible vouchers, review subscription receipts, view simulated donations, and share food rescue estimates.

### Merchant Portal

- **Auth Flow** — Sign in with the demo merchant account or register a store.
- **Orders & Check-in** — Search orders and filter by `All`, `Ready`, `Unpaid COD`, `Completed`, or `Cancelled`. Use the simulated QR lookup or enter an order ID, confirm cash payments, and complete pickups. Cancelling a ready order restores its stock.
- **Surplus Bags Management** — Create, edit, or delete bags. Choose photo presets, set prices and pickup windows, add dietary tags, and adjust stock immediately in the demo.
- **Insights & Store Settings** — Review estimated food rescued (kg), avoided emissions (kg CO₂e), confirmed revenue, pending COD totals, and payment method mix. Open or pause the store, select a payout channel, and configure cashier and low-stock alerts.
- **Promoted Listings** — Choose a cost-per-click package and set a daily budget, top up demo ad credit, and review spending history.

### Admin Dashboard

- **Accounts** — Verify merchants, suspend accounts, and restore access.
- **Food Listings** — Review listings, take them down, or restore them.
- **Customer Reports** — Review reported issues and update their status.
- **Promoted Listings** — Monitor active campaigns and manage promotional placements.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework & language | React 19 and TypeScript |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 with `@tailwindcss/vite` |
| Icons | Lucide React |
| Fonts | Sora, Inter, and JetBrains Mono via Google Fonts |
| Demo data | React state and browser `localStorage` |
| Optional backend | Supabase Auth, PostgreSQL, Row Level Security, and Storage |

## Getting Started

### Prerequisites

Use **Node.js 22.13+** and **npm**. Git is only needed if you clone the repository. The frontend demo runs without a Supabase account or an `.env` file.

### Installation & Local Development

If you downloaded the ZIP, extract it and open the folder containing `package.json`. If you use Git, replace the placeholders below with the repository URL and folder name.

```bash
git clone <your-repo-url>
cd <repo-folder>
```

Install the locked dependencies and start the development server.

```bash
npm ci
npm run dev
```

You can also use `npm install` when updating dependencies. Open [http://localhost:3000](http://localhost:3000) or the URL printed by Vite.

### Try a Pickup

On your first visit, the demo opens in the consumer view. Keep the same tab open throughout the walkthrough.

1. In **Search**, find **Morning Bakehouse Surprise Bag** from **Atelier Boulangerie** in Senopati. The demo price is **Rp35.000**, down from Rp140.000.
2. Select **Reserve** and choose **Cash on Pickup (COD)** without a VIP voucher. Confirm the reservation, note the order ID, and select **View My Order**.
3. Go to **Profile → Login as a Merchant** and submit the prefilled form.
4. In **Orders & Check-in**, search for the order ID and select **Confirm Cash & Hand Over**.

The payment status changes to **Paid** and the pickup status changes to **Completed**.

| To try | From the consumer app |
| --- | --- |
| Merchant registration | **Profile → Register as a Merchant** |
| Admin dashboard | **Profile → Log Out → Log in with Google → Admin TuGuTuGu** |
| Reset demo data | **Profile → Account & Security → Reset Data ke Awal** |

> [!TIP]
> Refreshing the page restores sample orders and stock. Selected profile settings, VIP data, ad credits, and reports persist in the same browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite on port `3000` by default. |
| `npm run build` | Build the production bundle in `dist/`. |
| `npm run preview` | Preview the latest build locally. |
| `npm run lint` | Run TypeScript checks with `tsc --noEmit`. |
| `npm run clean` | Remove `dist/` and `server.js` in a shell that supports `rm -rf`. |
| `npm run db:bundle` | Rebuild `supabase/setup.sql` from migrations and seed data. |
| `npm run test:race` | Test concurrent orders and access rules against a configured Supabase project. |

## Development

### Optional Supabase Backend

The [frontend](./src/App.tsx) loads [sample marketplace data](./src/data/mockMarketplace.ts). Adding an `.env` file alone does not connect the UI to the [Supabase API layer](./src/api/).

For backend development, follow the [Supabase setup guide](./supabase/README.md). Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Use a test project for `npm run test:race` because it creates accounts and listings.

### Changes from Earlier Prototypes

| Earlier documentation | Current demo |
| --- | --- |
| Midnight Rescue, Free Community Food, Near You | The home feed now uses *Midnight Deals*, *Free Food, Zero Cost*, and *Rescue Food Near You*. |
| Free Only and Rescue Route | Look for *Free Food Only* in Search and *Rute* in Explore. |
| Toko check-in stamps | Sample map areas still define stamp targets. The current map has no stamp collection action. |
| GoPay, OVO, DANA, ShopeePay | The current checkout offers GoPay and ShopeePay as e-wallet options. |
| Node.js 18+ or Bun | The locked dependencies require a newer version of Node.js. Use Node.js 22.13+ with npm. Bun support is unverified. |

## Project Structure

```text
TuGuTuGu/
├── index.html                     # HTML entry point and Google Fonts
├── public/assets/                 # Brand assets and logos
├── scripts/
│   ├── bundle-sql.mjs             # SQL bundle generator
│   └── race-test.mjs              # Concurrent order and access tests
├── src/
│   ├── App.tsx                    # Role switching, root state, localStorage sync
│   ├── main.tsx                   # React mount point
│   ├── index.css                  # Tailwind CSS v4 and design tokens
│   ├── api/                       # Supabase client and service modules
│   ├── assets/images/             # Food photos and banners
│   ├── types/
│   │   └── marketplace.ts         # Listing, order, and merchant types
│   ├── data/
│   │   └── mockMarketplace.ts     # Sample listings, orders, areas, routes, and accounts
│   └── components/
│       ├── AdminDashboard.tsx
│       ├── BrandLogo.tsx
│       ├── CheckoutFlow.tsx
│       ├── ConsumerAuth.tsx
│       ├── ConsumerExplore.tsx
│       ├── ConsumerHome.tsx
│       ├── ConsumerImpact.tsx
│       ├── ConsumerOrders.tsx
│       ├── ConsumerProfile.tsx
│       ├── ConsumerSearch.tsx
│       ├── FoodCard.tsx
│       ├── HorizontalCarousel.tsx
│       ├── ListingDetailSheet.tsx
│       ├── MerchantPortal.tsx
│       ├── PromoPopupModal.tsx
│       ├── QrCodeSvg.tsx
│       ├── ReportIssueModal.tsx
│       ├── ShareImpactModal.tsx
│       ├── VipHubModal.tsx
│       └── VipLogo.tsx
├── supabase/
│   ├── README.md                  # Backend setup and API guide
│   ├── dev/                       # Development utilities
│   ├── migrations/                # Schema, policies, functions, and storage
│   ├── seed.sql                   # Sample database records
│   └── setup.sql                  # Generated setup script
├── .env.example                   # Environment template without secrets
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## Security Note Before Pushing

- Never commit `.env`, API secrets, or credentials. The repository ignores `.env` and `.env.*` while keeping `.env.example` under version control.
- Keep the Supabase `service_role` key on the server. Never put it in a `VITE_*` variable.
- The demo stores local data under `tugutugu_*` keys in `localStorage`. Use sample details when testing accounts and payments.

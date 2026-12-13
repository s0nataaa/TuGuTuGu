<p align="center">
  <img src="./public/assets/aistudio/TuguTugu_Logo_fab5865f.jpg" width="128" alt="TuGuTuGu logo">
</p>

<h1 align="center">TuGuTuGu</h1>

<p align="center">
  <strong>Rescue surplus food before closing time.</strong><br>
  <a href="#quick-start">Quick start</a> ·
  <a href="#try-a-pickup">Try a pickup</a> ·
  <a href="#features">Features</a> ·
  <a href="#development">Development</a>
</p>

TuGuTuGu is a food rescue marketplace prototype for Jakarta. Local bakeries, cafés, restaurants, and grocery stores can offer unsold food as discounted **Surprise Bags** or free **Community Bags**. Customers choose a bag, check the pickup window, and collect it in person.

## Quick start

With **Node.js 22.13+** and **npm** installed, run these commands in the folder containing `package.json`.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) or the URL printed by Vite. The demo starts in the consumer view on your first visit. No Supabase account or `.env` file is required.

## Try a pickup

Follow one order from the bakery shelf to the merchant dashboard.

1. In **Search**, find **Morning Bakehouse Surprise Bag** from **Atelier Boulangerie** in Senopati. The demo price is **Rp35.000**, down from Rp140.000.
2. Select **Reserve** and choose **Cash on Pickup (COD)** without a VIP voucher. Confirm the reservation, note the order ID, and select **View My Order**.
3. In the same tab, go to **Profile → Login as a Merchant**. Submit the prefilled demo form.
4. In **Orders & Check-in**, search for the order ID and select **Confirm Cash & Hand Over**.

The payment status changes to **Paid** and the pickup status changes to **Completed**.

> [!TIP]
> Keep the tab open during the walkthrough. Refreshing restores the sample orders and stock. The browser saves selected preferences, VIP data, and reports in `localStorage`.

## Features

| Role | What you can do |
| --- | --- |
| **Consumer** | Explore pickup routes, filter by dietary preferences, claim free bags, apply VIP vouchers, and track orders. |
| **Merchant** | Publish bags, adjust stock, confirm pickups, manage cost-per-click promotions, and review revenue and food rescue estimates. |
| **Admin** | Verify merchants, moderate listings, review customer reports, and monitor promoted offers. |

**Try the admin dashboard** by selecting **Profile → Log Out → Log in with Google → Admin TuGuTuGu** in the consumer app. The account picker is simulated.

**Reset demo data** from **Profile → Account & Security → Reset Data ke Awal**.

## Development

The frontend uses **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS 4**, and **Lucide React**.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check TypeScript types with `tsc --noEmit`. |
| `npm run build` | Build the app into `dist/`. |
| `npm run preview` | Preview the latest build locally. |

### Where to make changes

- [App.tsx](./src/App.tsx) manages role switching, orders, stock, and browser storage.
- [mockMarketplace.ts](./src/data/mockMarketplace.ts) defines sample stores, bags, accounts, and VIP plans.
- The [components directory](./src/components/) contains the consumer, merchant, and admin screens.

### Optional Supabase backend

The demo uses local data. Authentication, GoPay and ShopeePay payments, QR verification, and donations are simulated.

The repository also includes a separate [Supabase API layer](./src/api/) and [database setup guide](./supabase/README.md). Adding a `.env` file alone does not switch the UI to Supabase.

- `npm run db:bundle` rebuilds `supabase/setup.sql` from the migrations and seed data.
- `npm run test:race` checks concurrent orders against a configured Supabase project. Use a test project because the script creates accounts and listings.

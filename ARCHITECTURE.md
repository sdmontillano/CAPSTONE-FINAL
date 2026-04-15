# 🏗️ RG28 System Architecture Diagram

## System Overview

```
┌────────────────────────────────────────────────────────────────────────────┐
│                      RG28 INTEGRATED RETAIL SYSTEM                         │
│                    Motorcycle Parts Shop - Cagayan de Oro                  │
└────────────────────────────────────────────────────────────────────────────┘

                                    ▼

┌────────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND LAYER (Vue 3)                           │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌──────────────────────┐              ┌─────────────────────────┐        │
│  │   Admin Dashboard    │              │   Customer Portal       │        │
│  │  (/admin)            │              │   (/customer)           │        │
│  │                      │              │                         │        │
│  │  • Overview Stats    │              │  • Product Catalog      │        │
│  │  • Loyalty Analytics │              │  • Shopping Cart        │        │
│  │  • Low Stock Alerts  │              │  • Online Pre-Orders    │        │
│  │  • Member Management │              │  • Loyalty Display      │        │
│  └──────────────────────┘              └─────────────────────────┘        │
│            │                                        │                      │
└────────────┼────────────────────────────────────────┼──────────────────────┘
             │                                        │
             ▼                                        ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                        COMPOSABLES LAYER (Business Logic)                  │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────┐  ┌─────────────┐     │
│  │  useCart    │  │  useLoyalty  │  │ useInventory│  │ useProducts │     │
│  │             │  │              │  │             │  │             │     │
│  │ • addToCart │  │ • awardPoints│  │ • stockIn   │  │ • fetch     │     │
│  │ • checkout  │  │ • redeem     │  │ • stockOut  │  │ • search    │     │
│  │ • preOrder  │  │ • insights   │  │ • adjust    │  │ • filter    │     │
│  │ • pickup    │  │ • topCustomer│  │ • alerts    │  │ • lowStock  │     │
│  └──────┬──────┘  └──────┬───────┘  └──────┬─────┘  └──────┬──────┘     │
│         │                │                  │                │             │
│         └────────────────┼──────────────────┼────────────────┘             │
│                          │                  │                              │
└──────────────────────────┼──────────────────┼──────────────────────────────┘
                           │                  │
                           ▼                  ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                         API LAYER (frappe-ui call)                         │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│    frappe.client.get_list    frappe.client.get    frappe.client.insert   │
│    frappe.client.set_value   frappe.client.delete                         │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                      BACKEND LAYER (Frappe Framework)                      │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│                          FRAPPE DOCTYPES                                   │
│                                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  Products    │  │  Customers   │  │ Loyalty Card │  │  Suppliers   │ │
│  │              │  │              │  │              │  │              │ │
│  │ • name       │  │ • name       │  │ • customer   │  │ • name       │ │
│  │ • product_   │  │ • name1      │  │ • points_bal │  │ • supplier_  │ │
│  │   name       │  │ • email      │  │ • total_     │  │   name       │ │
│  │ • price      │  │ • phone      │  │   earned     │  │ • contact    │ │
│  │ • quantity   │  │ • address    │  │ • tier       │  │ • email      │ │
│  │ • category   │  │ • customer_  │  │ • member_    │  │              │ │
│  │ • supplier   │  │   type       │  │   since      │  │              │ │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │ In Store     │  │ Online Pre   │  │ Successful   │  │ Transaction  │ │
│  │ Order        │  │ Order        │  │ Sale         │  │ History      │ │
│  │              │  │              │  │              │  │              │ │
│  │ • customer   │  │ • customer   │  │ • customer   │  │ • trans_type │ │
│  │ • order_date │  │ • order_date │  │ • total_amt  │  │ • amount     │ │
│  │ • total_amt  │  │ • pickup_    │  │ • sale_date  │  │ • reference  │ │
│  │ • status     │  │   date       │  │ • sale_type  │  │ • trans_date │ │
│  │ • receipt_#  │  │ • status     │  │ • receipt_#  │  │ • notes      │ │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                   │
│  │ Ordered Item │  │  Payment     │  │  Delivery    │                   │
│  │              │  │              │  │              │                   │
│  │ • order      │  │ • order      │  │ • order      │                   │
│  │ • product    │  │ • payment_   │  │ • delivery_  │                   │
│  │ • quantity   │  │   method     │  │   date       │                   │
│  │ • price      │  │ • amount     │  │ • status     │                   │
│  │              │  │ • status     │  │ • method     │                   │
│  └──────────────┘  └──────────────┘  └──────────────┘                   │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Transaction Flow Diagrams

### 1. IN-STORE SALE FLOW

```
Customer                Cart               Inventory           Loyalty
   │                     │                     │                  │
   │  Add Product        │                     │                  │
   ├────────────────────>│                     │                  │
   │                     │  Check Stock        │                  │
   │                     ├────────────────────>│                  │
   │                     │  Stock Available    │                  │
   │                     │<────────────────────┤                  │
   │  Item Added         │                     │                  │
   │<────────────────────┤                     │                  │
   │                     │                     │                  │
   │  Checkout           │                     │                  │
   ├────────────────────>│                     │                  │
   │                     │  Redeem Points?     │                  │
   │                     ├─────────────────────┼─────────────────>│
   │                     │  Discount Amount    │                  │
   │                     │<─────────────────────┼──────────────────┤
   │                     │  Reduce Stock       │                  │
   │                     ├────────────────────>│                  │
   │                     │  Stock Updated      │                  │
   │                     │<────────────────────┤                  │
   │                     │  Award Points       │                  │
   │                     ├─────────────────────┼─────────────────>│
   │                     │  Points + Tier      │                  │
   │                     │<─────────────────────┼──────────────────┤
   │  Receipt + Points   │                     │                  │
   │<────────────────────┤                     │                  │
   │                     │                     │                  │
```

### 2. PRE-ORDER FLOW

```
Customer              Cart              Inventory           Delivery
   │                   │                    │                  │
   │  Place Pre-Order  │                    │                  │
   ├──────────────────>│                    │                  │
   │                   │  Reserve Stock     │                  │
   │                   ├───────────────────>│                  │
   │                   │  Stock Reserved    │                  │
   │                   │<───────────────────┤                  │
   │                   │  Create Delivery   │                  │
   │                   ├────────────────────┼─────────────────>│
   │  Order Confirmed  │                    │                  │
   │<──────────────────┤                    │                  │
   │                   │                    │                  │
   │  [Pickup Date]    │                    │                  │
   │                   │                    │                  │
   │  Complete Pickup  │                    │                  │
   ├──────────────────>│                    │                  │
   │                   │  Update Status     │                  │
   │                   ├────────────────────┼─────────────────>│
   │                   │  Award Points      │                  │
   │                   │  (to Loyalty)      │                  │
   │  Items + Receipt  │                    │                  │
   │<──────────────────┤                    │                  │
   │                   │                    │                  │
```

### 3. LOYALTY TIER PROGRESSION

```
Bronze (0 pts)
    │
    │ Earn ₱1,000 → +1,000 pts
    │ (1x multiplier)
    ▼
Silver (1,000 pts)
    │
    │ Earn ₱3,333 → +4,000 pts
    │ (1.2x multiplier: 3,333 × 1.2 = 4,000)
    ▼
Gold (5,000 pts)
    │
    │ Earn ₱3,333 → +5,000 pts
    │ (1.5x multiplier: 3,333 × 1.5 = 5,000)
    ▼
Platinum (10,000 pts)
    │
    │ Earn ₱1,000 → +2,000 pts
    │ (2x multiplier)
    ▼
Keep Earning! 🎉
```

### 4. INVENTORY MOVEMENT

```
┌─────────────────────────────────────────────────────┐
│              STOCK MOVEMENT TRACKING                │
└─────────────────────────────────────────────────────┘

                      PRODUCT
                    (Quantity: 100)
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
   Stock In          Stock Out         Adjust
  (Add Stock)      (Remove Stock)   (Correction)
        │                 │                 │
        │                 │                 │
    Supplier          Customer          Physical
    Delivery           Sale              Count
        │                 │                 │
        │                 │                 │
        └─────────────────┼─────────────────┘
                          │
                          ▼
                  Transaction History
                  • Type: In/Out/Adjust
                  • Quantity: +/- amount
                  • Reference: Order #
                  • Date: timestamp
                  • Notes: description
```

---

## Data Relationships

```
                        ┌──────────────┐
                        │  Customer    │
                        │              │
                        └──────┬───────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
        ┌──────────┐     ┌──────────┐    ┌──────────┐
        │ In Store │     │  Online  │    │ Loyalty  │
        │  Order   │     │Pre Order │    │   Card   │
        └────┬─────┘     └────┬─────┘    └──────────┘
             │                │
             │                │
        ┌────┴────────────────┴────┐
        │                          │
        ▼                          ▼
  ┌──────────┐              ┌──────────┐
  │ Payment  │              │ Delivery │
  └──────────┘              └──────────┘
        │                          │
        └────────────┬─────────────┘
                     │
                     ▼
            ┌─────────────────┐
            │ Successful Sale │
            └─────────────────┘
                     │
                     ▼
            ┌─────────────────┐
            │   Transaction   │
            │    History      │
            └─────────────────┘


        ┌──────────┐
        │ Products │
        └────┬─────┘
             │
             │
        ┌────┴─────────────┐
        │                  │
        ▼                  ▼
  ┌──────────┐      ┌──────────┐
  │ Ordered  │      │Inventory │
  │  Item    │      │Movement  │
  └──────────┘      └──────────┘
```

---

## Component Integration Map

```
┌─────────────────────────────────────────────────────────────┐
│                  INTEGRATED SYSTEM FLOW                     │
└─────────────────────────────────────────────────────────────┘

    USER ACTION              COMPOSABLE           BACKEND
         │                      │                    │
         ▼                      ▼                    ▼
    ┌────────┐            ┌─────────┐         ┌──────────┐
    │ Browse │───────────>│useProdu-│────────>│ Products │
    │Products│            │  cts    │         │ Doctype  │
    └────────┘            └─────────┘         └──────────┘
         │
         ▼
    ┌────────┐            ┌─────────┐         ┌──────────┐
    │ Add to │───────────>│useCart  │────────>│ Products │
    │  Cart  │            │(validate│         │ (check   │
    └────────┘            │ stock)  │         │  stock)  │
         │                └─────────┘         └──────────┘
         ▼
    ┌────────┐            ┌─────────┐         ┌──────────┐
    │Checkout│───────────>│useCart  │────┬───>│ Order    │
    │        │            │         │    │    │ Doctype  │
    └────────┘            └─────────┘    │    └──────────┘
         │                     │          │
         │                     │          ├───>┌──────────┐
         │                     │          │    │ Payment  │
         │                     │          │    │ Doctype  │
         │                     │          │    └──────────┘
         │                     │          │
         │                     ▼          ├───>┌──────────┐
         │              ┌─────────┐      │    │Inventory │
         │              │useInven-│<─────┘    │ Update   │
         │              │  tory   │           └──────────┘
         │              │(stockOut│
         │              └─────────┘           ┌──────────┐
         │                     │          ┌──>│ Loyalty  │
         │                     ▼          │   │  Points  │
         │              ┌─────────┐      │   └──────────┘
         │              │useLoya- │──────┘
         │              │  lty    │           ┌──────────┐
         │              │(award)  │──────────>│Transact- │
         ▼              └─────────┘           │  ion     │
    ┌────────┐                                │ History  │
    │Receipt │<────── RETURN RESULT ──────────└──────────┘
    │+ Points│
    └────────┘
```

---

## File Structure

```
apps/pos/
├── doppio/                      # Frappe app
├── frappe/                      # Frappe framework
├── pos/                         # Main POS app
│   ├── fixtures/
│   │   ├── sample_data.py      # ⭐ Data population script
│   │   ├── sample_data.json    # JSON fixtures
│   │   └── README.md
│   ├── pos/
│   │   ├── doctype/            # Frappe doctypes definitions
│   │   └── ...
│   ├── rg28-pos/               # ⭐ Vue frontend
│   │   ├── src/
│   │   │   ├── composables/    # ⭐ Business logic
│   │   │   │   ├── useCart.ts         # 🔥 Cart + Checkout
│   │   │   │   ├── useLoyalty.ts      # 🔥 CRM + Loyalty
│   │   │   │   ├── useInventory.ts    # 🔥 Stock management
│   │   │   │   ├── useProducts.ts
│   │   │   │   ├── useCustomers.ts
│   │   │   │   ├── useSales.ts
│   │   │   │   └── useOrders.ts
│   │   │   ├── pages/          # ⭐ UI Components
│   │   │   │   ├── AdminDashboard.vue  # 🔥 Admin interface
│   │   │   │   └── CustomerHome.vue    # Customer view
│   │   │   └── ...
│   │   └── ...
│   ├── SYSTEM_IMPLEMENTATION.md  # 📚 Full documentation
│   ├── UPDATE_SUMMARY.md         # 📚 Changes summary
│   └── QUICK_START.md            # 📚 This guide
└── ...

🔥 = Recently created/updated
⭐ = Important files
📚 = Documentation
```

---

## Technology Stack

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND                             │
│  • Vue 3 (Composition API)                              │
│  • TypeScript                                           │
│  • frappe-ui (API client)                               │
│  • Tailwind CSS (styling)                               │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                     BACKEND                             │
│  • Frappe Framework (Python)                            │
│  • MariaDB (database)                                   │
│  • Redis (caching & queuing)                            │
│  • Nginx (web server)                                   │
└─────────────────────────────────────────────────────────┘
```

---

## Key Metrics & KPIs

```
┌──────────────────────────────────────────────────────────┐
│              BUSINESS METRICS TRACKING                   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Sales Metrics:                                          │
│  • Daily revenue                                         │
│  • Transaction count                                     │
│  • Average transaction value                             │
│  • Sales by category                                     │
│                                                          │
│  Inventory Metrics:                                      │
│  • Total stock value                                     │
│  • Stock turnover rate                                   │
│  • Low stock alerts count                                │
│  • Out-of-stock incidents                                │
│                                                          │
│  Customer Metrics:                                       │
│  • Active loyalty members                                │
│  • Tier distribution                                     │
│  • Average points per customer                           │
│  • Redemption rate                                       │
│  • Customer lifetime value                               │
│  • Purchase frequency                                    │
│                                                          │
│  Operational Metrics:                                    │
│  • In-store vs Pre-order ratio                           │
│  • Order fulfillment time                                │
│  • Pickup completion rate                                │
│  • Inventory accuracy                                    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

**System Version**: 1.0.0  
**Last Updated**: November 1, 2025  
**Status**: Production Ready ✅

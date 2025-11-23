# 📱 TrimGo — Haircuts On-Demand  
### **Complete User Flow & Feature Specification (Developer-Ready)**  
Version: 1.1  
Format: Markdown Documentation  
Goal: Provide a clear structure for implementing TrimGo's core experience.

---

# 🛠️ Tech Stack

## Frontend
- **React Native** with **TypeScript**
- **Expo** and **Expo Router**
- **React Native Paper** (UI Framework)

## Backend & Database
- **Supabase** (Backend/Database)

---

# 🗄️ Database Schema (Supabase/PostgreSQL)

## Core Tables

### `users`
Primary user accounts (extends Supabase auth.users)
```sql
- id (uuid, PK, references auth.users)
- email (text, unique)
- first_name (text)
- last_name (text)
- phone (text, unique)
- avatar_url (text)
- default_address_id (uuid, FK → addresses.id)
- referral_code (text, unique)
- referral_link (text, unique) -- trimgo.com/r/[username]
- credits_balance (numeric, default 0)
- onboarding_completed (boolean, default false)
- language_preference (text, default 'en')
- notification_preferences (jsonb)
- created_at (timestamptz)
- updated_at (timestamptz)
```

### `addresses`
User saved addresses
```sql
- id (uuid, PK)
- user_id (uuid, FK → users.id)
- label (text) -- "Home", "Work", etc.
- street_address (text)
- city (text)
- postal_code (text)
- country (text)
- latitude (numeric)
- longitude (numeric)
- is_default (boolean, default false)
- created_at (timestamptz)
- updated_at (timestamptz)
```

### `barbers`
Barber profiles
```sql
- id (uuid, PK)
- user_id (uuid, FK → users.id, unique) -- if barber has account
- name (text)
- email (text, unique)
- phone (text, unique)
- avatar_url (text)
- bio (text)
- is_verified (boolean, default false)
- is_active (boolean, default true)
- rating_average (numeric, default 0)
- total_reviews (integer, default 0)
- total_bookings (integer, default 0)
- qr_code_url (text)
- share_link (text, unique) -- trimgo.com/barber/[id]
- location_latitude (numeric) -- for at-home service radius
- location_longitude (numeric)
- service_radius_km (integer, default 10)
- created_at (timestamptz)
- updated_at (timestamptz)
```

### `shops`
Barbershop locations (for in-shop services)
```sql
- id (uuid, PK)
- name (text)
- address (text)
- city (text)
- postal_code (text)
- country (text)
- latitude (numeric)
- longitude (numeric)
- phone (text)
- email (text)
- opening_hours (jsonb) -- {monday: {open: "09:00", close: "18:00"}, ...}
- is_active (boolean, default true)
- created_at (timestamptz)
- updated_at (timestamptz)
```

### `barber_shops`
Many-to-many: Barbers can work at multiple shops
```sql
- id (uuid, PK)
- barber_id (uuid, FK → barbers.id)
- shop_id (uuid, FK → shops.id)
- is_primary (boolean, default false)
- created_at (timestamptz)
```

### `categories`
Service categories (Fades, Beard Trim, Classic Cuts, etc.)
```sql
- id (uuid, PK)
- name (text, unique)
- slug (text, unique)
- icon (text) -- icon name or URL
- display_order (integer)
- is_active (boolean, default true)
- created_at (timestamptz)
```

### `services`
Services offered by barbers
```sql
- id (uuid, PK)
- barber_id (uuid, FK → barbers.id)
- category_id (uuid, FK → categories.id)
- name (text)
- description (text)
- duration_minutes (integer)
- price_at_home (numeric)
- price_in_shop (numeric)
- is_available_at_home (boolean, default true)
- is_available_in_shop (boolean, default true)
- is_active (boolean, default true)
- display_order (integer)
- created_at (timestamptz)
- updated_at (timestamptz)
```

### `barber_gallery`
Portfolio photos for barbers
```sql
- id (uuid, PK)
- barber_id (uuid, FK → barbers.id)
- image_url (text)
- caption (text)
- display_order (integer)
- created_at (timestamptz)
```

### `availability_slots`
Barber availability schedule
```sql
- id (uuid, PK)
- barber_id (uuid, FK → barbers.id)
- day_of_week (integer) -- 0=Sunday, 1=Monday, ..., 6=Saturday
- start_time (time)
- end_time (time)
- is_available_at_home (boolean, default true)
- is_available_in_shop (boolean, default true)
- created_at (timestamptz)
```

### `bookings`
Appointment bookings
```sql
- id (uuid, PK)
- user_id (uuid, FK → users.id)
- barber_id (uuid, FK → barbers.id)
- service_id (uuid, FK → services.id)
- shop_id (uuid, FK → shops.id, nullable) -- null if at-home
- address_id (uuid, FK → addresses.id, nullable) -- null if in-shop
- booking_type (text) -- 'at_home' | 'in_shop'
- scheduled_at (timestamptz)
- duration_minutes (integer)
- price (numeric)
- status (text) -- 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
- referral_code_used (text, nullable)
- payment_status (text) -- 'pending' | 'paid' | 'refunded'
- payment_method (text, nullable)
- cancellation_reason (text, nullable)
- cancelled_at (timestamptz, nullable)
- completed_at (timestamptz, nullable)
- barber_eta_minutes (integer, nullable) -- for at-home bookings
- barber_location_latitude (numeric, nullable) -- real-time tracking
- barber_location_longitude (numeric, nullable)
- created_at (timestamptz)
- updated_at (timestamptz)
```

### `reviews`
User reviews for barbers
```sql
- id (uuid, PK)
- booking_id (uuid, FK → bookings.id, unique)
- user_id (uuid, FK → users.id)
- barber_id (uuid, FK → barbers.id)
- rating (integer) -- 1-5 stars
- comment (text, nullable)
- is_verified (boolean, default false) -- verified booking
- created_at (timestamptz)
- updated_at (timestamptz)
```

### `review_photos`
Photos attached to reviews
```sql
- id (uuid, PK)
- review_id (uuid, FK → reviews.id)
- image_url (text)
- display_order (integer)
- created_at (timestamptz)
```

### `favorites`
User favorites (barbers, shops, services)
```sql
- id (uuid, PK)
- user_id (uuid, FK → users.id)
- favorite_type (text) -- 'barber' | 'shop' | 'service'
- barber_id (uuid, FK → barbers.id, nullable)
- shop_id (uuid, FK → shops.id, nullable)
- service_id (uuid, FK → services.id, nullable)
- created_at (timestamptz)
- UNIQUE(user_id, favorite_type, barber_id, shop_id, service_id)
```

### `referrals`
Referral tracking
```sql
- id (uuid, PK)
- referrer_user_id (uuid, FK → users.id) -- user who referred
- referred_user_id (uuid, FK → users.id, nullable) -- new user who signed up
- referral_code (text)
- status (text) -- 'pending' | 'completed' | 'expired'
- credits_earned (numeric, default 0)
- credits_awarded (numeric, default 0)
- expires_at (timestamptz)
- completed_at (timestamptz, nullable)
- created_at (timestamptz)
```

### `payments`
Payment transactions
```sql
- id (uuid, PK)
- booking_id (uuid, FK → bookings.id)
- user_id (uuid, FK → users.id)
- amount (numeric)
- currency (text, default 'EUR')
- payment_method (text) -- 'card' | 'apple_pay' | 'google_pay' | 'cash'
- payment_provider (text, nullable) -- Stripe, etc.
- transaction_id (text, nullable)
- status (text) -- 'pending' | 'succeeded' | 'failed' | 'refunded'
- refund_amount (numeric, nullable)
- refunded_at (timestamptz, nullable)
- created_at (timestamptz)
- updated_at (timestamptz)
```

### `payment_methods`
Saved payment methods
```sql
- id (uuid, PK)
- user_id (uuid, FK → users.id)
- type (text) -- 'card' | 'apple_pay' | 'google_pay'
- provider (text) -- 'stripe', etc.
- last_four (text, nullable) -- for cards
- brand (text, nullable) -- 'visa', 'mastercard', etc.
- is_default (boolean, default false)
- expires_at (timestamptz, nullable)
- created_at (timestamptz)
- updated_at (timestamptz)
```

### `notifications`
User notifications
```sql
- id (uuid, PK)
- user_id (uuid, FK → users.id)
- type (text) -- 'booking_confirmed' | 'barber_arriving' | 'booking_completed', etc.
- title (text)
- message (text)
- data (jsonb, nullable) -- additional data
- is_read (boolean, default false)
- read_at (timestamptz, nullable)
- created_at (timestamptz)
```

## Indexes (Performance Optimization)
```sql
-- Users
CREATE INDEX idx_users_referral_code ON users(referral_code);
CREATE INDEX idx_users_email ON users(email);

-- Addresses
CREATE INDEX idx_addresses_user_id ON addresses(user_id);

-- Barbers
CREATE INDEX idx_barbers_location ON barbers USING GIST (point(location_longitude, location_latitude));
CREATE INDEX idx_barbers_verified ON barbers(is_verified, is_active);
CREATE INDEX idx_barbers_rating ON barbers(rating_average DESC);

-- Services
CREATE INDEX idx_services_barber_id ON services(barber_id);
CREATE INDEX idx_services_category_id ON services(category_id);

-- Bookings
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_barber_id ON bookings(barber_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_scheduled_at ON bookings(scheduled_at);
CREATE INDEX idx_bookings_user_status ON bookings(user_id, status);

-- Reviews
CREATE INDEX idx_reviews_barber_id ON reviews(barber_id);
CREATE INDEX idx_reviews_rating ON reviews(rating DESC);

-- Favorites
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_type ON favorites(favorite_type, user_id);

-- Referrals
CREATE INDEX idx_referrals_referrer ON referrals(referrer_user_id);
CREATE INDEX idx_referrals_code ON referrals(referral_code);
```

## Row Level Security (RLS) Policies
- Users can only read/update their own data
- Barbers can read/update their own profile and bookings
- Public read access for barber profiles, services, reviews
- Write access controlled by authenticated users

---

# 📁 Optimal Folder Structure

```
TrimGo_v1/
├── app/                          # Expo Router app directory
│   ├── (auth)/                   # Auth group (login, signup)
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── _layout.tsx
│   ├── (tabs)/                   # Main app tabs
│   │   ├── index.tsx            # Dashboard/Home
│   │   ├── bookings.tsx         # Booking history
│   │   ├── favorites.tsx        # Favorites
│   │   ├── profile.tsx          # User profile
│   │   └── _layout.tsx
│   ├── barber/
│   │   ├── [id].tsx             # Barber profile page
│   │   └── _layout.tsx
│   ├── booking/
│   │   ├── new.tsx              # New booking flow
│   │   ├── [id].tsx             # Booking details
│   │   └── _layout.tsx
│   ├── onboarding/
│   │   ├── index.tsx
│   │   └── _layout.tsx
│   ├── _layout.tsx              # Root layout
│   └── +not-found.tsx           # 404 page
│
├── components/                   # Reusable components
│   ├── ui/                      # Base UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Avatar.tsx
│   │   ├── Badge.tsx
│   │   └── Loading.tsx
│   ├── barber/                  # Barber-related components
│   │   ├── BarberCard.tsx
│   │   ├── BarberProfile.tsx
│   │   ├── ServiceList.tsx
│   │   ├── Gallery.tsx
│   │   └── ReviewsList.tsx
│   ├── booking/                 # Booking-related components
│   │   ├── BookingFlow.tsx
│   │   ├── ServiceSelector.tsx
│   │   ├── TimeSlotPicker.tsx
│   │   ├── BookingSummary.tsx
│   │   └── BookingCard.tsx
│   ├── dashboard/               # Dashboard components
│   │   ├── AddressSelector.tsx
│   │   ├── ServiceModeSwitch.tsx
│   │   ├── CategoryChips.tsx
│   │   └── BarberSection.tsx
│   ├── forms/                   # Form components
│   │   ├── AddressForm.tsx
│   │   ├── ProfileForm.tsx
│   │   └── ReviewForm.tsx
│   └── shared/                  # Shared components
│       ├── Header.tsx
│       ├── BottomSheet.tsx
│       ├── MapView.tsx
│       └── ShareSheet.tsx
│
├── hooks/                        # Custom React hooks
│   ├── useAuth.ts
│   ├── useBarbers.ts
│   ├── useBookings.ts
│   ├── useFavorites.ts
│   ├── useLocation.ts
│   ├── useNotifications.ts
│   └── useSupabase.ts
│
├── services/                     # API & business logic
│   ├── supabase/
│   │   ├── client.ts            # Supabase client setup
│   │   ├── auth.ts              # Auth operations
│   │   ├── barbers.ts           # Barber queries
│   │   ├── bookings.ts          # Booking operations
│   │   ├── reviews.ts           # Review operations
│   │   ├── favorites.ts         # Favorites operations
│   │   └── addresses.ts         # Address operations
│   ├── storage/
│   │   └── imageUpload.ts      # Image upload to Supabase Storage
│   └── notifications/
│       └── pushNotifications.ts
│
├── types/                        # TypeScript type definitions
│   ├── database.ts              # Generated from Supabase
│   ├── barber.ts
│   ├── booking.ts
│   ├── user.ts
│   └── index.ts
│
├── utils/                        # Utility functions
│   ├── constants.ts             # App constants
│   ├── colors.ts                # Color palette
│   ├── formatting.ts            # Date, price formatting
│   ├── validation.ts            # Form validation
│   ├── distance.ts              # Distance calculations
│   └── helpers.ts               # General helpers
│
├── constants/                    # App-wide constants
│   ├── Colors.ts                # Brand colors
│   ├── Config.ts                # App config
│   └── Routes.ts                # Route names
│
├── assets/                       # Static assets
│   ├── images/
│   │   ├── logo.png
│   │   └── splash.png
│   ├── fonts/
│   └── icons/
│
├── context/                      # React Context providers
│   ├── AuthContext.tsx
│   ├── ThemeContext.tsx
│   └── LocationContext.tsx
│
├── lib/                          # Third-party library configs
│   └── react-native-paper.ts    # Paper theme config
│
├── docs/                         # Documentation
│   └── CONTEXT.md
│
├── .env                          # Environment variables (gitignored)
├── .env.example                  # Example env file
├── .gitignore
├── app.json                      # Expo config
├── package.json
├── tsconfig.json                 # TypeScript config
├── babel.config.js               # Babel config
└── README.md
```

## Key Structure Notes

### App Directory (Expo Router)
- Uses file-based routing
- `(auth)` and `(tabs)` are route groups
- Dynamic routes: `[id].tsx` for barber/booking details
- `_layout.tsx` files define nested layouts

### Components Organization
- Grouped by feature domain (barber, booking, dashboard)
- `ui/` for base components (Button, Card, etc.)
- `shared/` for cross-cutting components

### Services Layer
- All Supabase queries abstracted here
- Business logic separated from UI
- Easy to mock for testing

### Types
- Centralized TypeScript definitions
- Generated types from Supabase schema
- Domain-specific types (barber, booking, etc.)

### Utils & Constants
- Reusable utility functions
- Brand colors and constants
- Formatting helpers

---

# 🎨 0. Brand Identity & Color Palette (Design Context)

## 0.1 TrimGo Color Palette — 2025 Premium Tech Luxury  
TrimGo uses a modern, masculine, and premium color palette designed to inspire **trust**, **confidence**, and **innovation**.

### **Primary Colors**
- **Deep Navy (#0A0F1F)**  
  - Used for backgrounds, headers, splash screen  
  - Communicates reliability, stability, premium service

- **Gold Accent (#D4AF37 or slightly muted #C8A95A)**  
  - Used for logos, highlights, CTAs, important icons  
  - Creates a luxury feel and elevates brand perception  
  - Works beautifully on dark backgrounds

### **Neutral Support Colors**
- **Soft White (#F9F9F9)**  
  - Clean text and iconography  
  - High readability against navy

- **Cool Gray (#B7BCC7)**  
  - Secondary text, dividers, subtle UI elements

- **Dark Gray (#1D1F24)**  
  - Cards, shadows, overlays

### **Design Rationale**
- The palette blends **luxury cues** (dark tones + gold) with **2025 tech trends** (high contrast and crisp neutrals).
- Navy backgrounds + gold highlights position TrimGo as a **premium grooming technology brand**.
- The palette ensures:
  - strong first impression  
  - clean, modern UI  
  - viral shareability  
  - masculine yet stylish visual identity  
  - consistent recognition across splash screen, icons, and CTAs  

**Use Guidelines:**
- Navy → backgrounds  
- Gold → logo, CTAs, key actions  
- White/Gray → text, icons, cards  
- Keep contrast strong for readability and premium feel  

---

# 1. 🎬 App Entry Flow

## 1.1 Splash Screen
- Background: **Deep Navy**
- Logo: **Gold Accent**
- Minimal, premium animation (fade or shimmer)
- 1–2 seconds then transitions to welcome screen

## 1.2 Welcome Screen
- Logo and tagline: *“Haircuts On-Demand”*
- Buttons:
  - **Sign Up** (gold outline or filled)
  - **Log In**
- Authentication methods:
  - Email + Password
  - Google sign-in
  - Apple sign-in (iOS)
- Optional: “Continue as Guest” (browsing only)

---

# 2. 👤 User Registration & Onboarding

## 2.1 Account Setup
Required fields:
- First Name  
- Last Name  
- Phone Number  
- Default Address (optional but recommended)

## 2.2 Onboarding Screens (optional but recommended)
Short, high-impact slides:
1. **Book Barbers Instantly**  
2. **Barbers Anytime Anywhere**  
3. **At-Home or In-Shop**  
4. **Verified, Trusted Barbers**  

Color usage:
- Navy background  
- Gold icons  
- White text  

---

# 3. 🏠 Main Dashboard (Home Screen)

## 3.1 Top Section
### Address Selector
- “Deliver to: [User Address]”
- Change address button  
- Icon color: Gold

### Now / Schedule Toggle
- High contrast toggle  
- Active state = **Gold**  
- Inactive = **Gray**

## 3.2 Service Mode Switch
- **At-Home Haircut**  
- **In-Shop Haircut**  
- Clear segmented control with gold indicator

## 3.3 Categories (Horizontal Scroll)
- Fades  
- Beard Trim  
- Classic Cuts  
- Premium Cuts  
- Kids Cuts  
- Add-ons  

Category chips:
- Navy background  
- Gold border / active state  
- White text  

## 3.4 Barber Discovery Sections
Cards with:
- Profile photo  
- Name  
- ★ Rating  
- Price from “€XX+”  
- Distance or travel ETA  
- Color style:
  - Cards → Dark gray  
  - Text → White + gray  
  - Highlights → Gold  

Sections:
- **Barbers Near You**  
- **Top Home-Visit Barbers**  
- **Suggested For You** (AI)  
- **Hidden Gems**  
- **Quick Rebooking**  

---

# 4. 💈 Barber Profile Page

## 4.1 Header
- Barber name  
- Verified badge (gold check)  
- Rating  
- Travel ETA  
- Gold “Share” icon  

## 4.2 Gallery  
- High-quality photos  
- Modern layout  
- Slight gold border on selected photos  

## 4.3 Services List
Example service tile:
- Title: “Fade”
- Duration: “30 min”
- Price: “€XX”
- At-home / In-shop tags
- CTA button (gold): **Choose**

## 4.4 Availability
- Calendar with white text on navy  
- Selected slot highlighted in gold  

## 4.5 Reviews
- Photo reviews  
- Sorting options  
- Neutral gray dividers  

## 4.6 Sticky CTA
Bottom sticky bar:
- **Book Now** (solid gold button)  
- **Share Barber** (icon button)

---

# 5. 📅 Booking Flow

## 5.1 Step 1 — Select Service
- List of services  
- Gold highlight for selected item  

## 5.2 Step 2 — Choose Mode
- At-Home (address confirmation)  
- In-Shop (location shown)  
- Dark cards with gold outline  

## 5.3 Step 3 — Select Time
- Instant availability  
- Time slot list  
- Calendar  
- Primary accent: Gold  

## 5.4 Step 4 — Summary
Details displayed on a dark card:
- Barber  
- Service  
- Time  
- Price  
- Address  
- Referral field  

Button:
- **Confirm Booking** (gold)

## 5.5 Step 5 — Payment (optional MVP+)
- Apple Pay / Google Pay  
- In-app card payment  
- Pay on site  

---

# 6. ✂️ Real-Time Appointment Experience

## 6.1 For At-Home Cuts
- Live map view  
- ETA updates  
- "Your barber is arriving in 12 min"  
- Gold progress indicator  

## 6.2 In-Shop Cuts
- Check-in instructions  
- Barber station details  

## 6.3 Completion
Notification:
- “Your haircut is complete! Rate your experience.”

---

# 7. ⭐ Post-Cut Actions

## 7.1 Rate Barber
- Star rating  
- Optional text  
- Optional photo review  

## 7.2 After Feedback
Buttons:
- **Save to Favorites**  
- **Quick Rebook**  
- **Share Barber Profile**  
- **Invite Friends & Earn Credits**  

---

# 8. 📤 Sharing & Virality

## 8.1 Share Barber Profile
Share via:
- WhatsApp  
- Instagram  
- Messenger  
- SMS  
- Copy link  

Share card includes:
- Barber name  
- Photo  
- Rating  
- “Book this Barber” CTA  

## 8.2 “My Barber Link”
User gets:
`trimgo.com/r/[username]`
- Used for referrals  
- Gold accent for copy icon  

## 8.3 Referral Codes
- Unique alphanumeric code  
- Earn credits  
- Friend gets discount  

## 8.4 QR Codes for Barbers
- Printable  
- Gold QR frame  
- Links to full profile  

---

# 9. ⭐ Favorites

Users can save:
- Barbers  
- Shops  
- Services  

Favorites appear in:
- Dashboard  
- Quick Rebooking  

---

# 10. 👤 User Profile & Settings

## 10.1 Profile Page
Fields:
- Name  
- Email  
- Phone  
- Default address  
- Payment methods  

## 10.2 Settings
- Notifications  
- Security  
- Language  
- Referral dashboard  
- Logout  

## 10.3 Booking History
- Past bookings  
- Upcoming appointments  
- Rebook options  

---

# 11. 🧩 Barber Mode (Future)

Barbers manage:
- Portfolio  
- Availability  
- Pricing  
- Incoming bookings  
- Earnings dashboard  

---

# 12. 🚪 App Exit
User closes the app or logs out.

---

# 13. 🧩 MVP Priorities

## Must-Have
- Auth  
- Dashboard  
- Barber list & profiles  
- Booking flow  
- Reviews  
- Favorites  
- Sharing  

## High-Value
- Referral system  
- QR codes  
- Live ETA  

## Future
- In-app payments  
- Barber mode  
- AI recommendations  
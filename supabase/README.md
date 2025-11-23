# Supabase Database Setup

This directory contains SQL migration files for setting up the complete TrimGo database schema.

## Quick Start

1. **Open your Supabase Dashboard**
   - Go to https://app.supabase.com
   - Select your project

2. **Open the SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run Migrations in Order**
   - Run migrations sequentially from `001` to `018`
   - Copy and paste each migration file's contents
   - Click "Run" (or press Ctrl+Enter) to execute each SQL file
   - Wait for each migration to complete before running the next one

4. **Verify Tables**
   - Go to "Table Editor" in the left sidebar
   - You should see all tables in the `public` schema

## Migration Files (Run in Order)

### Core Tables
- **001_create_users_table.sql** - User profiles extending Supabase auth.users
- **002_create_categories_table.sql** - Service categories (Fades, Beard Trim, etc.)
- **003_create_addresses_table.sql** - User saved addresses for delivery
- **004_create_barbers_table.sql** - Barber profiles and information
- **005_create_shops_table.sql** - Barbershop locations
- **006_create_barber_shops_table.sql** - Many-to-many: Barbers ↔ Shops

### Services & Content
- **007_create_services_table.sql** - Services offered by barbers
- **008_create_barber_gallery_table.sql** - Portfolio photos for barbers
- **009_create_availability_slots_table.sql** - Barber availability schedule

### Bookings & Reviews
- **010_create_bookings_table.sql** - Appointment bookings
- **011_create_reviews_table.sql** - User reviews for barbers
- **012_create_review_photos_table.sql** - Photos attached to reviews

### User Features
- **013_create_favorites_table.sql** - User favorites (barbers, shops, services)
- **014_create_referrals_table.sql** - Referral tracking system
- **015_create_payments_table.sql** - Payment transactions
- **016_create_payment_methods_table.sql** - Saved payment methods
- **017_create_notifications_table.sql** - User notifications

### Final Setup
- **018_add_foreign_key_constraints.sql** - Additional foreign key constraints

## Complete Migration Script

You can run all migrations at once by copying all files in order, or use this approach:

1. Run migrations 001-017 in sequence
2. Run migration 018 last (adds FK constraint for users.default_address_id)

## What Each Migration Includes

Each migration file includes:
- ✅ Table creation with all required columns
- ✅ Primary keys and unique constraints
- ✅ Foreign key relationships
- ✅ Indexes for performance optimization
- ✅ Row Level Security (RLS) policies
- ✅ Automatic `updated_at` timestamp triggers (where applicable)
- ✅ Check constraints for data validation

## Important Notes

### Environment Variables
Make sure you have Supabase configured in your `.env` file:
```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Row Level Security (RLS)
All tables have RLS enabled with appropriate policies:
- Users can only access their own data
- Public read access for barbers, services, reviews (for discovery)
- Barbers can manage their own profiles and bookings
- Authenticated users have appropriate permissions

### Database Functions
The migrations create a helper function:
- `handle_updated_at()` - Automatically updates `updated_at` timestamps

## Troubleshooting

### Table Already Exists
- Migrations use `CREATE TABLE IF NOT EXISTS`, so they're safe to run multiple times
- If you need to drop and recreate, first run: `DROP TABLE IF EXISTS public.table_name CASCADE;`

### Foreign Key Errors
- Make sure you're running migrations in the correct order (001 → 018)
- Migration 018 adds the FK constraint for `users.default_address_id` after addresses table exists

### Permission Errors
- Ensure you're running migrations as a database administrator
- Check that your Supabase project has the necessary permissions

### Index Creation Errors
- Some indexes use GIST (Geographic Information System) for location-based queries
- If you get errors about GIST, ensure the `postgis` extension is enabled (Supabase includes this by default)

## Verification Checklist

After running all migrations, verify:
- [ ] All 17 tables exist in the `public` schema
- [ ] RLS is enabled on all tables
- [ ] Indexes are created (check in Table Editor → Indexes)
- [ ] Foreign key constraints are in place
- [ ] Triggers are created for `updated_at` columns

## Next Steps

After running migrations:
1. Test sign-up functionality (should work now!)
2. **Seed initial data** - Run the seed file in `seed/001_seed_initial_data.sql` to populate categories, sample barbers, shops, and services
3. **Set up Storage buckets** - Run `storage/001_setup_storage_buckets.sql` to create buckets for avatars, gallery photos, review photos, and QR codes
4. Set up any additional database functions or triggers as needed

### Storage Setup

See the `storage/` directory for storage bucket setup:
- User avatars bucket
- Barber avatars and gallery buckets
- Review photos bucket
- QR codes bucket

All buckets include RLS policies for secure file access.

### Seed Data

See the `seed/` directory for initial data:
- Categories (Fades, Beard Trim, Classic Cuts, etc.)
- Sample barbers with ratings and reviews
- Sample shops with opening hours
- Services for each barber
- Availability schedules

Run seed data **after** all migrations are complete.

## Support

If you encounter issues:
1. Check the Supabase logs in the Dashboard
2. Verify all migrations ran successfully
3. Check that foreign key relationships are correct
4. Ensure RLS policies allow the operations you're trying to perform


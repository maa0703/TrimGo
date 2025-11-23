# Seed Data for TrimGo

This directory contains seed data SQL files to populate your database with initial data for testing and development.

## Files

- **001_seed_initial_data.sql** - Seeds categories, sample barbers, shops, services, and availability slots

## When to Run

⚠️ **Important**: Only run seed data AFTER all migrations (001-018) have been successfully executed.

## How to Run

1. **Open Supabase Dashboard**
   - Go to https://app.supabase.com
   - Select your project

2. **Open SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run Seed Data**
   - Copy and paste the contents of `001_seed_initial_data.sql`
   - Click "Run" (or press Ctrl+Enter)

4. **Verify Data**
   - Go to "Table Editor" and check that data was inserted
   - Or run the verification queries at the bottom of the seed file

## What Gets Seeded

### Categories (6)
- Fades
- Beard Trim
- Classic Cuts
- Premium Cuts
- Kids Cuts
- Add-ons

### Sample Barbers (4)
- **Marcus Johnson** - Verified, 4.8★, 127 reviews
- **Ahmed Benali** - Verified, 4.9★, 89 reviews
- **David Martinez** - Verified, 4.7★, 156 reviews
- **James Wilson** - Not verified, 4.6★, 45 reviews

### Sample Shops (3)
- TrimGo Central (Paris)
- Elite Barbershop (Paris)
- Classic Cuts Studio (Paris)

### Services
- Multiple services per barber across different categories
- Prices set for both at-home and in-shop services
- Realistic durations and descriptions

### Availability
- Monday-Friday availability for most barbers
- Some weekend availability
- Mix of at-home and in-shop availability

## Customization

You can modify the seed data to:
- Change barber names, emails, and locations
- Adjust prices and service descriptions
- Add more barbers or shops
- Modify availability schedules
- Add more services

## Notes

- All email addresses use `@trimgo.com` domain (for testing)
- Phone numbers are placeholder French numbers
- Locations use Paris coordinates (you can change these)
- Prices are in EUR (you can adjust currency as needed)
- The seed file uses `ON CONFLICT DO NOTHING` so it's safe to run multiple times

## Resetting Seed Data

If you need to clear and reseed:

```sql
-- WARNING: This will delete all data in these tables
DELETE FROM public.availability_slots;
DELETE FROM public.services;
DELETE FROM public.barber_shops;
DELETE FROM public.shops;
DELETE FROM public.barbers;
DELETE FROM public.categories;
```

Then run the seed file again.

## Next Steps

After seeding:
1. Test browsing barbers in your app
2. Test booking functionality
3. Add real barber data as needed
4. Update locations to match your target area


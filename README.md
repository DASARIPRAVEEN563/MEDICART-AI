# MediCare Dashboard

A full-featured medical assistance dashboard for managing blood donations, medicine orders, location tracking, and AI-powered health assistance.

## Features

### 1. User Authentication
- Email/password login and registration
- Social login (Google, Facebook) via modal
- Password reset with security question verification
- Role-based admin access control

### 2. Dashboard Tabs
- **Home** — Overview stats, quick actions, and hero banner
- **Donor Data** — View registered blood donors, search by location/address
- **Locations** — Manage your location and family/friends locations with Google Maps
- **Medical Stores & Hospitals** — Find real nearby pharmacies and hospitals on Google Maps
- **Order Medicine** — 3-step medicine ordering with map-based store selection
- **Blood Request** — Request blood from matching donors in your area
- **AI Chat Bot** — Get instant health advice and medical responses
- **My Profile** — Full-screen profile with donor info, photo upload, and admin panel

### 3. Admin Access
**Admin Email:** `adminofmedicartai@gmailcom`

The admin has exclusive privileges:
- **Donor Data** — Edit and delete any donor record (regular users cannot)
- **My Profile → Admin Panel**
  - View all registered users with login emails and passwords
  - Remove individual user access (deletes account + donor record)
  - Download all donor data as CSV
  - Download all user data as JSON
  - Clear all donor data (bulk delete)

### 4. Location System
- **Exact GPS Location** — Uses browser geolocation + OpenStreetMap Nominatim reverse geocoding
- Displays real address components: **Area, District, City, State**
- **My Location** card with editable fields
- **Family & Friends Locations** — Save multiple locations with relation tags
- All locations integrate with **Google Maps embed** for visual confirmation

### 5. Medical Stores & Hospitals
- **Category Toggle** — Switch between Medical Stores, Hospitals, or All
- **Real Google Maps** — Embedded map shows actual stores/hospitals as pins near your selected location
- **"Use My Live Location"** — Auto-fetches GPS and updates the map instantly
- Click any pin on the map for store name, address, phone, and directions

### 6. Medicine Ordering
**3-Step Process:**
1. **Choose Delivery Location** — Select saved location or type area/city on Google Maps
2. **Select Store** — Google Maps shows real medical stores nearby. Click a pin, then type the store name and phone
3. **Medicine Details** — Enter medicine name, quantity, order recipient, your contact phone, and notes

Orders are saved locally and displayed in the order history.

### 7. Blood Donation
- **Monthly Donation Check** — Modal prompts donors every 30 days to log their last donation date
- **Donor Search** — Search donors by location/address only (no name/phone search)
- **Blood Request** — Request blood by group, city, and urgency. Matching donors are shown instantly

### 8. Dark Mode
Toggle between light and dark themes. Preference is saved locally.

## File Structure

```
├── index.html          # Login / Registration page
├── dashboard.html      # Main dashboard with all tabs
├── dashboard.js        # Core dashboard logic, admin controls, donor data
├── dashboard-locations.js  # Location, stores, orders, blood requests
├── dashboard.css       # All dashboard styles including dark mode
├── script.js           # Login page scripts, auth logic
├── style.css           # Login page styles
```

## How to Run

1. Open `index.html` in any modern web browser
2. Sign up with your email or use social login
3. You will be redirected to `dashboard.html`

## Admin Setup

To access admin features, register or sign in with:
- **Email:** `adminofmedicartai@gmailcom`
- **Password:** Any password you set during registration

Once logged in as admin:
- Go to **My Profile** tab
- Scroll down to **Admin Panel**
- Manage users, download data, and edit/delete donor records

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Maps:** Google Maps Embed API (free tier via iframe)
- **Geocoding:** OpenStreetMap Nominatim (free, no API key)
- **Storage:** LocalStorage (all data persists in browser)
- **Icons:** Font Awesome

## Notes

- This is a client-side application. All data is stored in the browser's LocalStorage.
- Google Maps embed requires an internet connection.
- GPS location works best on mobile devices or desktops with location services enabled.

# Church Ministry App — Setup Guide

## Prerequisites

- Node.js 18+
- npm or yarn
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [EAS CLI](https://docs.expo.dev/eas/) (for building/submitting)
- Expo Go app on your phone (for quick testing)

---

## Quick Start (Run on Your Phone in Minutes)

```bash
cd church-ministry-app
npm install
npx expo start
```

Scan the QR code with **Expo Go** (iOS) or the **Camera app** (Android). The app runs instantly — no build needed.

---

## App Structure

```
src/
  context/       # AuthContext — login state
  data/          # mockData.ts — replace with your real API
  navigation/    # Tab + stack navigators
  screens/
    auth/        # Login, Register, ForgotPassword
    home/        # Dashboard
    ministries/  # Ministry list + detail
    events/      # Church calendar
    prayer/      # Prayer wall
    profile/     # User profile + settings
  components/    # MinistryCard, EventCard, AnnouncementCard, PrayerCard
  theme/         # Colors, Fonts, Spacing, Shadows
  types/         # TypeScript interfaces
```

---

## Customization Checklist

### 1. Church Name & Branding
- `app.json` — Change `name`, `slug`, `bundleIdentifier`, `package`
- `src/theme/index.ts` — Update `Colors.primary`, `Colors.secondary`
- `src/screens/auth/LoginScreen.tsx` — Update church name text

### 2. Ministries
Edit `src/data/mockData.ts` → `MINISTRIES` array. Each ministry has:
- `id`, `name`, `description`, `icon`, `color`, `leader`, `meetingDay`, `meetingTime`, `memberCount`, `category`

### 3. Connect a Real Backend
Replace mock data in `src/data/mockData.ts` with API calls.
Replace the stub in `src/context/AuthContext.tsx` with real auth (Firebase, Supabase, your own API).

Recommended backend options:
- **Firebase** (free tier, fast setup) — Auth + Firestore
- **Supabase** (open-source Firebase alternative)
- **Custom REST API** — Express/FastAPI + PostgreSQL

### 4. Push Notifications
Already configured via `expo-notifications`. Add your FCM/APNs keys in EAS secrets.

---

## Build for App Stores

### One-Time Setup
```bash
npm install -g eas-cli
eas login
eas build:configure
```

### Preview Build (APK for Android testers)
```bash
eas build --platform android --profile preview
```

### Production Build
```bash
eas build --platform all --profile production
```

### Submit to Stores
```bash
eas submit --platform android   # Google Play
eas submit --platform ios       # Apple App Store
```

---

## Screens Overview

| Screen | Description |
|--------|-------------|
| Login | Email/password login or guest access |
| Register | New member account creation |
| Home | Dashboard: scripture, quick actions, latest sermon, events, announcements |
| Ministries | Searchable/filterable list of all 11 ministries |
| Ministry Detail | Description, leader, meeting times, events, join/leave |
| Events | Calendar view filtered by type (service, meeting, outreach, social, training) |
| Prayer Wall | Community prayer requests with pray button + submit form |
| Profile | Contact info, my ministries, notifications, sign out |

---

## Included Ministries

1. Pastor's Office
2. Elders Board
3. Choir & Worship
4. Kids Ministry
5. TV / IT Team
6. Prayer Ministry
7. Youth Ministry
8. Ushers & Hospitality
9. Outreach & Missions
10. Women's Ministry
11. Men's Ministry

Add more in `src/data/mockData.ts`.

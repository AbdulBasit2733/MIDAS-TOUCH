# A.F.E Mobile — Step-by-Step EAS Build & Play Store Guide

This guide covers building and submitting **`A.F.E-App/`** (`com.dev.abdulbasit.afe.v2`, Expo SDK `58.1.4`) using **EAS Build**.

---

## Project Configuration Summary

| Setting | Value | Source |
| --- | --- | --- |
| App Folder | `A.F.E-App/` | Workspace |
| Expo Owner | `dev.abdulbasit` | `A.F.E-App/app.json` |
| EAS Project ID | `74786783-c8c9-44ba-adde-40fb04ea38e7` | `A.F.E-App/app.json` |
| Android Package | `com.dev.abdulbasit.afe.v2` | `A.F.E-App/app.json` |
| App Version | `1.0.3` (`autoIncrement: true`, `appVersionSource: "remote"`) | `app.json` & `eas.json` |
| Production Backend URL | `https://afe-admin.vercel.app` | `A.F.E-App/eas.json` |
| 16KB Page Support | `ndkVersion: "28.0.13004108"`, `enable16kPages: true` | `A.F.E-App/app.json` |

### Build Profiles in `A.F.E-App/eas.json`

| Profile | Output | Distribution | Backend URL | Use Case |
| --- | --- | --- | --- | --- |
| `development` | `.apk` (dev client) | Internal | `http://192.168.0.201:3000` | Daily dev with native modules |
| `testing` | `.apk` (standalone) | Internal | `http://192.168.0.201:3000` | Shareable QA APK for phones |
| `production` | `.aab` (App Bundle) | Store | `https://afe-admin.vercel.app` | Google Play Console release |

> **Tip:** Before running a `testing` build for a real phone outside your Wi-Fi, update `testing.env.EXPO_PUBLIC_BACKEND_URL` in `A.F.E-App/eas.json` to `https://afe-admin.vercel.app`.

---

## Step 1 — Confirm Backend (`afe-admin`) Is Live on Vercel

Before building a production `.aab`, verify the backend endpoints return `HTTP 200` (not `404`):

```powershell
foreach ($path in "", "/privacy", "/terms", "/user/delete-account", "/api/v1/sessions/user/all-sessions") {
  try {
    $r = Invoke-WebRequest -Uri "https://afe-admin.vercel.app$path" -UseBasicParsing -TimeoutSec 10
    Write-Host "$path -> HTTP $($r.StatusCode)"
  } catch {
    Write-Host "$path -> ERROR: $($_.Exception.Message)"
  }
}
```

Required Vercel environment variables (Production, no trailing slashes):
```env
MONGODB_URL=<your-atlas-uri>/afe-db
APP_BASE_URL=https://afe-admin.vercel.app
ALLOWED_ORIGINS=https://afe-admin.vercel.app
AUTH_TRUST_HOST=true
```
Plus `AUTH_SECRET`, `ADMIN_JWT_SECRET`, `USER_JWT_SECRET`, `PII_ENCRYPTION_KEY`, SendGrid, and Cloudinary variables.

---

## Step 2 — Run Local Pre-Build Checks

```powershell
cd "d:\Abdul Basit\Freelance\midas-touch-afe\A.F.E-App"
npx tsc --noEmit
npm run lint
npx expo-doctor
```

Confirm:
- `tsc --noEmit`: `0` errors
- `npm run lint`: `0` errors, `0` warnings
- `expo-doctor`: `20/20` checks passed

Commit and push any pending changes first so your build matches Git history.

---

## Step 3 — Install & Log In to EAS CLI (One-Time)

```powershell
npm install -g eas-cli
eas --version
eas login
eas whoami
```

Make sure `eas whoami` prints the account with access to **`dev.abdulbasit`**.

*(If this were a new project, you'd run `eas init` — this repo is already linked via `projectId` in `app.json`, so skip `eas init`.)*

---

## Step 4 — Build a Shareable Test APK First (Recommended)

Test the real compiled app on an Android phone before uploading to Google Play:

```powershell
cd "d:\Abdul Basit\Freelance\midas-touch-afe\A.F.E-App"
eas build --platform android --profile testing
```

When prompted about Android Keystore:
- Let EAS generate and manage a keystore automatically (**Yes**).

When the build finishes:
1. Open the build URL printed in the terminal (or Scan the QR code on Android).
2. Download and install the `.apk` on your phone.
3. Verify:
   - Sign in / Sign up / Forgot password
   - `Sessions` 2-col grid, quick filter chips, search, filter sheet
   - `Tutorials` grid and YouTube/direct video playback
   - `Bookings` status filters and reschedule flow
   - `Profile` (`Personal Details`, `Financial Profile`, `Legal & Support`, `Account`, `Delete Account`)
   - **Light Mode** and **Dark Mode** appearance

---

## Step 5 — Build the Production `.aab` for Google Play

```powershell
cd "d:\Abdul Basit\Freelance\midas-touch-afe\A.F.E-App"
eas build --platform android --profile production
```

What EAS does automatically:
- Increments the remote Android `versionCode` (`autoIncrement: true`)
- Signs the `.aab` using your managed EAS Android Keystore
- Injects `EXPO_PUBLIC_BACKEND_URL=https://afe-admin.vercel.app`
- Builds an App Bundle (`.aab`) with 16KB page-size native libraries (`ndkVersion 28.0.13004108`)

### Optional — Local Build (No Cloud Queue)
Requires local Android SDK, Java JDK 17+, and Docker/Linux/macOS tooling (on Windows, cloud builds are strongly recommended):
```powershell
eas build --platform android --profile production --local
```

### Optional — Production iOS Build
Requires an active Apple Developer Program account:
```powershell
eas build --platform ios --profile production
```

---

## Step 6 — Upload / Submit to Google Play Console

### Option A: Manual Upload (Simplest)
1. Download the `.aab` from the Expo build link.
2. Open [Google Play Console](https://play.google.com/console) → select **A.F.E** (`com.dev.abdulbasit.afe.v2`).
3. Go to **Testing → Internal testing** (or **Closed testing** / **Production**) → **Create new release**.
4. Upload the `.aab`, add release notes, review warnings, and roll out.

### Option B: Automated Submit with EAS CLI
`A.F.E-App/eas.json` is configured with `track: "beta"` and `releaseStatus: "completed"`:

```powershell
eas submit --platform android --profile production
```

*(First run requires uploading a Google Play Service Account JSON key via `eas credentials` or providing its path when prompted.)*

---

## Step 7 — Google Play Release Checklist

- [ ] `https://afe-admin.vercel.app/privacy` loads (`200 OK`) and matches Play Console Privacy Policy URL
- [ ] `https://afe-admin.vercel.app/terms` loads (`200 OK`)
- [ ] `https://afe-admin.vercel.app/user/delete-account` loads (`200 OK`) and matches Play Console Data Safety deletion URL
- [ ] In-app **Profile → Account → Delete Account** permanently deletes the user account
- [ ] `READ_CONTACTS` / `READ_MEDIA_IMAGES` remain blocked in `app.json`
- [ ] App tested in both **Light** and **Dark** mode on a physical Android device

---

## Useful Troubleshooting Commands

| Issue | Command / Fix |
| --- | --- |
| Inspect build logs or retry | Open the URL printed by `eas build`, or run `eas build:list --limit 5` |
| Clear remote build cache | `eas build --platform android --profile production --clear-cache` |
| Check Android credentials | `eas credentials --platform android` |
| Bump visible `version` (e.g. `1.0.4`) | Edit `expo.version` in `A.F.E-App/app.json` (`versionCode` auto-increments on EAS) |
| App cannot reach backend | Verify `EXPO_PUBLIC_BACKEND_URL` in `eas.json` has **no trailing slash** and uses `https://` |

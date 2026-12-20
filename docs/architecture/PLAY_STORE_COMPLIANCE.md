# Google Play Console Compliance Checklist — `A.F.E-App`

Every pull request touching `A.F.E-App` or user data APIs MUST pass this checklist before release.

## 1. Restricted & Excessive Permissions

- [ ] **NO `READ_CONTACTS` / `WRITE_CONTACTS` / `expo-contacts`.** Contacts are not a core feature of a financial education app.
- [ ] **NO `READ_MEDIA_IMAGES` / `READ_MEDIA_VIDEO` / `READ_MEDIA_AUDIO` / `READ_MEDIA_VISUAL_USER_SELECTED`.** Keep blocked in `app.json` `android.blockedPermissions`.
- [ ] Use the **Android System Photo Picker** via `expo-image-picker` with `mediaTypes: ["images"]` without calling `requestMediaLibraryPermissionsAsync()`.
- [ ] Keep `CAMERA` only if strictly tied to user-initiated profile photo capture with clear disclosure; otherwise rely on Photo Picker only.

## 2. Account Deletion Policy (Mandatory)

- [ ] **In-app deletion path:** Profile screen exposes a clear, reachable **Delete Account** button with confirmation dialog calling `DELETE /api/v1/users/delete-my-account`, clearing `SecureStore`, and signing the user out.
- [ ] **Web deletion URL:** Public URL (`https://<admin-domain>/user/delete-account`) allows users to request deletion without installing the app. Confirmation MUST execute on `POST` (not `GET`).
- [ ] Cascade deletion removes user profile, `RegisteredSession` records, and `Token` records inside a MongoDB transaction.

## 3. Privacy Policy, Terms & Disclosures

- [ ] Hosted, publicly accessible `/privacy` and `/terms` pages on `afe-admin` (exact URLs entered in Play Console).
- [ ] In-app links to **Privacy Policy** and **Terms & Conditions** in Profile and Terms/Onboarding screens.
- [ ] Accurate brand name (**A.F.E — Academy of Financial Engineering**); zero corrupted/placeholder text.
- [ ] Prominent disclosure before collecting any sensitive personal/financial data.

## 4. Personal & Sensitive Data (Aadhar / PAN / Financial Info)

- [ ] Aadhar and PAN fields are **optional** in `A.F.E-App` unless explicitly required for regulated verification.
- [ ] Stored **encrypted at rest** using AES-256-GCM (`PII_ENCRYPTION_KEY`) on the server.
- [ ] Displayed **masked** in UI by default (e.g., `XXXX-XXXX-1234`, `XXXXXX123F`).
- [ ] Play Console **Data Safety** form accurately declares: name, email, phone, DOB, gender, optional financial info, optional government IDs (encrypted in transit & at rest, deletable on request), and NO contacts/address book.

## 5. Android Technical Requirements

- [ ] **No deprecated packages:** `expo-av` removed (use `expo-video`).
- [ ] **16 KB page-size support:** `enable16kPages: true` with compatible **NDK r28+** (required for Android 15+/Google Play submissions).
- [ ] **Edge-to-edge:** `edgeToEdgeEnabled: true` with proper `SafeAreaView` / `useSafeAreaInsets()` handling across screens.
- [ ] **React Compiler & Rules of Hooks:** Zero conditional hook calls; `npm run lint` and `npx tsc --noEmit` pass cleanly.
- [ ] **Secret hygiene:** `.env` and `credentials.json` are gitignored and NOT tracked in git.

## 6. Pre-Submission Gate

- [ ] Run `npx expo-doctor`, `npx tsc --noEmit`, `npm run lint`.
- [ ] Verify Play Console **App Bundle Explorer** permissions list matches this document before rolling out.

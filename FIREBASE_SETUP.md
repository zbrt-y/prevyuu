# Firebase Setup Guide

## Step 1 — Create Firebase Project
1. Go to https://console.firebase.google.com
2. Click **Add project** → name it `elitefans` → Continue
3. Disable Google Analytics (optional) → **Create project**

## Step 2 — Enable Authentication
1. Left sidebar → **Build → Authentication → Get started**
2. **Sign-in method** tab → Enable:
   - ✅ **Email/Password**
   - ✅ **Google** (set support email)
3. Click Save

## Step 3 — Create Firestore Database
1. Left sidebar → **Build → Firestore Database → Create database**
2. Choose **Start in production mode** → Next
3. Select a region close to your users (e.g. `asia-south1` for India) → **Enable**
4. Go to **Rules** tab → paste contents of `firestore.rules` → **Publish**

## Step 4 — Enable Storage
1. Left sidebar → **Build → Storage → Get started**
2. Start in production mode → choose same region → **Done**
3. Go to **Rules** tab → paste contents of `storage.rules` → **Publish**

## Step 5 — Get Config Keys
1. Left sidebar → ⚙️ **Project Settings**
2. Scroll to **Your apps** → click **</>** (Web)
3. Register app name: `elitefans-web` → **Register app**
4. Copy the `firebaseConfig` object values

## Step 6 — Paste into .env
Open `.env` in the project root and replace placeholder values:

```
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=elitefans-xxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=elitefans-xxx
VITE_FIREBASE_STORAGE_BUCKET=elitefans-xxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

## Step 7 — Add Authorized Domain (for Google Sign-In)
1. **Authentication → Settings → Authorized domains**
2. Add `localhost` (already there) and your production domain when deployed

## Step 8 — Run
```bash
npm run dev
```

---

## Firestore Collections (auto-created on first use)

| Collection | Purpose |
|---|---|
| `users/{uid}` | User profiles |
| `posts/{postId}` | Feed posts |
| `posts/{postId}/likes/{uid}` | Post likes |
| `posts/{postId}/comments/{id}` | Comments |
| `subscriptions/{sub_id}` | Fan subscriptions |
| `notifications/{uid}/items/{id}` | Per-user notifications |
| `chats/{chatId}` | Chat rooms |
| `chats/{chatId}/messages/{id}` | Messages |
| `withdrawals/{id}` | Withdrawal requests |

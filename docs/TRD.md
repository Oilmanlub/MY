# Technical Requirements Document (TRD)
**Project Title:** MyPhoneSaaS
**Architecture:** Node.js Backend, Next.js Frontend, Android Kotlin (Companion), SQLite Database.

## 1. System Architecture
The system operates on an event-driven Publish-Subscribe (Pub/Sub) model mixed with standard RESTful protocols.

### 1.1 Components Overview
- **Next.js Frontend (Dashboard):** A React-based Single Page Application handling the UI and state management. Connects persistently via WebSockets.
- **Node.js Backend (Relay Server):** An Express server providing REST endpoints for device registration and Socket.io instances for real-time messaging.
- **SQLite / Prisma ORM:** Local, file-based relational database acting as the single source of truth for Users, Devices, and Call Logs.
- **Firebase Cloud Messaging (FCM):** The push-notification pipeline provided by Google, essential for forcefully waking up sleeping Android devices to deliver immediate dial payloads.

## 2. Infrastructure & Hosting
- **Current State:** Designed for Local execution (`dev.db`).
- **Production Path:**
  - **Database:** Migrate SQLite to PostgreSQL (AWS RDS or Supabase).
  - **Backend:** Deployed via Docker container to AWS Fargate, DigitalOcean App Platform, or Render.
  - **Frontend:** Deployed as a statically generated serverless application on Vercel.

## 3. Data Models (Prisma Schema)

```prisma
model User {
  id        String    @id @default(uuid())
  username  String    @unique
  devices   Device[]
  callLogs  CallLog[]
}

model Device {
  id        String   @id
  token     String   @unique // The FCM Push Token
  name      String
  userId    String
  user      User     @relation
}

model CallLog {
  id          String   @id
  phoneNumber String
  status      String   // e.g. "Completed", "Missed", "Dialing"
  userId      String
}
```

## 4. API & Protocol Definitions

### 4.1 REST API
- `POST /api/register-device`: Accepts `{ deviceToken, deviceName, userId }`. Inserts/upserts the device mapping in SQLite.

### 4.2 WebSockets (Socket.io)
- **Client to Server:** `authenticate(userId)` - Binds a Socket ID to a specific User ID.
- **Client to Server:** `trigger-dial({ userId, phoneNumber })` - Initiates the dial sequence.
- **Server to Client:** `dial-status({ status, device })` - Acknowledges processing and forwarding to FCM.

### 4.3 Firebase Payload (Data-Only Message)
To aggressively wake up the Android OS, we intentionally omit the `notification` object and strictly use `data`.
```json
{
  "message": {
    "token": "device_fcm_token",
    "data": {
      "type": "DIAL_NUMBER",
      "phoneNumber": "+1234567890",
      "timestamp": "1679051234"
    }
  }
}
```

## 5. Security & Compliance
- **Authentication (TBD):** Passwords and Sessions omitted in MVP. Future state requires JWT OAuth bridging (e.g. Clerk Auth).
- **Network Defense:** Backend endpoints shielded by `helmet` (content security policies, X-XSS protection) and `express-rate-limit` (100 requests / 15 minutes per IP to prevent bulk SMS/Dialing script abuse).
- **Permissions (Android):** The companion app explicitly requires `android.permission.CALL_PHONE` and must be granted at runtime by the user to execute direct dial intents (`ACTION_CALL`).

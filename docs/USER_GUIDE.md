# MyPhoneSaaS - Guide

Welcome to the MyPhoneSaaS ecosystem. This guide provides quick answers on how to use and manage the platform on your local machine.

## Startup Instructions

Since this workspace has been upgraded into a local production-ready environment, two simple batch files have been provided to eliminate the need to type console commands.

1. **`start_backend.bat`**: Double-click this file inside your `myphonesaas` folder. A terminal window will open and begin running the Node.js SQLite server on Port `5000`. Keep this window open in the background!
2. **`start_dashboard.bat`**: Double-click this file to launch the Next.js visual interface.

With those two scripts running, open your favorite web browser and go to:
**`http://localhost:3000`**

## Connecting Your Android Phone

Currently, the system is designed to simulate dialing. To enable real-world physical dialing, an Android developer must compile the companion application using the instructions provided in:
`android/INTEGRATION.md`

Once compiled on your phone:
1. Launch the Android companion app.
2. The app will fetch an FCM Device Token and securely register it with your local backend database (`dev.db`).
3. You will immediately see the Dashboard indicate **"Connected to [Your Device Name]"** (e.g., Connected to Pixel 7 Pro).

## Database Management (Prisma Studio)

Because MyPhoneSaaS uses a true relational database (SQLite via Prisma) instead of temporary memory, every single call you attempt is logged forever! 

If you want to view, delete, or edit your call logs and registered devices directly in the database:
1. Open a terminal.
2. Navigate to the backend folder: `cd C:\Users\ABC\Downloads\BRAINSTORM\myphonesaas\backend`
3. Run the database visualizer: `npx prisma studio`
4. A new browser window will automatically open showing your tables into Excel-style spreadsheets!

## Troubleshooting

- **"Offline" Status**: If the Dashboard says Offline, check the terminal window running your backend. If it has been running for a very long time, it may have crashed or timed out. Simply close the terminal window and double-click `start_backend.bat` again.
- **Firebase Errors in Backend**: You may see a warning indicating `FIREBASE_SERVICE_ACCOUNT not found in .env`. This is expected during development. Provide a valid Firebase Service Account JSON string in your backend's `.env` file to enable true cloud dispatching to real phones.

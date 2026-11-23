// Template for firebase-config.js (that file is not in the repository).
// For local testing against Firebase: copy this file to firebase-config.js and fill in the values
// from Firebase console > Project settings > Your apps > Web app.
// Without firebase-config.js the game runs in local mode on a single device.
// The live site gets the file from the deploy workflow (secret FIREBASE_CONFIG).
window.FIREBASE_CONFIG = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};

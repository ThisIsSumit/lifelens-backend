const admin = require('firebase-admin');
const env = require('./env');
const logger = require('./logger');

let firebaseApp = null;

const initFirebase = () => {
  if (firebaseApp) return firebaseApp;
  if (!env.firebase.projectId || !env.firebase.clientEmail || !env.firebase.privateKey) {
    logger.warn('Firebase credentials are missing. Push notifications will be stored in-app only.');
    return null;
  }

  firebaseApp = admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.firebase.projectId,
      clientEmail: env.firebase.clientEmail,
      privateKey: env.firebase.privateKey,
    }),
  });
  return firebaseApp;
};

const getFirebaseMessaging = () => {
  const app = initFirebase();
  return app ? admin.messaging(app) : null;
};

module.exports = { initFirebase, getFirebaseMessaging };

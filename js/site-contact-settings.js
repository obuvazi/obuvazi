import {
  get,
  getApp,
  getApps,
  getDatabase,
  initializeApp,
  ref
} from "../assets/js/firebase-client.js";
import { parseSiteContact } from "./site-contact.js";

const firebaseConfig = {
  apiKey: "AIzaSyBQYGl9XsR_BTfqGSZ8nWyBSNpz0662UcI",
  authDomain: "obuvazi-8d5ea.firebaseapp.com",
  projectId: "obuvazi-8d5ea",
  databaseURL: "https://obuvazi-8d5ea-default-rtdb.firebaseio.com/",
  storageBucket: "obuvazi-8d5ea.firebasestorage.app",
  messagingSenderId: "467054256989",
  appId: "1:467054256989:web:9e4f898cde6bb40aa97eb4",
  measurementId: "G-MET5DBSCRG"
};

let siteContactPromise = null;

export function getSiteContactDatabase() {
  if (!getApps().length) initializeApp(firebaseConfig);
  return getDatabase(getApp());
}

export function loadSiteContactSettings(
  database = getSiteContactDatabase(),
  { refresh = false } = {}
) {
  if (siteContactPromise && !refresh) return siteContactPromise;

  const request = get(ref(database, "settings/siteContact")).then(snapshot =>
    parseSiteContact(snapshot.exists() ? snapshot.val() : null)
  );
  if (!refresh) siteContactPromise = request;
  return request;
}


import { db, auth } from "./firebase-config.js";

import {
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  ref,
  update,
  onDisconnect,
  serverTimestamp,
  increment
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

// ===================================
// DETEKSI PERANGKAT
// ===================================

function getDevice() {
  const ua = navigator.userAgent;

  if (/ipad|tablet/i.test(ua)) {
    return "Tablet";
  }

  if (/mobile|android|iphone/i.test(ua)) {
    return "Mobile";
  }

  return "Desktop";
}

// ===================================
// DETEKSI BROWSER
// ===================================

function getBrowser() {
  const ua = navigator.userAgent;

  if (ua.includes("Edg/")) return "Edge";
  if (ua.includes("OPR/")) return "Opera";
  if (ua.includes("Firefox/")) return "Firefox";
  if (ua.includes("Chrome/")) return "Chrome";
  if (ua.includes("Safari/")) return "Safari";

  return "Other";
}

// ===================================
// SISTEM TRACKING PENGUNJUNG
// ===================================

async function startTracking() {
  try {
    console.log("Menghubungkan ke Firebase...");

    // Tunggu Firebase memulihkan sesi login
    await auth.authStateReady();

    // Gunakan akun anonim yang sudah ada
    // atau buat akun baru jika belum ada
    const user = auth.currentUser ??
      (await signInAnonymously(auth)).user;

    const uid = user.uid;

    // Referensi database pengunjung
    const visitorRef = ref(db, `visitors/${uid}`);
    const onlineRef = ref(db, `visitors/${uid}/online`);

    // Waktu pertama kali akun dibuat
    const firstSeen =
      Date.parse(user.metadata.creationTime) || Date.now();

    // Atur otomatis offline ketika koneksi terputus
    await onDisconnect(onlineRef).set(false);

    // Catat aktivitas pengunjung
    await update(visitorRef, {
      firstSeen: firstSeen,
      lastSeen: serverTimestamp(),
      online: true,
      currentPage: location.pathname,
      pageTitle: document.title,
      device: getDevice(),
      browser: getBrowser(),
      pageViews: increment(1)
    });

    console.log("Pengunjung berhasil tercatat!");
    console.log("UID:", uid);
    console.log("Perangkat:", getDevice());
    console.log("Browser:", getBrowser());

    // Perbarui aktivitas setiap 30 detik
    setInterval(async () => {
      try {
        await update(visitorRef, {
          lastSeen: serverTimestamp(),
          online: true,
          currentPage: location.pathname,
          pageTitle: document.title
        });

      } catch (error) {
        console.error(
          "Gagal memperbarui aktivitas:",
          error
        );
      }
    }, 30000);

  } catch (error) {
    console.error(
      "Gagal mencatat pengunjung:",
      error
    );
  }
}

// Jalankan tracking
startTracking();

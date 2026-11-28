// ===== EDIT DI SINI =====
// Nomor WhatsApp: awali 62, tanpa 0 di depan dan tanpa tanda plus.
const NOMOR_WA = "6288985719180";
// ===== Bagian di bawah ini tidak perlu diubah =====

const wa = (teks) => `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(teks)}`;
const gerakKurang = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Tautan WhatsApp
document.querySelectorAll("[data-wa]").forEach((a) => (a.href = wa(a.dataset.wa)));

// Formulir: membuka WhatsApp dengan pesan yang sudah terisi
document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const paket = document.getElementById("paket").value;
  const nama = document.getElementById("nama").value.trim();
  const pesan = document.getElementById("pesan").value.trim();
  window.open(wa(`Halo, saya ${nama}. Saya mau pesan ${paket}. ${pesan}`), "_blank");
});

// Menu pil: tandai bagian yang sedang dilihat
const links = [...document.querySelectorAll(".pill a")];
const seksi = new IntersectionObserver(
  (entri) =>
    entri.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.hash === "#" + e.target.id));
    }),
  { rootMargin: "-45% 0px -50% 0px" }
);
links.forEach((a) => seksi.observe(document.querySelector(a.hash)));

// Foto menyala ungu mengikuti kursor
const foto = document.querySelector(".about-photo");
foto.addEventListener("pointermove", (e) => {
  const box = foto.getBoundingClientRect();
  foto.style.setProperty("--mx", ((e.clientX - box.left) / box.width) * 100 + "%");
  foto.style.setProperty("--my", ((e.clientY - box.top) / box.height) * 100 + "%");
});

// Kartu paket miring mengikuti kursor (efek 3D)
if (!gerakKurang) {
  document.querySelectorAll(".tilt").forEach((k) => {
    k.addEventListener("pointermove", (e) => {
      const b = k.getBoundingClientRect();
      k.style.setProperty("--ry", ((e.clientX - b.left) / b.width - 0.5) * 12 + "deg");
      k.style.setProperty("--rx", (0.5 - (e.clientY - b.top) / b.height) * 12 + "deg");
    });
    k.addEventListener("pointerleave", () => {
      k.style.setProperty("--rx", "0deg");
      k.style.setProperty("--ry", "0deg");
    });
  });

  // Bagian muncul satu per satu saat di-scroll
  const target = document.querySelectorAll(".sec h2, .plan, .about-grid > *, .contact > *");
  const muncul = new IntersectionObserver(
    (entri) =>
      entri.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        muncul.unobserve(e.target);
      }),
    { threshold: 0.15 }
  );
  target.forEach((el) => {
    el.classList.add("reveal");
    el.style.setProperty("--d", [...el.parentElement.children].indexOf(el) * 120 + "ms");
    muncul.observe(el);
  });
}

// ===== Latar 3D (Three.js) =====
(function latar3D() {
  if (!window.THREE) return; // kalau internet mati, latar gradasi tetap tampil
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("scene"), antialias: true, alpha: true });
  } catch (err) {
    return;
  }
  const ringan = innerWidth < 800;
  renderer.setPixelRatio(Math.min(devicePixelRatio, ringan ? 1.5 : 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060a1c, 0.045);
  const kamera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  kamera.position.z = 9;
  scene.add(kamera);

  // lampu ikut kamera supaya bentuk di bagian bawah halaman tetap terang
  kamera.add(new THREE.AmbientLight(0x8899ff, 0.6));
  const lampu1 = new THREE.PointLight(0x8b5cf6, 2.2, 40);
  lampu1.position.set(-6, 4, 6);
  const lampu2 = new THREE.PointLight(0x3b6cf5, 2.2, 40);
  lampu2.position.set(6, -4, 6);
  kamera.add(lampu1, lampu2);

  // bentuk-bentuk melayang, tersebar sepanjang halaman
  const TINGGI = 40;
  const bentuk = [
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.OctahedronGeometry(1, 0),
    new THREE.BoxGeometry(1.4, 1.4, 1.4),
    new THREE.TorusGeometry(0.9, 0.3, 12, 36),
  ];
  const warna = [0x3b6cf5, 0x8b5cf6, 0x22d3ee];
  const benda = [];
  for (let i = 0; i < (ringan ? 16 : 28); i++) {
    const m = new THREE.Mesh(
      bentuk[i % 4],
      new THREE.MeshStandardMaterial({ color: warna[i % 3], metalness: 0.5, roughness: 0.3, flatShading: true })
    );
    let x = (Math.random() - 0.5) * 20;
    const y = -Math.random() * TINGGI;
    if (y > -9 && Math.abs(x) < 5) x = 5 + Math.random() * 6; // sisakan ruang untuk teks beranda
    m.position.set(x, y, -8 + Math.random() * 9);
    m.scale.setScalar(0.4 + Math.random() * 0.9);
    m.userData = { y0: y, fase: Math.random() * 6.28, vx: (Math.random() - 0.5) * 0.012, vy: (Math.random() - 0.5) * 0.012 };
    scene.add(m);
    benda.push(m);
  }

  // butiran cahaya kecil untuk kedalaman
  const n = 700;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 40;
    pos[i * 3 + 1] = 5 - Math.random() * (TINGGI + 10);
    pos[i * 3 + 2] = -15 + Math.random() * 20;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xaabbff, size: 0.05, transparent: true, opacity: 0.7 })));

  let mx = 0, my = 0, yNow = 0;
  addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  });
  function ukuran() {
    renderer.setSize(innerWidth, innerHeight, false);
    kamera.aspect = innerWidth / innerHeight;
    kamera.updateProjectionMatrix();
  }
  addEventListener("resize", () => { ukuran(); if (gerakKurang) gambar(0); });
  ukuran();

  const ease = gerakKurang ? 1 : 0.06;
  function gambar(t) {
    const maks = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    yNow += (-(scrollY / maks) * TINGGI * 0.9 - yNow) * ease; // kamera turun mengikuti scroll
    kamera.position.y = yNow - my * 0.8;
    kamera.position.x += (mx * 1.2 - kamera.position.x) * ease;
    benda.forEach((b) => {
      b.rotation.x += b.userData.vx;
      b.rotation.y += b.userData.vy;
      b.position.y = b.userData.y0 + Math.sin(t * 0.0006 + b.userData.fase) * 0.4;
    });
    renderer.render(scene, kamera);
    if (!gerakKurang) requestAnimationFrame(gambar);
  }
  if (gerakKurang) addEventListener("scroll", () => gambar(0), { passive: true });
  gambar(0);
})();

// ===== Logo: klik untuk memperbesar, klik lagi untuk mengembalikan =====
(function logo() {
  const wadah = document.querySelector(".logo");
  const tombol = document.querySelector(".logo-img");
  if (!wadah || !tombol) return;

  function atur(besar) {
    wadah.classList.toggle("besar", besar);
    tombol.setAttribute("aria-expanded", besar);
    tombol.setAttribute("aria-label", besar ? "Kecilkan logo" : "Perbesar logo");
  }
  tombol.addEventListener("click", () => atur(!wadah.classList.contains("besar")));
  addEventListener("keydown", (e) => { if (e.key === "Escape") atur(false); });
})();

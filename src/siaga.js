// Senja Siaga — original flood/disaster preparedness engine for Indonesian neighborhoods.
// Pure functions, no dependencies: runs in browser, Node tests, and AWS Amplify static hosting.

export const HAZARDS = ["banjir", "longsor", "gempa", "kebakaran"];

const GO_BAG = [
  { id: "air", label: "Air minum 3L/orang/hari", perPerson: 3, unit: "L", days: true, weightKg: 3 },
  { id: "makanan", label: "Makanan siap santap", perPerson: 3, unit: "porsi", days: true, weightKg: 0.4 },
  { id: "obat", label: "Obat pribadi + P3K", perPerson: 1, unit: "paket", days: false, weightKg: 0.3 },
  { id: "dokumen", label: "Dokumen dalam plastik kedap air", perPerson: 1, unit: "map", days: false, weightKg: 0.2 },
  { id: "senter", label: "Senter + baterai cadangan", perPerson: 0.5, unit: "set", days: false, weightKg: 0.25 },
  { id: "powerbank", label: "Powerbank terisi penuh", perPerson: 0.5, unit: "unit", days: false, weightKg: 0.3 },
  { id: "pakaian", label: "Pakaian ganti + selimut tipis", perPerson: 1, unit: "set", days: false, weightKg: 0.8 },
  { id: "uang", label: "Uang tunai pecahan kecil", perPerson: 50000, unit: "IDR", days: false, weightKg: 0.01 },
];

/** Score household readiness 0-100 from checklist answers. */
export function readinessScore(answers = {}) {
  const weights = { goBag: 25, titikKumpul: 20, kontakDarurat: 15, jalurEvakuasi: 20, dokumenDigital: 10, latihan: 10 };
  let score = 0;
  for (const [k, w] of Object.entries(weights)) if (answers[k]) score += w;
  const level = score >= 80 ? "Siaga" : score >= 50 ? "Waspada" : "Rentan";
  const next = Object.entries(weights).filter(([k]) => !answers[k]).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  return { score, level, nextActions: next };
}

/** Personalized go-bag plan: quantities + total weight, warns if >15kg per adult carrier. */
export function goBagPlan({ people = 1, days = 3, carriers = 1 } = {}) {
  if (people < 1 || days < 1 || carriers < 1) throw new Error("people/days/carriers must be >= 1");
  const items = GO_BAG.map((it) => {
    const qty = Math.ceil(it.perPerson * people * (it.days ? days : 1));
    return { ...it, qty, totalWeightKg: +(qty * it.weightKg).toFixed(2) };
  });
  const totalWeightKg = +items.reduce((s, i) => s + i.totalWeightKg, 0).toFixed(2);
  const perCarrierKg = +(totalWeightKg / carriers).toFixed(2);
  return { items, totalWeightKg, perCarrierKg, tooHeavy: perCarrierKg > 15,
    advice: perCarrierKg > 15 ? "Terlalu berat: tambah pembawa atau simpan air di titik kumpul." : "Berat aman untuk dibawa evakuasi jalan kaki." };
}

/** Haversine distance km. */
export function distanceKm(a, b) {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return +(2 * R * Math.asin(Math.sqrt(h))).toFixed(2);
}

/** Rank shelters: capacity-aware, hazard-safe first, then nearest. */
export function rankShelters(origin, shelters = [], hazard = "banjir") {
  return shelters
    .map((s) => ({ ...s, distanceKm: distanceKm(origin, s), safe: !(s.unsafeFor || []).includes(hazard), free: Math.max(0, s.capacity - s.occupied) }))
    .sort((x, y) => (y.safe - x.safe) || (y.free > 0) - (x.free > 0) || x.distanceKm - y.distanceKm);
}

/** WhatsApp-ready family emergency card (works offline, copy-paste). */
export function emergencyCard({ family = "Keluarga", members = [], meetingPoint = "-", contact = "-", bloodTypes = {} } = {}) {
  const lines = [`🆘 KARTU DARURAT ${family}`, `Titik kumpul: ${meetingPoint}`, `Kontak darurat: ${contact}`, "Anggota:"];
  for (const m of members) lines.push(`- ${m}${bloodTypes[m] ? ` (gol. darah ${bloodTypes[m]})` : ""}`);
  lines.push("Jika terpisah: menuju titik kumpul, jangan kembali ke rumah sebelum dinyatakan aman.");
  return lines.join("\n");
}

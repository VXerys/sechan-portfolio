import type { Lang } from "../../content/faq.ts";

// Zero-width, bidi-control and BOM characters: invisible, and used to split keywords past filters (EC-014).
const INVISIBLE = /[­​-‏‪-‮⁠-⁤﻿]/g;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const MARKS = /\p{M}+/gu;

// Cleans visitor text before validation: NFKC folds full-width and compatibility letters to plain ones.
export function cleanInput(text: string): string {
  return text
    .normalize("NFKC")
    .replace(INVISIBLE, "")
    .replace(CONTROL, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function cleanLine(text: string): string {
  return cleanInput(text).replace(/\s+/g, " ");
}

export function fold(text: string): string {
  return text.normalize("NFKD").replace(MARKS, "").toLowerCase();
}

const STOPWORDS = new Set(
  (
    // English
    "a an the is are was were be been being am do does did done of to in on at by for with and or nor but from into " +
    "about as it its this that these those what which whom whose how why when there here so if then than also just " +
    "more most very really much many all any some not no yes i me my mine you your yours he him his she her hers we us " +
    "our they them their can could would will shall should may might must have has had having please tell know show " +
    "give get got let lets like want wanted need hi hey hello thanks thank ok okay one ever else such way ways thing " +
    "things something anything does doing make made into over under again each other same own only too s t d ll re ve " +
    "handle handles handled handling deal looking seeking id address " +
    // Indonesian
    "apa apakah bagaimana gimana kenapa mengapa kapankah di ke dari yang dan atau untuk dengan pada dalam ini itu " +
    "ada adalah ialah saya aku kamu anda dia ia beliau nya mas mbak kak bang bisa bisakah boleh mau ingin tolong dong " +
    "sih kah lah pun juga sudah udah belum akan sedang lagi tidak nggak gak ga enggak tak ya iya tentang soal mengenai " +
    "punya saja aja lebih sangat banyak semua seperti kalau kalo jadi buat oleh sebagai hal cara agar supaya bagi " +
    "tersebut nih tuh deh kok kan para sang si sebuah suatu seorang yah halo hai makasih terima kasih cari mencari " +
    "berapa hari alamat " +
    // Names: every document is about him, so the name carries no signal for ranking
    "sechan sehan alfarisi muhammad mochamad m yuzu"
  ).split(/\s+/),
);

// Maps Indonesian words and English variants to one canonical English term, so "harga" finds "cost".
const CANONICAL: Record<string, string> = {};
function canon(target: string, words: string): void {
  for (const word of words.split(/\s+/)) if (word) CANONICAL[word] = target;
}
canon("cost", "harga biaya tarif ongkos budget bujet anggaran price prices pricing rate rates fee fees charge charges cost costs quote quotes estimate estimasi mahal murah rupiah idr usd dollar dolar");
canon("project", "proyek projek project projects");
canon("app", "aplikasi apps app application applications");
canon("clinic", "klinik clinic clinics");
canon("patient", "pasien patient patients");
canon("medical", "medis medical");
canon("doctor", "dokter doctor doctors");
canon("queue", "antrian antrean queue queues");
canon("finance", "keuangan finansial finance financial finances");
canon("money", "uang money");
canon("report", "laporan report reports reporting");
canon("stock", "stok gudang stock stocks inventory inventori");
canon("sales", "penjualan jualan sales selling");
canon("production", "produksi production");
canon("outcome", "outcome outcomes result results hasil");
canon("experience", "pengalaman experience experiences");
canon("work", "kerja bekerja kerjaan pekerjaan work works worked working");
canon("internship", "magang intern interns internship internships");
canon("stack", "teknologi tech technology technologies stack stacks tool tools techstack framework frameworks");
canon("location", "lokasi domisili berdomisili tinggal kota where dimana based located location");
canon("design", "desain design designs designer designing");
canon("start", "mulai memulai start starting started");
canon("contact", "kontak hubungi menghubungi contact reach email emails surel mail");
canon("reply", "balas membalas balasan respon respons reply replies respond response");
canon("fast", "cepat fast quick quickly soon");
canon("international", "luar negeri internasional international overseas abroad foreign global");
canon("english", "inggris english");
canon("maintain", "maintain maintains maintenance maintaining merawat rawat perawatan support");
canon("code", "kode code codes coding repo repos repository repositories repositori github source");
canon("award", "penghargaan prestasi juara award awards achievement achievements winner won menang");
canon("certificate", "sertifikat sertifikasi certificate certificates certification certifications certified");
canon("education", "kuliah kampus universitas university college pendidikan education degree gpa ipk jurusan major study studies studying student mahasiswa");
canon("research", "makalah paper papers jurnal journal publikasi publication publications penelitian research riset");
canon("voice", "suara voice speech");
canon("book", "buku book books baca membaca reading reader readers");
canon("store", "toko store stores shop shops");
canon("motorcycle", "motor motorcycle motorcycles");
canon("garment", "garmen garment garments konveksi pakaian clothing apparel");
canon("map", "peta map maps gis webgis");
canon("school", "sekolah school schools");
canon("health", "kesehatan health healthcare");
canon("artist", "seniman artist artists");
canon("artwork", "lukisan karya artwork artworks art");
canon("web", "web website websites situs site sites webapp");
canon("mobile", "mobile android ios ponsel hp smartphone");
canon("ai", "ai llm llms kecerdasan buatan ml");
canon("remote", "remote wfh daring");
canon("team", "tim team teams");
canon("profile", "who siapa profil profile background bio");
canon("hire", "hire hiring hired rekrut merekrut rekrutmen recruit recruiting recruiter");
canon("freelance", "freelance freelancer freelancing lepas jasa");
canon("payment", "pembayaran payment payments bayar pay");
canon("build", "bangun membangun dibangun build builds built building bikin membuat");

// Light English stemming; consistent on both sides is what matters, not linguistic accuracy.
function stem(token: string): string {
  if (!/^[a-z]+$/.test(token) || token.length <= 4) return token;
  let t = token;
  if (t.endsWith("ies") && t.length > 5) t = `${t.slice(0, -3)}y`;
  else if (/(ches|shes|xes|zes|sses)$/.test(t)) t = t.slice(0, -2);
  else if (t.endsWith("s") && !/(ss|us|is)$/.test(t)) t = t.slice(0, -1);
  if (t.endsWith("ing") && t.length > 6) t = t.slice(0, -3);
  else if (t.endsWith("ed") && t.length > 5) t = t.slice(0, -2);
  if (/([bdfgkmnprt])\1$/.test(t)) t = t.slice(0, -1);
  if (t.endsWith("e") && t.length > 4) t = t.slice(0, -1);
  return t;
}

export function normalizeToken(raw: string): string | null {
  const word = raw;
  if (!word || STOPWORDS.has(word)) return null;
  const mapped = CANONICAL[word] ?? word;
  if (STOPWORDS.has(mapped)) return null;
  if (mapped.length < 2 && !/^\d$/.test(mapped)) return null;
  return CANONICAL[mapped] ?? stem(mapped);
}

export function tokenize(text: string): string[] {
  const out: string[] = [];
  // Indonesian clitics (-nya, -lah, -kah, -pun) attach to words; split them so "harganya" still finds "harga".
  const folded = fold(text).replace(/\bhow much\b/g, "cost");
  for (const raw of folded.split(/[^\p{L}\p{N}]+/u)) {
    if (!raw) continue;
    const base = raw.length > 5 ? raw.replace(/(nya|lah|kah|pun)$/, "") : raw;
    const token = normalizeToken(CANONICAL[raw] ? raw : base);
    if (token) out.push(token);
  }
  return out;
}

export function hasName(text: string): boolean {
  return /\b(sechan|sehan|alfarisi)\b/.test(fold(text));
}

const ID_MARKERS = new Set(
  "apa apakah siapa bagaimana gimana berapa kapan dimana di ke dari yang dan atau untuk dengan ini itu ada saya aku kamu anda dia bisa boleh mau tolong dong sih juga sudah belum tidak nggak gak ga ya tentang proyek harga biaya kerja buat bikin punya kak mas cara pakai apakah bagaimanakah seperti lagi aja saja terima kasih makasih halo hai bisakah jasa magang klinik pengalaman".split(
    " ",
  ),
);
const EN_MARKERS = new Set(
  "what who how when where why which is are do does did can could would the a an of to in for with and or this that you your he his it about have has project price work tell me does hire much many cost thanks hello hi show built build please".split(
    " ",
  ),
);

// Returns the visitor's language when the text clearly reads as English or Indonesian; null leaves it to the site locale.
export function detectLanguage(text: string): Lang | null {
  let id = 0;
  let en = 0;
  for (const word of fold(text).split(/[^\p{L}]+/u)) {
    if (!word) continue;
    if (ID_MARKERS.has(word) || /^\p{L}{3,}nya$/u.test(word)) id += 1;
    if (EN_MARKERS.has(word)) en += 1;
  }
  if (id === 0 && en === 0) return null;
  if (id > en) return "id";
  if (en > id) return "en";
  return null;
}

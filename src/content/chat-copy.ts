import type { Lang } from "./faq.ts";
import { profile } from "./portfolio.ts";

export const CHAT_LIMITS = {
  questionMax: 500,
  questionMin: 2,
  historyMax: 8,
  nameMax: 80,
  messageMin: 10,
  messageMax: 2000,
  minFormMs: 3000,
} as const;

// Names on the source chips for page sections; the corpus and the FAQ chips share them.
export const sectionLabels: Record<string, string> = {
  "/#about": "About",
  "/#work": "Work",
  "/#build": "Services",
  "/#experience": "Experience",
  "/#proof": "Proof",
  "/#testimonials": "Testimonials",
  "/#questions": "Questions",
  "/#contact": "Contact",
};

const email = profile.email ?? "";

export type ChatCopy = {
  launcher: string;
  launcherAria: string;
  dialogLabel: string;
  title: string;
  subtitle: string;
  hello: string;
  greeting: string;
  privacy: string;
  placeholder: string;
  inputLabel: string;
  send: string;
  stop: string;
  retry: string;
  newChat: string;
  close: string;
  loading: string;
  leaveMessage: string;
  emailSechan: string;
  copy: string;
  copied: string;
  helpful: string;
  notHelpful: string;
  feedbackThanks: string;
  sources: string;
  suggestions: string;
  you: string;
  yuzu: string;
  charsLeft: (left: number) => string;
  errors: {
    rateLimited: string;
    dailyLimit: string;
    unavailable: string;
    panel: string;
    network: string;
    invalid: string;
    generic: string;
  };
  form: {
    title: string;
    subtitle: string;
    name: string;
    email: string;
    message: string;
    messagePlaceholder: string;
    consent: string;
    submit: string;
    sending: string;
    back: string;
    successTitle: string;
    successBody: string;
    nameRequired: string;
    emailInvalid: string;
    messageShort: string;
    consentRequired: string;
    tooFast: string;
    failed: string;
    rateLimited: string;
  };
};

export const chatCopy: Record<Lang, ChatCopy> = {
  en: {
    launcher: "Ask Yuzu",
    // Starts with the visible label, so voice control finds the button by what it says.
    launcherAria: "Ask Yuzu, Sechan's AI assistant",
    dialogLabel: "Chat with Yuzu, Sechan's AI assistant",
    title: "Yuzu",
    subtitle: "AI assistant · answers from this site",
    hello: "Hi, I'm Yuzu!",
    greeting: "Hi, I'm Yuzu, Sechan's AI assistant. Ask me about his work, his stack, or how to start a project.",
    privacy:
      "Yuzu is an AI and can be wrong. Questions you type are processed by Groq, an AI provider. Questions and answers are stored for 90 days, with emails and phone numbers masked, to improve answers.",
    placeholder: "Ask in English or Indonesian",
    inputLabel: "Your question",
    send: "Send",
    stop: "Stop",
    retry: "Retry",
    newChat: "New chat",
    close: "Close",
    loading: "Yuzu is checking the site",
    leaveMessage: "Leave a message",
    emailSechan: "Email Sechan",
    copy: "Copy",
    copied: "Copied",
    helpful: "Helpful",
    notHelpful: "Not helpful",
    feedbackThanks: "Thanks for the feedback",
    sources: "Sources",
    suggestions: "Suggested questions",
    you: "You",
    yuzu: "Yuzu",
    charsLeft: (left) => `${left} characters left`,
    errors: {
      rateLimited: `You've asked a lot in a short time. Try again in a bit, or email Sechan at ${email}.`,
      dailyLimit: `Yuzu has reached today's limit, which all visitors share. Leave Sechan a message here, or email him at ${email}.`,
      panel: `Yuzu couldn't load. Try again, or email Sechan at ${email}.`,
      unavailable: `Yuzu can't answer right now. You can still leave a message or email Sechan at ${email}.`,
      network: "Couldn't reach Yuzu. Check your connection and try again.",
      invalid: "Please ask a question between 2 and 500 characters.",
      generic: `Something went wrong. You can leave a message or email Sechan at ${email}.`,
    },
    form: {
      title: "Leave Sechan a message",
      subtitle: "Goes to Sechan, not to the AI",
      name: "Name",
      email: "Email",
      message: "Message",
      messagePlaceholder: "What would you like to build, and when?",
      consent: "I agree that Sechan stores my name, email and message so he can reply. They are deleted after 12 months.",
      submit: "Send message",
      sending: "Sending",
      back: "Back to chat",
      successTitle: "Message sent",
      successBody: "Sechan aims to reply within 24 hours.",
      nameRequired: "Please add your name.",
      emailInvalid: "Please enter a valid email address.",
      messageShort: "Please write at least 10 characters.",
      consentRequired: "Please tick the box so Sechan can store your message.",
      tooFast: "That was quick. Please check your message and send it again.",
      failed: `Couldn't send your message. Please email Sechan at ${email}.`,
      rateLimited: `You've sent several messages already. Please email Sechan at ${email}.`,
    },
  },
  id: {
    launcher: "Tanya Yuzu",
    launcherAria: "Tanya Yuzu, asisten AI Sechan",
    dialogLabel: "Chat dengan Yuzu, asisten AI Sechan",
    title: "Yuzu",
    subtitle: "Asisten AI · jawaban dari situs ini",
    hello: "Hai, aku Yuzu!",
    greeting: "Hai, aku Yuzu, asisten AI Sechan. Tanyakan soal karyanya, stack-nya, atau cara memulai proyek.",
    privacy:
      "Yuzu adalah AI dan bisa keliru. Pertanyaan yang kamu ketik diproses oleh Groq, penyedia layanan AI. Pertanyaan dan jawaban disimpan 90 hari, dengan email dan nomor telepon disamarkan, untuk memperbaiki jawaban.",
    placeholder: "Tanya dalam bahasa Indonesia atau Inggris",
    inputLabel: "Pertanyaanmu",
    send: "Kirim",
    stop: "Berhenti",
    retry: "Coba lagi",
    newChat: "Chat baru",
    close: "Tutup",
    loading: "Yuzu sedang mengecek situs",
    leaveMessage: "Tinggalkan pesan",
    emailSechan: "Email Sechan",
    copy: "Salin",
    copied: "Tersalin",
    helpful: "Membantu",
    notHelpful: "Kurang membantu",
    feedbackThanks: "Terima kasih atas masukannya",
    sources: "Sumber",
    suggestions: "Pertanyaan yang disarankan",
    you: "Kamu",
    yuzu: "Yuzu",
    charsLeft: (left) => `Sisa ${left} karakter`,
    errors: {
      rateLimited: `Kamu sudah bertanya banyak dalam waktu singkat. Coba lagi sebentar lagi, atau email Sechan di ${email}.`,
      dailyLimit: `Yuzu sudah mencapai batas hari ini, yang dipakai bersama semua pengunjung. Tinggalkan pesan untuk Sechan di sini, atau email ke ${email}.`,
      panel: `Yuzu gagal dimuat. Coba lagi, atau email Sechan di ${email}.`,
      unavailable: `Yuzu belum bisa menjawab sekarang. Kamu tetap bisa meninggalkan pesan atau email Sechan di ${email}.`,
      network: "Tidak bisa terhubung ke Yuzu. Cek koneksimu lalu coba lagi.",
      invalid: "Tulis pertanyaan antara 2 sampai 500 karakter.",
      generic: `Terjadi kesalahan. Kamu bisa meninggalkan pesan atau email Sechan di ${email}.`,
    },
    form: {
      title: "Tinggalkan pesan untuk Sechan",
      subtitle: "Langsung ke Sechan, bukan ke AI",
      name: "Nama",
      email: "Email",
      message: "Pesan",
      messagePlaceholder: "Apa yang ingin kamu bangun, dan kapan?",
      consent: "Saya setuju Sechan menyimpan nama, email, dan pesan saya untuk membalas. Data dihapus setelah 12 bulan.",
      submit: "Kirim pesan",
      sending: "Mengirim",
      back: "Kembali ke chat",
      successTitle: "Pesan terkirim",
      successBody: "Sechan berusaha membalas dalam 24 jam.",
      nameRequired: "Isi namamu dulu.",
      emailInvalid: "Masukkan alamat email yang valid.",
      messageShort: "Tulis minimal 10 karakter.",
      consentRequired: "Centang kotak persetujuan agar Sechan bisa menyimpan pesanmu.",
      tooFast: "Cepat sekali. Cek lagi pesanmu lalu kirim ulang.",
      failed: `Pesanmu gagal terkirim. Silakan email Sechan di ${email}.`,
      rateLimited: `Kamu sudah mengirim beberapa pesan. Silakan email Sechan di ${email}.`,
    },
  },
};

// The Ask Yuzu card (F-012 canvas). The sample shows two approved FAQ answers word for word, one per language; the
// chips are questions the page's own Questions section does not answer. All ids come from faq.ts.
export const askCopy = {
  chips: ["AI assistant", "Answers from this site only"],
  title: ["Still curious?", "Ask Yuzu."],
  intro: "She knows the projects, the stack and how to work with Sechan. When she doesn't know, she says so instead of guessing.",
  steps: [
    { lead: "You ask", rest: "in English or Indonesian" },
    { lead: "She looks it up", rest: "in the pages of this site" },
    { lead: "She answers", rest: "with links, or passes your message to Sechan" },
  ],
  sampleTitle: "Two answers from Yuzu",
  sample: [
    { id: "freelance", lang: "en" },
    { id: "location", lang: "id" },
  ],
  suggestions: ["cost", "code", "maintenance"],
  noScript: "The chat needs JavaScript. The questions above cover the basics, and email always works:",
} as const satisfies {
  chips: readonly string[];
  title: readonly [string, string];
  intro: string;
  steps: readonly { lead: string; rest: string }[];
  sampleTitle: string;
  sample: readonly { id: string; lang: Lang }[];
  suggestions: readonly string[];
  noScript: string;
};

// Fixed replies the server sends without asking the model, so they are always accurate and in the right language.
export type ReplyTemplates = {
  notFound: string;
  offTopic: string;
  fallback: string;
  greeting: string;
  thanks: string;
};

export const replyTemplates: Record<Lang, ReplyTemplates> = {
  en: {
    notFound: `I couldn't find that on this site, so I'd rather not guess. I can tell you about his projects (such as BookMate, Marketiv or the clinic system), his stack, or how to work with him. For anything else, leave Sechan a message here or email ${email}.`,
    offTopic:
      "I can only help with questions about Sechan, his work, and how to work with him. Want to hear about one of his projects?",
    fallback:
      "I'd rather not give you an inaccurate answer. The sources below cover this, or you can ask Sechan directly by leaving a message.",
    greeting: "Hi! Ask me about Sechan's projects, his stack, or how to start a project with him.",
    thanks: "You're welcome. If you'd like to talk to Sechan himself, leave him a message here.",
  },
  id: {
    notFound: `Aku belum menemukan jawabannya di situs ini, jadi aku tidak mau menebak. Aku bisa cerita soal proyeknya (misalnya BookMate, Marketiv, atau sistem klinik), stack-nya, atau cara bekerja sama dengannya. Untuk hal lain, tinggalkan pesan untuk Sechan di sini atau email ke ${email}.`,
    offTopic:
      "Aku hanya bisa membantu soal Sechan, karyanya, dan cara bekerja sama dengannya. Mau dengar tentang salah satu proyeknya?",
    fallback:
      "Aku tidak mau memberi jawaban yang kurang akurat. Sumber di bawah membahas hal ini, atau kamu bisa bertanya langsung ke Sechan lewat pesan.",
    greeting: "Hai! Tanyakan soal proyek Sechan, stack-nya, atau cara memulai proyek dengannya.",
    thanks: "Sama-sama. Kalau ingin bicara langsung dengan Sechan, tinggalkan pesan di sini.",
  },
};

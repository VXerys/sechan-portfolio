// Owner-approved answers (F-013 grilling, owner, 2026-12-15). English is the approved wording; the Indonesian
// lines are translations the owner reviews with the widget (BR-031). Change a fact here only after the owner
// confirms it, and mirror it into the about-me knowledge base.

export type Lang = "en" | "id";
export type Localized = Record<Lang, string>;

export type FaqEntry = {
  id: string;
  question: Localized;
  answer: Localized; // light markdown: paragraphs, **bold**, [label](https://...) links
  aliases: string[]; // extra phrasings and keywords for retrieval, either language
  anchor: string; // on-page section the source chip opens
  starter: boolean;
};

export const faq: FaqEntry[] = [
  {
    id: "freelance",
    question: { en: "Do you take freelance projects?", id: "Apakah Sechan menerima proyek freelance?" },
    answer: {
      en: "Yes. Sechan takes freelance mobile and web projects, from first spec to launch. He has built systems for a clinic (Klinik Cikidang Medika), a garment manufacturer (VisualKain) and a motorcycle gear brand (InztaMoto).",
      id: "Ya. Sechan menerima proyek freelance aplikasi mobile dan web, dari spesifikasi awal sampai rilis. Ia sudah membangun sistem untuk klinik (Klinik Cikidang Medika), produsen garmen (VisualKain), dan brand perlengkapan motor (InztaMoto).",
    },
    aliases: ["hire", "available", "availability", "jasa", "terima proyek", "open for work", "take on projects", "kerjakan proyek"],
    anchor: "#contact",
    starter: true,
  },
  {
    id: "stack",
    question: { en: "What do you build with?", id: "Sechan pakai teknologi apa?" },
    answer: {
      en: "Mobile: Flutter, React Native and Expo. Web: Next.js, React, TypeScript and Tailwind CSS. Backend: Supabase and PostgreSQL with row-level security, Appwrite and Firebase. Applied AI: LLM integration with Groq, Gemini and Vertex AI.",
      id: "Mobile: Flutter, React Native, dan Expo. Web: Next.js, React, TypeScript, dan Tailwind CSS. Backend: Supabase dan PostgreSQL dengan row-level security, Appwrite, dan Firebase. Applied AI: integrasi LLM dengan Groq, Gemini, dan Vertex AI.",
    },
    aliases: ["stack", "tech stack", "technologies", "tools", "framework", "languages", "skills", "teknologi", "bahasa pemrograman", "keahlian"],
    anchor: "#capabilities",
    starter: true,
  },
  {
    id: "location",
    question: { en: "Where are you based?", id: "Sechan berdomisili di mana?" },
    answer: {
      en: "Sukabumi, West Java, Indonesia (WIB, UTC+7). He works remote or hybrid around Sukabumi, Bandung and Jakarta.",
      id: "Sukabumi, Jawa Barat, Indonesia (WIB, UTC+7). Ia bekerja remote atau hybrid di sekitar Sukabumi, Bandung, dan Jakarta.",
    },
    aliases: ["location", "where", "based", "city", "timezone", "time zone", "domisili", "lokasi", "tinggal", "zona waktu", "remote", "hybrid"],
    anchor: "#about",
    starter: true,
  },
  {
    id: "start-project",
    question: { en: "How do we start a project?", id: "Bagaimana cara memulai proyek?" },
    answer: {
      en: "Email sehanalfarisi9@gmail.com with the project, your timeline and, if you like, a budget range. You can also leave a message right here. He aims to reply within 24 hours. For hiring, LinkedIn works too.",
      id: "Kirim email ke sehanalfarisi9@gmail.com berisi proyeknya, timeline, dan kalau mau, kisaran budget. Kamu juga bisa meninggalkan pesan langsung di sini. Ia berusaha membalas dalam 24 jam. Untuk rekrutmen, LinkedIn juga bisa.",
    },
    aliases: ["start", "contact", "email", "reach", "get in touch", "work together", "kontak", "hubungi", "mulai", "kerja sama", "linkedin"],
    anchor: "#contact",
    starter: true,
  },
  {
    id: "roles",
    question: { en: "Are you open to full-time roles or internships?", id: "Apakah Sechan terbuka untuk kerja full-time atau magang?" },
    answer: {
      en: "Yes. Besides freelance work, he is open to full-time roles and 3 to 6 month internships, remote or hybrid (Sukabumi, Bandung, Jakarta).",
      id: "Ya. Selain freelance, ia terbuka untuk posisi full-time dan magang 3 sampai 6 bulan, remote atau hybrid (Sukabumi, Bandung, Jakarta).",
    },
    aliases: ["full-time", "fulltime", "job", "role", "internship", "intern", "hiring", "recruit", "recruiter", "career", "lowongan", "magang", "karier", "kerja tetap"],
    anchor: "#about",
    starter: false,
  },
  {
    id: "code",
    question: { en: "Can I see your code?", id: "Bisa lihat kode Sechan?" },
    answer: {
      en: "[github.com/VXerys](https://github.com/VXerys). Cartify, Fluxa, ArtConnect and Gunung Puyuh WebGIS have public repositories; client work stays private.",
      id: "[github.com/VXerys](https://github.com/VXerys). Cartify, Fluxa, ArtConnect, dan Gunung Puyuh WebGIS punya repositori publik; pekerjaan klien tetap privat.",
    },
    aliases: ["github", "code", "source code", "repository", "repo", "open source", "kode", "repositori"],
    anchor: "#work",
    starter: false,
  },
  {
    id: "cost",
    question: { en: "How much does a project cost?", id: "Berapa biaya sebuah proyek?" },
    answer: {
      en: "It depends on scope. Projects start from USD 60. Send a short brief with what you need, your timeline and a budget range, and Sechan will reply with an estimate.",
      id: "Tergantung cakupannya. Proyek mulai dari USD 60. Kirim brief singkat berisi kebutuhan, timeline, dan kisaran budget, lalu Sechan akan membalas dengan estimasi.",
    },
    aliases: ["cost", "price", "pricing", "rate", "fee", "budget", "quote", "estimate", "harga", "biaya", "tarif", "anggaran", "how much", "cost to build an app", "website price", "harga bikin aplikasi", "biaya buat website"],
    anchor: "#contact",
    starter: false,
  },
  {
    id: "reply-time",
    question: { en: "How fast do you reply?", id: "Seberapa cepat Sechan membalas?" },
    answer: {
      en: "Sechan aims to reply to emails and to messages left here within 24 hours.",
      id: "Sechan berusaha membalas email dan pesan yang ditinggalkan di sini dalam 24 jam.",
    },
    aliases: ["reply", "response time", "respond", "how long", "fast", "balas", "respon", "cepat", "berapa lama"],
    anchor: "#contact",
    starter: false,
  },
  {
    id: "international",
    question: { en: "Do you work with clients outside Indonesia?", id: "Apakah Sechan menerima klien dari luar Indonesia?" },
    answer: {
      en: "Yes. Sechan works remotely and is open to clients outside Indonesia. He's comfortable with everyday project communication in English.",
      id: "Ya. Sechan bekerja remote dan terbuka untuk klien dari luar Indonesia. Ia nyaman berkomunikasi sehari-hari soal proyek dalam bahasa Inggris.",
    },
    aliases: ["international", "overseas", "abroad", "foreign", "english", "outside indonesia", "luar negeri", "bahasa inggris", "klien asing"],
    anchor: "#contact",
    starter: false,
  },
  {
    id: "design",
    question: { en: "Do you design the UI too?", id: "Apakah Sechan juga mendesain UI?" },
    answer: {
      en: "Yes, with his own AI-assisted design workflow (Figma, Claude artifacts, Google Stitch, HyperFrames for motion). He designed product listing visuals for InztaMoto's marketplace stores from concept onward, and he shares design and motion work on Instagram ([@sehanfrs_](https://www.instagram.com/sehanfrs_/)). His core strength is engineering; design is part of how he works with AI tools.",
      id: "Ya, dengan workflow desain berbantuan AI miliknya sendiri (Figma, Claude artifacts, Google Stitch, HyperFrames untuk motion). Ia mendesain visual listing produk untuk toko marketplace InztaMoto dari konsep awal, dan membagikan karya desain serta motion di Instagram ([@sehanfrs_](https://www.instagram.com/sehanfrs_/)). Kekuatan utamanya tetap engineering; desain adalah bagian dari caranya bekerja dengan tools AI.",
    },
    aliases: ["design", "ui", "ux", "figma", "designer", "motion", "instagram", "desain", "tampilan", "visual"],
    anchor: "#work",
    starter: false,
  },
  {
    id: "maintenance",
    question: { en: "Do you maintain apps after launch?", id: "Apakah Sechan merawat aplikasi setelah rilis?" },
    answer: {
      en: "Yes, for web apps. He keeps maintaining and extending the web systems he built for clients, including Klinik Cikidang Medika's clinic system, VisualKain's finance app and InztaMoto's ERP.",
      id: "Ya, untuk aplikasi web. Ia terus merawat dan mengembangkan sistem web yang ia bangun untuk klien, termasuk sistem klinik Klinik Cikidang Medika, aplikasi keuangan VisualKain, dan ERP InztaMoto.",
    },
    aliases: ["maintain", "maintenance", "support", "after launch", "updates", "bug fixes", "merawat", "perawatan", "setelah rilis"],
    anchor: "#experience",
    starter: false,
  },
  {
    id: "start-date",
    question: { en: "When can you start?", id: "Kapan Sechan bisa mulai?" },
    answer: {
      en: "It depends on his current workload. Send your project and timeline, and he'll confirm a start date in his reply.",
      id: "Tergantung beban kerjanya saat ini. Kirim proyek dan timeline-mu, lalu ia akan mengonfirmasi tanggal mulai di balasannya.",
    },
    aliases: ["start date", "when", "availability", "schedule", "timeline", "kapan", "jadwal", "mulai kapan"],
    anchor: "#contact",
    starter: false,
  },
];

// Order of follow-up chips after an answer: the next questions a client usually has, so the chat moves toward a brief.
export const followUpOrder: string[] = [
  "cost",
  "start-project",
  "reply-time",
  "roles",
  "code",
  "international",
  "design",
  "maintenance",
  "start-date",
  "freelance",
  "stack",
  "location",
];

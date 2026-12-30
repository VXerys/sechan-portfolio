// Retrieval-only keywords per project: names visitors use (Indonesian included) that the case-study copy does not.
// They never reach the model or the visitor, so they may be informal; they must not add facts.
export const projectAliases: Record<string, string[]> = {
  bookmate: ["bookmate", "book mate", "reading app", "aplikasi baca", "google play", "mangcoding", "reading tracker", "flutter app"],
  marketiv: ["marketiv", "umkm", "msme", "creator", "kreator", "marketplace", "startup", "cto", "co-founder", "escrow", "midtrans"],
  cartify: ["cartify", "voicecart", "voice shopping", "belanja suara", "sentimeter", "shopping assistant", "budget"],
  "clinic-information-system": [
    "clinic",
    "klinik",
    "cikidang",
    "medika",
    "patient",
    "pasien",
    "bpjs",
    "medical record",
    "rekam medis",
    "puskesmas",
    "clinic system",
    "sistem klinik",
  ],
  fluxa: ["fluxa", "personal finance", "keuangan pribadi", "expense tracker", "pengeluaran", "receipt", "struk", "ocr", "whisper"],
  artconnect: ["artconnect", "art connect", "crm", "artist", "seniman", "kanban", "gallery", "collector"],
  welling: ["welling", "women's health", "korea", "korean", "test strip", "react native expo"],
  "visualkain-finance": ["visualkain", "visual kain", "garment", "garmen", "konveksi", "down payment", "dp", "vendor"],
  "inztamoto-erp": ["inztamoto", "inzta", "motorcycle", "motor", "erp", "shopee", "tokopedia", "riding gear", "tas motor"],
  "webgis-gunung-puyuh": ["webgis", "gis", "gunung puyuh", "map", "peta", "leaflet", "isochrone", "spatial"],
};

// Names that identify one project on their own. Unlike the aliases above, a word such as "budget" or "map" is not
// enough: a question holding one of these has its own subject and needs nothing from the turn before it.
export const projectNames: Record<string, string[]> = {
  bookmate: ["bookmate", "book mate"],
  marketiv: ["marketiv"],
  cartify: ["cartify", "voicecart"],
  "clinic-information-system": ["clinic", "klinik", "cikidang"],
  fluxa: ["fluxa"],
  artconnect: ["artconnect", "art connect"],
  welling: ["welling"],
  "visualkain-finance": ["visualkain", "visual kain"],
  "inztamoto-erp": ["inztamoto", "inzta"],
  "webgis-gunung-puyuh": ["webgis", "gunung puyuh"],
};

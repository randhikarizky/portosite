import { CAREER_MODELS } from "../constants/careerModels";
import { buildDocument } from "./documentModel";
import type { Lang, ResumeData } from "./resume.types";
import {
  isEndBeforeStart,
  isPlausiblePhone,
  isValidEmail,
  isValidPeriodDate,
  sanitizeFilename,
  sanitizeUrl,
} from "./validation";

export type CheckStatus = "passed" | "needs-review" | "failed" | "not-checked";

export interface ReadinessCheckResult {
  id: string;
  order: number;
  title: string;
  status: CheckStatus;
  message: string;
  evidence: string;
  fieldPaths: string[];
  remediation: string;
  requiresManualConfirmation: boolean;
  confirmed: boolean;
}

export interface ReadinessReport {
  version: "1.1";
  evaluatedAt: number;
  fingerprint: string;
  checks: ReadinessCheckResult[];
  counts: Record<CheckStatus, number>;
}

const VAGUE_TITLES = new Set([
  "ninja",
  "rockstar",
  "guru",
  "wizard",
  "creative ninja",
  "hardworking",
  "open to work",
  "job seeker",
  "pencari kerja",
  "pekerja keras",
  "apa saja",
]);

const ACTION_VERBS_EN = new Set([
  "led",
  "built",
  "designed",
  "improved",
  "reduced",
  "increased",
  "managed",
  "analyzed",
  "delivered",
  "developed",
  "coordinated",
  "implemented",
  "launched",
  "optimized",
  "negotiated",
  "created",
  "supported",
  "resolved",
  "directed",
  "established",
  "streamlined",
  "automated",
  "mentored",
  "spearheaded",
  "executed",
  "maintained",
  "researched",
  "tested",
  "configured",
  "migrated",
  "collaborated",
  "produced",
  "won",
]);

const ACTION_VERBS_ID = new Set([
  "memimpin",
  "membangun",
  "merancang",
  "meningkatkan",
  "mengurangi",
  "mengelola",
  "menganalisis",
  "menyelesaikan",
  "mengembangkan",
  "mengoordinasikan",
  "menerapkan",
  "meluncurkan",
  "mengoptimalkan",
  "menegosiasikan",
  "membuat",
  "mendukung",
  "mengarahkan",
  "menyusun",
  "mengotomatisasi",
  "membimbing",
  "menjalankan",
  "memelihara",
  "meneliti",
  "menguji",
  "meraih",
  "mengatur",
  "menghemat",
  "mempercepat",
]);

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "have",
  "will",
  "your",
  "you",
  "are",
  "our",
  "into",
  "about",
  "work",
  "role",
  "team",
  "dan",
  "yang",
  "untuk",
  "dengan",
  "dari",
  "pada",
  "dalam",
  "atau",
  "akan",
  "kami",
  "anda",
  "bisa",
  "dapat",
  "serta",
  "sebagai",
  "oleh",
  "adalah",
]);

const SENSITIVE_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "NIK / ID Number", regex: /\b(nik|no\.?\s*ktp|ktp)\b/i },
  { label: "Passport", regex: /\b(passport|paspor)\b/i },
  { label: "Religion", regex: /\b(religion|agama)\b/i },
  {
    label: "Marital status",
    regex: /\b(marital\s+status|status\s+pernikahan|belum\s+menikah|menikah)\b/i,
  },
  {
    label: "Date of birth",
    regex: /\b(date\s+of\s+birth|tanggal\s+lahir|tempat,?\s*tanggal\s+lahir)\b/i,
  },
];

function t(lang: Lang, idText: string, enText: string): string {
  return lang === "id" ? idText : enText;
}

function tokenizeKeywords(text: string): string[] {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}#+.]+/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

function collectVisibleBullets(data: ResumeData): string[] {
  const doc = buildDocument(data);
  const bullets: string[] = [];
  for (const section of doc.sections) {
    for (const block of section.blocks) {
      if (block.kind === "entry") {
        bullets.push(...block.bullets);
      } else if (block.kind === "bullet-list") {
        bullets.push(...block.items);
      }
    }
  }
  return bullets;
}

function collectVisibleText(data: ResumeData): string {
  const doc = buildDocument(data);
  const chunks: string[] = [
    doc.header.fullName,
    doc.header.professionalTitle,
    ...doc.header.contactItems.map((c) => c.text),
  ];
  for (const section of doc.sections) {
    chunks.push(section.heading);
    for (const block of section.blocks) {
      if (block.kind === "paragraph") chunks.push(block.text);
      if (block.kind === "bullet-list") chunks.push(...block.items);
      if (block.kind === "key-value-list") {
        chunks.push(...block.items.map((i) => `${i.label} ${i.value}`));
      }
      if (block.kind === "entry") {
        chunks.push(
          block.heading,
          block.subheading ?? "",
          block.metaRight ?? "",
          block.metaSecondary ?? "",
          block.description ?? "",
          ...block.bullets,
          ...block.inlineDetails.map((d) => `${d.label} ${d.value}`)
        );
      }
    }
  }
  return chunks.filter(Boolean).join("\n");
}

export function computeContentFingerprint(data: ResumeData): string {
  const payload = JSON.stringify({
    careerLevel: data.careerLevel,
    language: data.language,
    personalInformation: data.personalInformation,
    summary: data.summary,
    workExperience: data.workExperience,
    internshipExperience: data.internshipExperience,
    education: data.education,
    selectedProjects: data.selectedProjects,
    organizationalExperience: data.organizationalExperience,
    skills: data.skills,
    coreCompetencies: data.coreCompetencies,
    leadershipCompetencies: data.leadershipCompetencies,
    selectedAchievements: data.selectedAchievements,
    strategicAchievements: data.strategicAchievements,
    certifications: data.certifications,
    hiddenSections: data.hiddenSections,
    documentSettings: data.documentSettings,
    targetJobDescription: data.targetJobDescription,
  });
  let hash = 5381;
  for (let i = 0; i < payload.length; i += 1) {
    hash = (hash * 33) ^ payload.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

export function evaluateAtsReadiness(
  data: ResumeData,
  confirmedRuleIds: ReadonlySet<string> = new Set(),
  options?: { lastExportFailed?: boolean }
): ReadinessReport {
  const lang = data.language;
  const doc = buildDocument(data);
  const allVisibleText = collectVisibleText(data);
  const bullets = collectVisibleBullets(data);
  const checks: ReadinessCheckResult[] = [];

  const pushCheck = (
    order: number,
    title: string,
    baseStatus: CheckStatus,
    message: string,
    evidence: string,
    fieldPaths: string[],
    remediation: string,
    requiresManualConfirmation: boolean
  ) => {
    const id = `ATS-${String(order).padStart(2, "0")}`;
    const confirmed = requiresManualConfirmation && confirmedRuleIds.has(id);
    const status: CheckStatus =
      baseStatus === "needs-review" && confirmed ? "passed" : baseStatus;
    checks.push({
      id,
      order,
      title,
      status,
      message,
      evidence,
      fieldPaths,
      remediation,
      requiresManualConfirmation,
      confirmed,
    });
  };

  // 01 Single column
  pushCheck(
    1,
    t(lang, "Tata letak satu kolom", "Single-column layout"),
    "passed",
    t(
      lang,
      "Renderer kanonis menggunakan tata letak satu kolom yang bersih.",
      "Canonical renderer uses a clean single-column layout."
    ),
    t(lang, "Konfigurasi dokumen satu kolom aktif.", "Single-column document layout active."),
    ["documentSettings"],
    t(lang, "Tidak diperlukan tindakan.", "No action needed."),
    false
  );

  // 02 Clear professional title
  const profTitle = data.personalInformation.professionalTitle.trim();
  const isVagueTitle =
    profTitle.length > 0 &&
    (VAGUE_TITLES.has(profTitle.toLowerCase()) ||
      /\b(ninja|rockstar|guru|wizard)\b/i.test(profTitle));
  pushCheck(
    2,
    t(lang, "Jabatan profesional jelas", "Clear professional title"),
    !profTitle ? "failed" : isVagueTitle ? "failed" : "needs-review",
    !profTitle
      ? t(lang, "Jabatan profesional belum diisi.", "Professional title is empty.")
      : isVagueTitle
        ? t(
            lang,
            "Jabatan profesional terdengar kabur atau tidak standar.",
            "Professional title appears vague or non-standard."
          )
        : t(
            lang,
            "Jabatan profesional terisi. Konfirmasi bahwa jabatan ini spesifik untuk posisi target.",
            "Professional title is filled. Confirm it is specific to your target role."
          ),
    profTitle || t(lang, "Kosong", "Empty"),
    ["personalInformation.professionalTitle"],
    t(
      lang,
      "Gunakan jabatan spesifik yang umum dikenal industri.",
      "Use a specific, industry-recognized job title."
    ),
    Boolean(profTitle && !isVagueTitle)
  );

  // 03 Complete active contacts
  const contact = data.personalInformation;
  const emailOk = isValidEmail(contact.email);
  const phoneOk = isPlausiblePhone(contact.phone);
  const badLinks = [
    ["linkedin", contact.linkedin],
    ["website", contact.website],
    ["portfolio", contact.portfolio],
  ].filter(([, val]) => val.trim() && !sanitizeUrl(val).valid);
  const contactMissing: string[] = [];
  if (!contact.fullName.trim()) contactMissing.push("fullName");
  if (!emailOk) contactMissing.push("email");
  if (!phoneOk) contactMissing.push("phone");

  pushCheck(
    3,
    t(lang, "Kontak lengkap dan aktif", "Complete active contacts"),
    contactMissing.length > 0 || badLinks.length > 0 ? "failed" : "needs-review",
    contactMissing.length > 0 || badLinks.length > 0
      ? t(
          lang,
          "Data kontak wajib belum lengkap atau tautan tidak valid.",
          "Required contact fields are incomplete or a link is invalid."
        )
      : t(
          lang,
          "Format kontak valid. Pastikan email, telepon, dan tautan aktif dan dapat dihubungi.",
          "Contact formats look valid. Confirm your email, phone, and links are active."
        ),
    [
      contactMissing.length > 0 ? `Missing/invalid: ${contactMissing.join(", ")}` : "",
      badLinks.length > 0 ? `Unsafe/invalid links: ${badLinks.map(([k]) => k).join(", ")}` : "",
    ]
      .filter(Boolean)
      .join(" | ") || `${contact.email.trim()} | ${contact.phone.trim()}`,
    ["personalInformation"],
    t(
      lang,
      "Lengkapi nama, email valid, nomor telepon 7-15 digit, dan gunakan URL https yang aman.",
      "Fill full name, valid email, 7-15 digit phone, and safe https links."
    ),
    contactMissing.length === 0 && badLinks.length === 0
  );

  // 04 Relevant summary
  const summaryText = data.summary.trim();
  const summaryWords = summaryText ? summaryText.split(/\s+/).length : 0;
  pushCheck(
    4,
    t(lang, "Ringkasan relevan dan ringkas", "Relevant, concise summary"),
    !summaryText ? "failed" : summaryWords > 120 ? "needs-review" : "needs-review",
    !summaryText
      ? t(lang, "Ringkasan profesional belum diisi.", "Professional summary is empty.")
      : summaryWords > 120
        ? t(
            lang,
            `Ringkasan terlalu panjang (${summaryWords} kata; disarankan <= 120 kata).`,
            `Summary is long (${summaryWords} words; recommended <= 120 words).`
          )
        : t(
            lang,
            `Ringkasan terisi (${summaryWords} kata). Konfirmasi kesesuaiannya dengan posisi target.`,
            `Summary filled (${summaryWords} words). Confirm relevance to your target role.`
          ),
    summaryText ? `${summaryWords} ${t(lang, "kata", "words")}` : t(lang, "Kosong", "Empty"),
    ["summary"],
    t(
      lang,
      "Tulis 2-4 kalimat padat yang merangkum peran, keahlian, dan bukti kontribusi.",
      "Write 2-4 concise sentences highlighting role, skills, and key contributions."
    ),
    Boolean(summaryText)
  );

  // 05 Reverse chronology
  const activeIds = new Set(
    CAREER_MODELS[data.careerLevel].sections
      .filter((s) => !data.hiddenSections.includes(s.id))
      .map((s) => s.id)
  );
  const dateIssues: string[] = [];
  const checkPeriodList = (
    sectionName: string,
    entries: Array<{ startDate: string; endDate: string | null; isCurrent: boolean }>
  ) => {
    entries.forEach((e, idx) => {
      if (e.startDate.trim() && !isValidPeriodDate(e.startDate)) {
        dateIssues.push(`${sectionName}[${idx + 1}].startDate`);
      }
      if (!e.isCurrent && e.endDate && e.endDate.trim() && !isValidPeriodDate(e.endDate)) {
        dateIssues.push(`${sectionName}[${idx + 1}].endDate`);
      }
      if (isEndBeforeStart(e.startDate, e.endDate, e.isCurrent)) {
        dateIssues.push(`${sectionName}[${idx + 1}] (end < start)`);
      }
    });
  };
  let periodEntryCount = 0;
  if (activeIds.has("workExperience")) {
    periodEntryCount += data.workExperience.length;
    checkPeriodList("workExperience", data.workExperience);
  }
  if (activeIds.has("internshipExperience")) {
    periodEntryCount += data.internshipExperience.length;
    checkPeriodList("internshipExperience", data.internshipExperience);
  }
  if (activeIds.has("education")) {
    periodEntryCount += data.education.length;
    checkPeriodList("education", data.education);
  }
  if (activeIds.has("organizationalExperience")) {
    periodEntryCount += data.organizationalExperience.length;
    checkPeriodList("organizationalExperience", data.organizationalExperience);
  }

  pushCheck(
    5,
    t(lang, "Urutan kronologis terbalik", "Reverse chronological order"),
    periodEntryCount === 0
      ? "not-checked"
      : dateIssues.length > 0
        ? "failed"
        : "passed",
    periodEntryCount === 0
      ? t(lang, "Belum ada entri bertanggal untuk diperiksa.", "No dated entries yet to check.")
      : dateIssues.length > 0
        ? t(
            lang,
            "Ditemukan tanggal tidak valid atau tanggal selesai sebelum tanggal mulai.",
            "Found invalid dates or end dates earlier than start dates."
          )
        : t(
            lang,
            "Semua entri bertanggal valid dan diurutkan otomatis dari terbaru.",
            "All dated entries are valid and automatically sorted newest-first."
          ),
    dateIssues.length > 0
      ? dateIssues.join(", ")
      : `${periodEntryCount} ${t(lang, "entri diperiksa", "entries checked")}`,
    ["workExperience", "education"],
    t(
      lang,
      "Gunakan format YYYY-MM atau YYYY dan pastikan tanggal selesai tidak mendahului tanggal mulai.",
      "Use YYYY-MM or YYYY format and ensure end date is not before start date."
    ),
    false
  );

  // 06 Action verbs
  const unmatchedBullets: string[] = [];
  for (const bullet of bullets) {
    const firstWord = bullet
      .trim()
      .toLowerCase()
      .replace(/^[^\p{L}]+/u, "")
      .split(/\s+/)[0];
    if (!firstWord) continue;
    if (!ACTION_VERBS_EN.has(firstWord) && !ACTION_VERBS_ID.has(firstWord)) {
      unmatchedBullets.push(bullet.slice(0, 60));
    }
  }
  pushCheck(
    6,
    t(lang, "Kata kerja aksi pada butir", "Action verbs in bullet points"),
    bullets.length === 0
      ? "not-checked"
      : unmatchedBullets.length === 0
        ? "passed"
        : "needs-review",
    bullets.length === 0
      ? t(lang, "Belum ada butir pengalaman atau pencapaian.", "No experience or achievement bullets yet.")
      : unmatchedBullets.length === 0
        ? t(lang, "Semua butir diawali kata kerja aksi yang dikenali.", "All bullets start with recognized action verbs.")
        : t(
            lang,
            `${unmatchedBullets.length} dari ${bullets.length} butir tidak diawali kata kerja aksi di kamus lokal.`,
            `${unmatchedBullets.length} of ${bullets.length} bullets do not start with a verb in the local dictionary.`
          ),
    unmatchedBullets.length > 0
      ? unmatchedBullets.slice(0, 3).join("; ")
      : `${bullets.length} ${t(lang, "butir", "bullets")}`,
    ["workExperience", "internshipExperience", "selectedProjects"],
    t(
      lang,
      "Awali butir dengan kata kerja aktif konkret (mis. Membangun, Meningkatkan, Led, Built).",
      "Start bullets with strong action verbs (e.g. Built, Led, Reduced, Improved)."
    ),
    bullets.length > 0 && unmatchedBullets.length > 0
  );

  // 07 Measurable achievements
  const numericBullets = bullets.filter((b) => /\d+([.,]\d+)?\s*(%|x|\+|k|m|jt|rb|juta|ribu|orang|users|hari|jam|bulan|tahun)?/i.test(b));
  pushCheck(
    7,
    t(lang, "Pencapaian terukur", "Measurable achievements"),
    bullets.length === 0
      ? "not-checked"
      : numericBullets.length > 0
        ? "passed"
        : "needs-review",
    bullets.length === 0
      ? t(lang, "Belum ada butir untuk diperiksa.", "No bullets yet to inspect.")
      : numericBullets.length > 0
        ? t(
            lang,
            `${numericBullets.length} butir memuat bukti numerik.`,
            `${numericBullets.length} bullets include numeric evidence.`
          )
        : t(
            lang,
            "Belum ditemukan angka terukur pada butir. Tambahkan angka hanya jika sesuai fakta.",
            "No numeric evidence found in bullets. Add metrics only where truthfully supported."
          ),
    `${numericBullets.length}/${bullets.length} ${t(lang, "butir bernilai numerik", "bullets with metrics")}`,
    ["workExperience", "selectedAchievements", "strategicAchievements"],
    t(
      lang,
      "Tambahkan angka dampak nyata bila tersedia (persentase, waktu, skala tim), tanpa mengarang angka.",
      "Include factual metrics where available (percentages, time saved, team size), without inventing figures."
    ),
    bullets.length > 0 && numericBullets.length === 0
  );

  // 08 Job keywords
  const jdText = data.targetJobDescription.trim();
  if (!jdText) {
    pushCheck(
      8,
      t(lang, "Kata kunci deskripsi lowongan", "Job description keywords"),
      "not-checked",
      t(
        lang,
        "Deskripsi lowongan kosong. Tempel deskripsi lowongan untuk memeriksa kecocokan istilah.",
        "No target job description provided. Paste one to compare keywords."
      ),
      t(lang, "Tidak ada JD", "No JD provided"),
      ["targetJobDescription"],
      t(
        lang,
        "Tempel deskripsi lowongan pada bagian Deskripsi Lowongan (Opsional).",
        "Paste the target vacancy text in Target Job Description (Optional)."
      ),
      false
    );
  } else {
    const jdCounts = new Map<string, number>();
    for (const tok of tokenizeKeywords(jdText)) {
      jdCounts.set(tok, (jdCounts.get(tok) ?? 0) + 1);
    }
    const topJdTerms = Array.from(jdCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([word]) => word);
    const resumeTokenSet = new Set(tokenizeKeywords(allVisibleText));
    const matched = topJdTerms.filter((w) => resumeTokenSet.has(w));
    const missing = topJdTerms.filter((w) => !resumeTokenSet.has(w));
    pushCheck(
      8,
      t(lang, "Kata kunci deskripsi lowongan", "Job description keywords"),
      "needs-review",
      t(
        lang,
        `${matched.length} dari ${topJdTerms.length} kata kunci utama ditemukan. Tinjau relevansinya secara manual.`,
        `${matched.length} of ${topJdTerms.length} key terms matched. Review relevance manually.`
      ),
      `${t(lang, "Cocok", "Matched")}: ${matched.slice(0, 6).join(", ") || "-"} | ${t(lang, "Belum muncul", "Missing")}: ${missing.slice(0, 6).join(", ") || "-"}`,
      ["targetJobDescription", "skills", "summary"],
      t(
        lang,
        "Masukkan istilah relevan yang benar-benar Anda kuasai secara alami ke dalam ringkasan atau pengalaman.",
        "Naturally incorporate relevant terms that reflect your real experience."
      ),
      true
    );
  }

  // 09 No keyword stuffing
  const normalizedBullets = bullets.map((b) => b.trim().toLowerCase());
  const duplicateBullets = normalizedBullets.filter(
    (b, idx) => b.length > 0 && normalizedBullets.indexOf(b) !== idx
  );
  const consecutiveRepetition = /\b(\w+)(?:\s+\1){3,}\b/i.test(allVisibleText);
  pushCheck(
    9,
    t(lang, "Bebas pengulangan kata berlebihan", "No keyword stuffing"),
    !allVisibleText.trim()
      ? "not-checked"
      : duplicateBullets.length > 0 || consecutiveRepetition
        ? "needs-review"
        : "passed",
    duplicateBullets.length > 0 || consecutiveRepetition
      ? t(
          lang,
          "Terdeteksi butir duplikat atau pengulangan frasa berturut-turut.",
          "Detected duplicate bullets or repeated consecutive phrases."
        )
      : t(
          lang,
          "Tidak ditemukan butir identik atau pengulangan kata berturut-turut.",
          "No identical bullets or consecutive phrase repetitions detected."
        ),
    duplicateBullets.length > 0
      ? `${duplicateBullets.length} ${t(lang, "butir identik", "duplicate bullets")}`
      : consecutiveRepetition
        ? t(lang, "Pengulangan >= 4 kali berturut-turut", ">= 4 consecutive repetitions")
        : t(lang, "Bersih", "Clean"),
    ["workExperience", "skills"],
    t(
      lang,
      "Hapus butir yang sama persis dan hindari mengulang kata kunci secara tidak alami.",
      "Remove duplicate bullets and avoid unnatural keyword repetition."
    ),
    duplicateBullets.length > 0 || consecutiveRepetition
  );

  // 10 Standard headings
  pushCheck(
    10,
    t(lang, "Judul bagian standar", "Standard section headings"),
    doc.sections.length === 0 ? "not-checked" : "passed",
    doc.sections.length === 0
      ? t(lang, "Belum ada bagian konten yang aktif.", "No populated sections yet.")
      : t(
          lang,
          "Semua bagian menggunakan judul standar terlokalisasi.",
          "All visible sections use standardized localized headings."
        ),
    doc.sections.map((s) => s.heading).join(", ") || "-",
    ["summary"],
    t(lang, "Tidak diperlukan tindakan.", "No action needed."),
    false
  );

  // 11 Consistent dates
  const allRawDates: string[] = [];
  for (const list of [
    data.workExperience,
    data.internshipExperience,
    data.education,
    data.selectedProjects,
    data.organizationalExperience,
  ]) {
    for (const item of list) {
      if (item.startDate.trim()) allRawDates.push(item.startDate.trim());
      if (!item.isCurrent && item.endDate && item.endDate.trim()) {
        allRawDates.push(item.endDate.trim());
      }
    }
  }
  for (const cert of data.certifications) {
    if (cert.issueDate.trim()) allRawDates.push(cert.issueDate.trim());
    if (cert.expiryDate && cert.expiryDate.trim()) {
      allRawDates.push(cert.expiryDate.trim());
    }
  }
  const invalidDates = allRawDates.filter((d) => !isValidPeriodDate(d));
  pushCheck(
    11,
    t(lang, "Format tanggal konsisten", "Consistent date formatting"),
    allRawDates.length === 0
      ? "not-checked"
      : invalidDates.length > 0
        ? "failed"
        : "passed",
    allRawDates.length === 0
      ? t(lang, "Belum ada tanggal yang diisi.", "No dates entered yet.")
      : invalidDates.length > 0
        ? t(lang, "Beberapa tanggal tidak memakai format YYYY-MM atau YYYY.", "Some dates do not follow YYYY-MM or YYYY format.")
        : t(lang, "Semua tanggal valid dan diformat konsisten.", "All dates are valid and consistently formatted."),
    invalidDates.length > 0
      ? invalidDates.join(", ")
      : `${allRawDates.length} ${t(lang, "tanggal valid", "valid dates")}`,
    ["workExperience", "education", "certifications"],
    t(lang, "Gunakan format YYYY-MM (mis. 2024-06) atau YYYY (mis. 2024).", "Use YYYY-MM (e.g. 2024-06) or YYYY (e.g. 2024)."),
    false
  );

  // 12 No graphics/skill bars
  pushCheck(
    12,
    t(lang, "Tanpa grafik atau bilah keahlian", "No graphics or skill bars"),
    "passed",
    t(
      lang,
      "Model dokumen hanya menghasilkan teks, daftar, dan garis pemisah sederhana.",
      "Document model renders only plain text, lists, and simple horizontal rules."
    ),
    t(lang, "Bebas gambar, ikon, dan bilah visual.", "No images, icons, or visual rating bars."),
    ["documentSettings"],
    t(lang, "Tidak diperlukan tindakan.", "No action needed."),
    false
  );

  // 13 Selectable text
  pushCheck(
    13,
    t(lang, "Teks PDF dapat diseleksi", "Selectable PDF text"),
    doc.isEmpty ? "not-checked" : "needs-review",
    doc.isEmpty
      ? t(lang, "Isi CV terlebih dahulu sebelum memeriksa teks PDF.", "Add resume content before verifying PDF text.")
      : t(
          lang,
          "Generator menghasilkan teks vektor dengan font tertanam. Uji pilih-salin teks pada file PDF setelah mengunduh.",
          "Generator outputs embedded vector text. Confirm text selection in the downloaded PDF."
        ),
    t(lang, `Font aktif: ${doc.settings.font}`, `Active font: ${doc.settings.font}`),
    ["documentSettings"],
    t(
      lang,
      "Unduh PDF, lalu coba sorot dan salin beberapa baris teks untuk memastikannya terbaca.",
      "Download the PDF and highlight/copy a few lines to verify clean text extraction."
    ),
    !doc.isEmpty
  );

  // 14 Spelling/grammar
  const whitespaceOrPunctIssues =
    /[ ]{2,}/.test(allVisibleText) || /[!?.,]{3,}/.test(allVisibleText);
  pushCheck(
    14,
    t(lang, "Ejaan dan tata bahasa", "Spelling and grammar"),
    !allVisibleText.trim() ? "not-checked" : "needs-review",
    !allVisibleText.trim()
      ? t(lang, "Belum ada teks untuk diperiksa.", "No text entered yet.")
      : whitespaceOrPunctIssues
        ? t(
            lang,
            "Ditemukan spasi ganda atau tanda baca berulang. Periksa ejaan secara menyeluruh.",
            "Double spaces or repeated punctuation detected. Proofread thoroughly."
          )
        : t(
            lang,
            "Tidak ada spasi ganda. Tetap lakukan pemeriksaan ejaan dan tata bahasa manual.",
            "No obvious spacing errors. Complete a manual spell and grammar review."
          ),
    whitespaceOrPunctIssues
      ? t(lang, "Spasi ganda / tanda baca berulang ditemukan", "Double spaces or repeated punctuation found")
      : t(lang, "Perlu tinjauan manual", "Manual proofreading required"),
    ["summary", "workExperience"],
    t(
      lang,
      "Baca ulang semua bagian dan manfaatkan pemeriksa ejaan browser Anda.",
      "Proofread every section and check browser spellcheck underlines."
    ),
    Boolean(allVisibleText.trim())
  );

  // 15 No irrelevant personal info
  const foundSensitive = SENSITIVE_PATTERNS.filter((p) =>
    p.regex.test(allVisibleText)
  ).map((p) => p.label);
  pushCheck(
    15,
    t(lang, "Tanpa informasi pribadi tidak relevan", "No irrelevant personal info"),
    !allVisibleText.trim()
      ? "not-checked"
      : foundSensitive.length > 0
        ? "needs-review"
        : "passed",
    foundSensitive.length > 0
      ? t(
          lang,
          "Terdeteksi istilah informasi pribadi sensitif. Pastikan hanya mencantumkan data yang benar-benar diminta.",
          "Sensitive personal info labels detected. Keep only details strictly required."
        )
      : t(
          lang,
          "Tidak terdeteksi label NIK, paspor, agama, atau status pernikahan.",
          "No NIK, passport, religion, or marital status labels detected."
        ),
    foundSensitive.length > 0 ? foundSensitive.join(", ") : t(lang, "Bersih", "Clean"),
    ["personalInformation", "summary"],
    t(
      lang,
      "Hapus informasi pribadi seperti NIK, agama, atau status pernikahan kecuali diminta secara resmi.",
      "Remove sensitive personal details unless explicitly required by the employer."
    ),
    foundSensitive.length > 0
  );

  // 16 Professional format/filename
  const previewFilename = sanitizeFilename(
    data.personalInformation.fullName,
    lang,
    "pdf"
  );
  const exportFailed = Boolean(options?.lastExportFailed);
  pushCheck(
    16,
    t(lang, "Format berkas dan nama file profesional", "Professional format and filename"),
    exportFailed ? "failed" : !data.personalInformation.fullName.trim() ? "needs-review" : "passed",
    exportFailed
      ? t(lang, "Ekspor terakhir gagal. Coba ekspor ulang.", "Last export failed. Retry exporting.")
      : !data.personalInformation.fullName.trim()
        ? t(
            lang,
            `Nama lengkap kosong; nama berkas akan memakai fallback (${previewFilename}).`,
            `Full name is blank; export will use fallback filename (${previewFilename}).`
          )
        : t(
            lang,
            `Nama berkas bersih dan format PDF/MD didukung (${previewFilename}).`,
            `Clean filename and supported PDF/MD export ready (${previewFilename}).`
          ),
    previewFilename,
    ["personalInformation.fullName", "documentSettings"],
    t(
      lang,
      "Isi nama lengkap agar nama file ekspor mudah dikenali perekrut.",
      "Enter your full name so exported filenames clearly identify you."
    ),
    !exportFailed && !data.personalInformation.fullName.trim()
  );

  const counts: Record<CheckStatus, number> = {
    passed: 0,
    "needs-review": 0,
    failed: 0,
    "not-checked": 0,
  };
  for (const check of checks) {
    counts[check.status] += 1;
  }

  return {
    version: "1.1",
    evaluatedAt: Date.now(),
    fingerprint: computeContentFingerprint(data),
    checks,
    counts,
  };
}

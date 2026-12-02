import type { CareerLevel, Lang } from "../domain/resume.types";
import type { SectionHeadingKey } from "../constants/careerModels";

export interface LocalizedMessages {
  meta: {
    entryTitle: string;
    studioTitle: string;
  };
  language: {
    selectorLabel: string;
    idLabel: string;
    enLabel: string;
    idAriaLabel: string;
    enAriaLabel: string;
    switchHint: string;
  };
  entry: {
    title: string;
    subtitle: string;
    selectModelLabel: string;
    startButton: string;
    backToHome: string;
    existingDraftTitle: string;
    existingDraftBody: string;
    continueDraft: string;
    startNewDraft: string;
    replaceConfirmTitle: string;
    replaceConfirmBody: string;
    replaceConfirmAction: string;
    cancel: string;
    storageNoticeTitle: string;
    storageNotice: string;
    corruptDraftTitle: string;
    corruptDraftBody: string;
    resetDraftAction: string;
    expiredNotice: string;
  };
  careerModels: Record<
    CareerLevel,
    {
      name: string;
      headline: string;
      focus: string;
    }
  >;
  headings: Record<SectionHeadingKey, string>;
  studio: {
    backToEntry: string;
    savedLocally: string;
    saving: string;
    unsavedWarning: string;
    storageErrorTitle: string;
    storageErrorBody: string;
    expiryLabel: string;
    expiryWarning24h: string;
    multiTabTitle: string;
    multiTabBody: string;
    reloadFromStorage: string;
    keepCurrentDraft: string;
    checkCv: string;
    exportButton: string;
    exportMarkdown: string;
    exportPdf: string;
    printFallback: string;
    clearDraft: string;
    clearDraftTitle: string;
    clearDraftBody: string;
    clearDraftConfirm: string;
    editorTab: string;
    previewTab: string;
    modelSwitchWarning: string;
    hideSection: string;
    showSection: string;
    hiddenBadge: string;
    optionalBadge: string;
    recommendedBadge: string;
    chronologicalHint: string;
    addEntry: string;
    removeEntry: string;
    moveUp: string;
    moveDown: string;
    confirmDeleteTitle: string;
    confirmDeleteBody: string;
    confirmDeleteAction: string;
    documentSettingsTitle: string;
    targetJdTitle: string;
    addBullet: string;
    addItem: string;
    addProjectRef: string;
    present: string;
    gpaLabel: string;
    courseworkLabel: string;
    toolsLabel: string;
    projectsLabel: string;
    credentialIdLabel: string;
    noEntriesYet: string;
    emptyPreviewTitle: string;
    emptyPreviewBody: string;
    previewUpdating: string;
    previewErrorTitle: string;
    previewErrorBody: string;
    retryPreview: string;
    pageCountLabel: string;
    zoomFit: string;
    zoomIn: string;
    zoomOut: string;
    previewModeLabel: string;
    previewModePdf: string;
    previewModeCanonical: string;
    previewModeMarkdown: string;
    exportIncompleteTitle: string;
    exportIncompleteBody: string;
    exportAnyway: string;
    reviewIssuesFirst: string;
    exportFailedTitle: string;
    exportFailedBody: string;
    retryExport: string;
    stalePdfBlocked: string;
    unknownFontTitle: string;
    unknownFontBody: string;
    confirmFallbackArimo: string;
  };
  fontSelector: {
    label: string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    filterAll: string;
    filterSans: string;
    filterSerif: string;
    emptyResults: string;
    loadingSpecimen: string;
    loadingFont: string;
    loadError: string;
    defaultBadge: string;
    referencePrefix: string;
    closeSelector: string;
    selectFontAriaPrefix: string;
  };
  guidance: {
    triggerAriaPrefix: string;
    descriptionLabel: string;
    tipLabel: string;
    goodExampleLabel: string;
    badExampleLabel: string;
    closeLabel: string;
  };
  readiness: {
    dialogTitle: string;
    disclaimer: string;
    staleNotice: string;
    runAgain: string;
    jumpToField: string;
    confirmManual: string;
    confirmedLabel: string;
    counts: {
      passed: string;
      needsReview: string;
      failed: string;
      notChecked: string;
    };
    evidenceLabel: string;
    remediationLabel: string;
    close: string;
  };
  months: readonly [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ];
}

export const MESSAGES: Record<Lang, LocalizedMessages> = {
  id: {
    meta: {
      entryTitle: "ATS Resume Builder",
      studioTitle: "Studio ATS Resume Builder",
    },
    language: {
      selectorLabel: "Bahasa dokumen dan antarmuka",
      idLabel: "",
      enLabel: "",
      idAriaLabel: "Bahasa Indonesia",
      enAriaLabel: "English",
      switchHint: "Mengubah label dan judul standar, bukan isi tulisan Anda.",
    },
    entry: {
      title: "ATS Resume Builder",
      subtitle:
        "Susun CV terstruktur yang mudah dibaca perekrut dan sistem ATS. Semua data disimpan hanya di browser Anda, tidak dikirim ke manapun.",
      selectModelLabel: "Kamu adalah seorang?",
      startButton: "Mulai",
      backToHome: "Kembali ke beranda",
      existingDraftTitle: "Draft CV tersimpan ditemukan",
      existingDraftBody:
        "Anda memiliki draft lokal di browser ini. Lanjutkan pengeditan atau mulai draft baru.",
      continueDraft: "Lanjutkan draft",
      startNewDraft: "Mulai baru",
      replaceConfirmTitle: "Ganti draft yang ada?",
      replaceConfirmBody:
        "Memulai draft baru akan menghapus draft yang tersimpan di browser ini secara permanen.",
      replaceConfirmAction: "Hapus dan mulai baru",
      cancel: "Batal",
      storageNoticeTitle: "Penyimpanan lokal dan privasi",
      storageNotice:
        "Data CV disimpan di browser ini maksimal 30 hari sejak draft dibuat, bukan sejak edit terakhir. Draft kedaluwarsa dihapus saat builder aktif atau dibuka kembali. Data tidak dikirim ke server. Menghapus data browser, mode privat, atau berpindah perangkat dapat menghilangkan draft. Unduh salinan sebelum kedaluwarsa.",
      corruptDraftTitle: "Draft tersimpan tidak dapat dibaca",
      corruptDraftBody:
        "Format draft di browser rusak atau menggunakan versi skema yang tidak didukung. Reset draft secara manual untuk memulai ulang.",
      resetDraftAction: "Reset draft",
      expiredNotice:
        "Draft sebelumnya telah kedaluwarsa (batas 30 hari) dan telah dihapus dari browser.",
    },
    careerModels: {
      "fresh-graduate": {
        name: "Fresh Graduate",
        headline: "Saya baru memulai karier",
        focus: "Pendidikan, magang, proyek, keahlian, organisasi.",
      },
      "experienced-professional": {
        name: "Experienced Professional",
        headline: "Saya sudah memiliki pengalaman kerja",
        focus: "Pengalaman kerja, kontribusi, keahlian, proyek.",
      },
      "senior-specialist": {
        name: "Senior / Specialist",
        headline: "Saya memiliki keahlian mendalam",
        focus: "Kompetensi inti, pengalaman kerja, pencapaian pilihan.",
      },
      "manager-executive": {
        name: "Manager / Executive",
        headline: "Saya memimpin tim atau arah bisnis",
        focus: "Kompetensi kepemimpinan, pengalaman profesional, dampak strategis.",
      },
    },
    headings: {
      contactInformation: "Informasi Kontak",
      professionalSummary: "Ringkasan Profesional",
      executiveSummary: "Ringkasan Eksekutif",
      education: "Pendidikan",
      internshipExperience: "Pengalaman Magang",
      workExperience: "Pengalaman Kerja",
      professionalExperience: "Pengalaman Profesional",
      selectedProjects: "Proyek Pilihan",
      skills: "Keahlian",
      organizationalExperience: "Pengalaman Organisasi",
      certifications: "Sertifikasi",
      coreCompetencies: "Kompetensi Inti",
      leadershipCompetencies: "Kompetensi Kepemimpinan",
      selectedAchievements: "Pencapaian Pilihan",
      strategicAchievements: "Pencapaian Strategis",
    },
    studio: {
      backToEntry: "Kembali",
      savedLocally: "Tersimpan di browser",
      saving: "Menyimpan...",
      unsavedWarning: "Perubahan belum tersimpan ke browser",
      storageErrorTitle: "Penyimpanan browser gagal",
      storageErrorBody:
        "Perubahan tetap ada di memori halaman ini, tetapi gagal disimpan ke penyimpanan lokal. Anda tetap dapat mengekspor salinan sekarang.",
      expiryLabel: "Kedaluwarsa",
      expiryWarning24h:
        "Draft ini akan kedaluwarsa kurang dari 24 jam lagi. Ekspor salinan .md atau .pdf segera.",
      multiTabTitle: "Konflik penyimpanan antar tab",
      multiTabBody:
        "Draft ini diperbarui di tab lain. Penyimpanan otomatis dijeda agar tidak saling menimpa.",
      reloadFromStorage: "Muat versi terbaru",
      keepCurrentDraft: "Pertahankan tab ini",
      checkCv: "Periksa CV",
      exportButton: "Ekspor",
      exportMarkdown: "Unduh Markdown (.md)",
      exportPdf: "Unduh PDF (.pdf)",
      printFallback: "Cetak browser (cadangan)",
      clearDraft: "Hapus draft",
      clearDraftTitle: "Hapus draft CV?",
      clearDraftBody:
        "Semua data CV yang tersimpan di browser ini akan dihapus dan tidak dapat dikembalikan.",
      clearDraftConfirm: "Hapus draft",
      editorTab: "Editor",
      previewTab: "Pratinjau",
      modelSwitchWarning:
        "Data pada bagian yang tidak aktif di model ini tetap tersimpan di draft, tetapi tidak akan muncul pada pratinjau maupun hasil ekspor.",
      hideSection: "Sembunyikan bagian",
      showSection: "Tampilkan bagian",
      hiddenBadge: "Disembunyikan",
      optionalBadge: "Opsional",
      recommendedBadge: "Disarankan",
      chronologicalHint: "Diurutkan otomatis dari terbaru berdasarkan tanggal.",
      addEntry: "Tambah entri",
      removeEntry: "Hapus entri",
      moveUp: "Pindah ke atas",
      moveDown: "Pindah ke bawah",
      confirmDeleteTitle: "Hapus entri ini?",
      confirmDeleteBody:
        "Entri ini berisi data yang sudah Anda ketik. Yakin ingin menghapusnya?",
      confirmDeleteAction: "Hapus",
      documentSettingsTitle: "Pengaturan Dokumen",
      targetJdTitle: "Deskripsi Lowongan (Opsional)",
      addBullet: "Tambah butir",
      addItem: "Tambah item",
      addProjectRef: "Tambah referensi proyek",
      present: "Sekarang",
      gpaLabel: "IPK",
      courseworkLabel: "Mata kuliah relevan",
      toolsLabel: "Alat & teknologi",
      projectsLabel: "Proyek terkait",
      credentialIdLabel: "ID Kredensial",
      noEntriesYet: "Belum ada entri. Klik tombol di bawah untuk menambahkan.",
      emptyPreviewTitle: "Pratinjau CV akan muncul di sini",
      emptyPreviewBody:
        "Mulai isi informasi kontak atau bagian lainnya di panel editor untuk melihat hasil dokumen PDF secara langsung.",
      previewUpdating: "Memperbarui pratinjau PDF...",
      previewErrorTitle: "Gagal memuat pratinjau PDF",
      previewErrorBody:
        "Pratinjau sebelumnya dipertahankan. Periksa pengaturan atau coba muat ulang pratinjau.",
      retryPreview: "Coba lagi",
      pageCountLabel: "Halaman",
      zoomFit: "Sesuaikan lebar",
      zoomIn: "Perbesar",
      zoomOut: "Perkecil",
      previewModeLabel: "Pratinjau",
      previewModePdf: "PDF",
      previewModeCanonical: "Teks Kanonis",
      previewModeMarkdown: "Markdown",
      exportIncompleteTitle: "Beberapa kriteria kesiapan belum terpenuhi",
      exportIncompleteBody:
        "CV tetap dapat diekspor sekarang, atau Anda dapat meninjau laporan kesiapan terlebih dahulu.",
      exportAnyway: "Tetap ekspor",
      reviewIssuesFirst: "Tinjau laporan",
      exportFailedTitle: "Ekspor gagal",
      exportFailedBody:
        "Dokumen gagal dibuat. Pastikan font dokumen tersedia dan coba lagi.",
      retryExport: "Coba ekspor lagi",
      stalePdfBlocked:
        "Pratinjau PDF terbaru gagal dibuat dengan font yang dipilih. Muat ulang pratinjau atau pilih font lain sebelum mengekspor PDF.",
      unknownFontTitle: "Font tersimpan tidak tersedia",
      unknownFontBody:
        "Font dokumen yang tersimpan pada draft tidak tersedia di daftar saat ini. Isi CV Anda tetap aman. Ganti ke Arimo (default)?",
      confirmFallbackArimo: "Gunakan Arimo",
    },
    fontSelector: {
      label: "Font dokumen",
      searchPlaceholder: "Cari nama font atau referensi (mis. Arial, Calibri)...",
      searchAriaLabel: "Cari font dokumen",
      filterAll: "Semua",
      filterSans: "Sans-serif",
      filterSerif: "Serif",
      emptyResults: "Tidak ada font yang cocok dengan pencarian Anda.",
      loadingSpecimen: "Memuat contoh...",
      loadingFont: "Memuat font dokumen...",
      loadError: "Gagal memuat berkas font. Pratinjau sebelumnya dipertahankan.",
      defaultBadge: "Default",
      referencePrefix: "Mirip",
      closeSelector: "Tutup pemilih font",
      selectFontAriaPrefix: "Pilih font",
    },
    guidance: {
      triggerAriaPrefix: "Panduan untuk",
      descriptionLabel: "Tujuan",
      tipLabel: "Tips",
      goodExampleLabel: "Disarankan",
      badExampleLabel: "Tidak disarankan",
      closeLabel: "Tutup",
    },
    readiness: {
      dialogTitle: "Laporan Kesiapan ATS (16 Kriteria)",
      disclaimer:
        "Laporan ini adalah pemeriksaan mandiri berbasis aturan lokal, bukan simulasi ATS komersial dan tidak menjamin hasil lamaran.",
      staleNotice:
        "Konten CV berubah sejak pemeriksaan terakhir. Jalankan pemeriksaan ulang untuk hasil terbaru.",
      runAgain: "Periksa ulang",
      jumpToField: "Buka bagian",
      confirmManual: "Tandai sudah ditinjau",
      confirmedLabel: "Sudah dikonfirmasi",
      counts: {
        passed: "Terpenuhi",
        needsReview: "Perlu ditinjau",
        failed: "Belum terpenuhi",
        notChecked: "Belum diperiksa",
      },
      evidenceLabel: "Temuan",
      remediationLabel: "Saran perbaikan",
      close: "Tutup",
    },
    months: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "Mei",
      "Jun",
      "Jul",
      "Agu",
      "Sep",
      "Okt",
      "Nov",
      "Des",
    ],
  },
  en: {
    meta: {
      entryTitle: "ATS Resume Builder",
      studioTitle: "ATS Resume Builder Studio",
    },
    language: {
      selectorLabel: "Document and interface language",
      idLabel: "",
      enLabel: "",
      idAriaLabel: "Indonesian (ID)",
      enAriaLabel: "English (EN)",
      switchHint: "Changes UI labels and standard headings, not your entered text.",
    },
    entry: {
      title: "ATS Resume Builder",
      subtitle:
        "Build a structured, readable resume tailored to your career stage. All data stays local in your browser.",
      selectModelLabel: "Choose the career model that best fits your background",
      startButton: "Start",
      backToHome: "Back to home",
      existingDraftTitle: "Saved resume draft found",
      existingDraftBody:
        "You have a local draft in this browser. Continue editing or start a new draft.",
      continueDraft: "Continue draft",
      startNewDraft: "Start new",
      replaceConfirmTitle: "Replace existing draft?",
      replaceConfirmBody:
        "Starting a new draft permanently deletes the draft currently stored in this browser.",
      replaceConfirmAction: "Replace and start new",
      cancel: "Cancel",
      storageNoticeTitle: "Local storage and privacy",
      storageNotice:
        "Your resume is stored in this browser for up to 30 days from draft creation, not the last edit. Expired drafts are removed when the builder is active or reopened. Resume data is not sent to a server. Clearing browser data, private browsing or changing devices may lose your draft. Export a copy before expiry.",
      corruptDraftTitle: "Saved draft could not be read",
      corruptDraftBody:
        "The stored draft is corrupted or uses an unsupported schema version. Reset it explicitly to start fresh.",
      resetDraftAction: "Reset draft",
      expiredNotice:
        "Your previous draft expired after 30 days and has been removed from this browser.",
    },
    careerModels: {
      "fresh-graduate": {
        name: "Fresh Graduate",
        headline: "I'm starting my career",
        focus: "Education, internships, projects, skills, organizations.",
      },
      "experienced-professional": {
        name: "Experienced Professional",
        headline: "I have professional experience",
        focus: "Work experience, contributions, skills, selected projects.",
      },
      "senior-specialist": {
        name: "Senior / Specialist",
        headline: "I bring deep expertise",
        focus: "Core competencies, work experience, selected achievements.",
      },
      "manager-executive": {
        name: "Manager / Executive",
        headline: "I lead teams or business direction",
        focus: "Leadership competencies, professional experience, strategic impact.",
      },
    },
    headings: {
      contactInformation: "Contact Information",
      professionalSummary: "Professional Summary",
      executiveSummary: "Executive Summary",
      education: "Education",
      internshipExperience: "Internship Experience",
      workExperience: "Work Experience",
      professionalExperience: "Professional Experience",
      selectedProjects: "Selected Projects",
      skills: "Skills",
      organizationalExperience: "Organizational Experience",
      certifications: "Certifications",
      coreCompetencies: "Core Competencies",
      leadershipCompetencies: "Leadership Competencies",
      selectedAchievements: "Selected Achievements",
      strategicAchievements: "Strategic Achievements",
    },
    studio: {
      backToEntry: "Back",
      savedLocally: "Saved locally",
      saving: "Saving...",
      unsavedWarning: "Changes are not saved to browser storage",
      storageErrorTitle: "Browser storage error",
      storageErrorBody:
        "Your current edits remain in memory, but could not be saved locally. You can still export a copy now.",
      expiryLabel: "Expires",
      expiryWarning24h:
        "This draft expires in less than 24 hours. Export a .md or .pdf copy soon.",
      multiTabTitle: "Multi-tab storage conflict",
      multiTabBody:
        "This draft was updated in another tab. Autosave is paused until you reload or choose to keep this version.",
      reloadFromStorage: "Reload latest",
      keepCurrentDraft: "Keep this tab",
      checkCv: "Check CV",
      exportButton: "Export",
      exportMarkdown: "Download Markdown (.md)",
      exportPdf: "Download PDF (.pdf)",
      printFallback: "Browser print (fallback)",
      clearDraft: "Clear draft",
      clearDraftTitle: "Clear resume draft?",
      clearDraftBody:
        "All resume data saved in this browser will be deleted and cannot be recovered.",
      clearDraftConfirm: "Clear draft",
      editorTab: "Editor",
      previewTab: "Preview",
      modelSwitchWarning:
        "Data from sections inactive in this model stays preserved in your draft, but will not appear in preview or exports.",
      hideSection: "Hide section",
      showSection: "Show section",
      hiddenBadge: "Hidden",
      optionalBadge: "Optional",
      recommendedBadge: "Recommended",
      chronologicalHint: "Automatically sorted newest-first by dates.",
      addEntry: "Add entry",
      removeEntry: "Remove entry",
      moveUp: "Move up",
      moveDown: "Move down",
      confirmDeleteTitle: "Delete this entry?",
      confirmDeleteBody:
        "This entry contains text you entered. Are you sure you want to delete it?",
      confirmDeleteAction: "Delete",
      documentSettingsTitle: "Document Settings",
      targetJdTitle: "Target Job Description (Optional)",
      addBullet: "Add bullet",
      addItem: "Add item",
      addProjectRef: "Add project reference",
      present: "Present",
      gpaLabel: "GPA",
      courseworkLabel: "Relevant coursework",
      toolsLabel: "Tools & technologies",
      projectsLabel: "Related projects",
      credentialIdLabel: "Credential ID",
      noEntriesYet: "No entries yet. Use the button below to add one.",
      emptyPreviewTitle: "Live PDF preview will appear here",
      emptyPreviewBody:
        "Start filling in your contact details or sections on the left to generate a paginated PDF preview.",
      previewUpdating: "Updating PDF preview...",
      previewErrorTitle: "PDF preview failed",
      previewErrorBody:
        "Your last successful preview is preserved. Check document settings or retry.",
      retryPreview: "Retry",
      pageCountLabel: "Pages",
      zoomFit: "Fit width",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      previewModeLabel: "Preview",
      previewModePdf: "PDF",
      previewModeCanonical: "Canonical Text",
      previewModeMarkdown: "Markdown",
      exportIncompleteTitle: "Some readiness checks are incomplete",
      exportIncompleteBody:
        "You can still export your resume now, or review the readiness report first.",
      exportAnyway: "Export anyway",
      reviewIssuesFirst: "Review report",
      exportFailedTitle: "Export failed",
      exportFailedBody:
        "The document could not be generated. Verify the selected font assets and try again.",
      retryExport: "Retry export",
      stalePdfBlocked:
        "The latest PDF could not be generated with the selected font. Retry preview or choose another font before exporting PDF.",
      unknownFontTitle: "Saved font unavailable",
      unknownFontBody:
        "The document font saved in your draft is not available in the current registry. Your resume content is safe. Switch to Arimo (default)?",
      confirmFallbackArimo: "Use Arimo",
    },
    fontSelector: {
      label: "Document font",
      searchPlaceholder: "Search font name or reference (e.g. Arial, Calibri)...",
      searchAriaLabel: "Search document font",
      filterAll: "All",
      filterSans: "Sans-serif",
      filterSerif: "Serif",
      emptyResults: "No fonts match your search.",
      loadingSpecimen: "Loading sample...",
      loadingFont: "Loading document font...",
      loadError: "Failed to load font files. Previous preview preserved.",
      defaultBadge: "Default",
      referencePrefix: "Similar to",
      closeSelector: "Close font selector",
      selectFontAriaPrefix: "Select font",
    },
    guidance: {
      triggerAriaPrefix: "Guidance for",
      descriptionLabel: "Purpose",
      tipLabel: "Tip",
      goodExampleLabel: "Good example",
      badExampleLabel: "Bad example",
      closeLabel: "Close guidance",
    },
    readiness: {
      dialogTitle: "ATS Readiness Report (16 Criteria)",
      disclaimer:
        "This report is a local rule-based self-review, not a commercial ATS simulation, and does not guarantee hiring outcomes.",
      staleNotice:
        "Resume content changed since the last check. Run the check again for up-to-date results.",
      runAgain: "Re-run checks",
      jumpToField: "Go to section",
      confirmManual: "Mark reviewed",
      confirmedLabel: "Confirmed",
      counts: {
        passed: "Passed",
        needsReview: "Needs review",
        failed: "Failed",
        notChecked: "Not checked",
      },
      evidenceLabel: "Evidence",
      remediationLabel: "Suggested action",
      close: "Close",
    },
    months: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
  },
};

export function getMessages(lang: Lang): LocalizedMessages {
  return MESSAGES[lang];
}

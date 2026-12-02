import type { Lang } from "../domain/resume.types";

export const FIELD_GUIDANCE_KEYS = [
  "fullName",
  "professionalTitle",
  "email",
  "phone",
  "location",
  "linkedin",
  "website",
  "portfolio",
  "url",
  "companyName",
  "institution",
  "organizationName",
  "jobTitle",
  "role",
  "degree",
  "fieldOfStudy",
  "name",
  "issuer",
  "title",
  "category",
  "credentialId",
  "startDate",
  "endDate",
  "issueDate",
  "expiryDate",
  "isCurrent",
  "gpa",
  "gpaScale",
  "responsibilities",
  "achievements",
  "description",
  "academicAchievements",
  "relevantCoursework",
  "toolsAndTechnologies",
  "items",
  "coreCompetencies",
  "leadershipCompetencies",
  "summary.fresh-graduate",
  "summary.experienced-professional",
  "summary.senior-specialist",
  "summary.manager-executive",
  "font",
  "paper",
  "bodySize",
  "nameSize",
  "headingSize",
  "marginMm",
  "lineHeight",
  "targetJobDescription",
  "hiddenSections",
  "careerLevel",
  "language",
] as const;

export type FieldGuidanceKey = (typeof FIELD_GUIDANCE_KEYS)[number];

export interface FieldGuidanceEntry {
  label: string;
  description: string;
  tip: string;
  goodExample: string;
  goodReason: string;
  badExample: string;
  badReason: string;
}

export const FIELD_GUIDANCE_REGISTRY: Record<
  Lang,
  Record<FieldGuidanceKey, FieldGuidanceEntry>
> = {
  id: {
    fullName: {
      label: "Nama lengkap",
      description:
        "Nama lengkap yang membantu pembaca memahami informasi terkait secara tepat. Identitas mudah dikenali.",
      tip: "Gunakan nama profesional.",
      goodExample: "Alex Morgan",
      goodReason: "Identitas mudah dikenali.",
      badExample: "xX_Alex99_Xx",
      badReason: "Alias mengaburkan identitas.",
    },
    professionalTitle: {
      label: "Jabatan profesional",
      description:
        "Jabatan profesional yang membantu pembaca memahami informasi terkait secara tepat. Jabatan spesifik.",
      tip: "Gunakan jabatan yang sesuai fakta dan umum.",
      goodExample: "Product Designer",
      goodReason: "Jabatan spesifik.",
      badExample: "Creative Ninja",
      badReason: "Profesi tidak jelas.",
    },
    email: {
      label: "Email",
      description:
        "Email yang membantu pembaca memahami informasi terkait secara tepat. Format contoh valid.",
      tip: "Gunakan alamat profesional yang aktif.",
      goodExample: "alex@example.com",
      goodReason: "Format contoh valid.",
      badExample: "alex@",
      badReason: "Alamat tidak lengkap.",
    },
    phone: {
      label: "Nomor telepon",
      description:
        "Nomor telepon yang membantu pembaca memahami informasi terkait secara tepat. Format wajar.",
      tip: "Sertakan kode negara bila relevan.",
      goodExample: "+62 812 3456 7890",
      goodReason: "Format wajar.",
      badExample: "123",
      badReason: "Terlalu pendek.",
    },
    location: {
      label: "Lokasi",
      description:
        "Lokasi yang membantu pembaca memahami informasi terkait secara tepat. Lokasi relevan.",
      tip: "Kota dan negara cukup.",
      goodExample: "Jakarta, Indonesia",
      goodReason: "Lokasi relevan.",
      badExample: "Alamat rumah lengkap",
      badReason: "Detail pribadi tidak perlu.",
    },
    linkedin: {
      label: "LinkedIn",
      description:
        "LinkedIn yang membantu pembaca memahami informasi terkait secara tepat. Format URL contoh aman.",
      tip: "Gunakan tautan HTTPS publik yang relevan dan aktif.",
      goodExample: "https://www.linkedin.com/in/example",
      goodReason: "Format URL contoh aman.",
      badExample: "javascript:alert(1)",
      badReason: "Protokol tidak aman.",
    },
    website: {
      label: "Situs web",
      description:
        "Situs web yang membantu pembaca memahami informasi terkait secara tepat. Format URL contoh aman.",
      tip: "Gunakan tautan HTTPS publik yang relevan dan aktif.",
      goodExample: "https://example.com",
      goodReason: "Format URL contoh aman.",
      badExample: "javascript:alert(1)",
      badReason: "Protokol tidak aman.",
    },
    portfolio: {
      label: "Portofolio",
      description:
        "Portofolio yang membantu pembaca memahami informasi terkait secara tepat. Format URL contoh aman.",
      tip: "Gunakan tautan HTTPS publik yang relevan dan aktif.",
      goodExample: "https://example.com/portfolio",
      goodReason: "Format URL contoh aman.",
      badExample: "javascript:alert(1)",
      badReason: "Protokol tidak aman.",
    },
    url: {
      label: "Tautan referensi",
      description:
        "Tautan referensi yang membantu pembaca memahami informasi terkait secara tepat. Format URL contoh aman.",
      tip: "Gunakan tautan HTTPS publik yang relevan dan aktif.",
      goodExample: "https://example.com/project",
      goodReason: "Format URL contoh aman.",
      badExample: "javascript:alert(1)",
      badReason: "Protokol tidak aman.",
    },
    companyName: {
      label: "Perusahaan",
      description:
        "Perusahaan yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Example Studio",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Suatu perusahaan",
      badReason: "Kabur atau tidak sesuai.",
    },
    institution: {
      label: "Institusi",
      description:
        "Institusi yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Universitas Contoh",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Sekolah saya",
      badReason: "Kabur atau tidak sesuai.",
    },
    organizationName: {
      label: "Organisasi",
      description:
        "Organisasi yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Himpunan Mahasiswa Desain",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Suatu klub",
      badReason: "Kabur atau tidak sesuai.",
    },
    jobTitle: {
      label: "Jabatan",
      description:
        "Jabatan yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Analis Keuangan",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Staf yang mengerjakan semuanya",
      badReason: "Kabur atau tidak sesuai.",
    },
    role: {
      label: "Peran",
      description:
        "Peran yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Koordinator Proyek",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Orang",
      badReason: "Kabur atau tidak sesuai.",
    },
    degree: {
      label: "Gelar",
      description:
        "Gelar yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Sarjana Sains",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Kuliah",
      badReason: "Kabur atau tidak sesuai.",
    },
    fieldOfStudy: {
      label: "Bidang studi",
      description:
        "Bidang studi yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Sistem Informasi",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Macam-macam",
      badReason: "Kabur atau tidak sesuai.",
    },
    name: {
      label: "Nama proyek atau sertifikasi",
      description:
        "Nama proyek atau sertifikasi yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Dasbor Inventaris",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Sesuatu",
      badReason: "Kabur atau tidak sesuai.",
    },
    issuer: {
      label: "Penerbit",
      description:
        "Penerbit yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Lembaga Pelatihan Contoh",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Internet",
      badReason: "Kabur atau tidak sesuai.",
    },
    title: {
      label: "Judul pencapaian",
      description:
        "Judul pencapaian yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Mengurangi waktu pemrosesan",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Sukses besar",
      badReason: "Kabur atau tidak sesuai.",
    },
    category: {
      label: "Kategori keahlian",
      description:
        "Kategori keahlian yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "Analisis Data",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Macam-macam",
      badReason: "Kabur atau tidak sesuai.",
    },
    credentialId: {
      label: "ID kredensial",
      description:
        "ID kredensial yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan dapat dikenali.",
      tip: "Gunakan nama atau sebutan spesifik sesuai fakta.",
      goodExample: "CERT-2025-001",
      goodReason: "Spesifik dan dapat dikenali.",
      badExample: "Kata sandi saya",
      badReason: "Kabur atau tidak sesuai.",
    },
    startDate: {
      label: "Tanggal mulai",
      description:
        "Tanggal mulai yang membantu pembaca memahami informasi terkait secara tepat. Format tanggal valid dan konsisten.",
      tip: "Isi tahun/bulan sesuai fakta; kosongkan tanggal opsional yang tidak diketahui.",
      goodExample: "2022-01",
      goodReason: "Format tanggal valid dan konsisten.",
      badExample: "kapan-kapan",
      badReason: "Tanggal tidak valid atau ambigu.",
    },
    endDate: {
      label: "Tanggal selesai",
      description:
        "Tanggal selesai yang membantu pembaca memahami informasi terkait secara tepat. Format tanggal valid dan konsisten.",
      tip: "Isi tahun/bulan sesuai fakta; kosongkan tanggal opsional yang tidak diketahui.",
      goodExample: "2024-06",
      goodReason: "Format tanggal valid dan konsisten.",
      badExample: "sebelum mulai",
      badReason: "Tanggal tidak valid atau ambigu.",
    },
    issueDate: {
      label: "Tanggal terbit",
      description:
        "Tanggal terbit yang membantu pembaca memahami informasi terkait secara tepat. Format tanggal valid dan konsisten.",
      tip: "Isi tahun/bulan sesuai fakta; kosongkan tanggal opsional yang tidak diketahui.",
      goodExample: "2025-03",
      goodReason: "Format tanggal valid dan konsisten.",
      badExample: "tidak tahu",
      badReason: "Tanggal tidak valid atau ambigu.",
    },
    expiryDate: {
      label: "Tanggal kedaluwarsa",
      description:
        "Tanggal kedaluwarsa yang membantu pembaca memahami informasi terkait secara tepat. Format tanggal valid dan konsisten.",
      tip: "Isi tahun/bulan sesuai fakta; kosongkan tanggal opsional yang tidak diketahui.",
      goodExample: "2028-03",
      goodReason: "Format tanggal valid dan konsisten.",
      badExample: "2020-99",
      badReason: "Tanggal tidak valid atau ambigu.",
    },
    isCurrent: {
      label: "Masih berlangsung",
      description:
        "Masih berlangsung yang membantu pembaca memahami informasi terkait secara tepat. Linimasa akurat.",
      tip: "Aktifkan hanya jika masih berlangsung; kosongkan tanggal akhir.",
      goodExample: "Ya untuk peran aktif",
      goodReason: "Linimasa akurat.",
      badExample: "Ya untuk peran selesai",
      badReason: "Status tidak sesuai fakta.",
    },
    gpa: {
      label: "IPK",
      description:
        "IPK yang membantu pembaca memahami informasi terkait secara tepat. Nilai wajar.",
      tip: "Gunakan IPK dan skala resmi; kosongkan jika tidak tersedia.",
      goodExample: "3.65",
      goodReason: "Nilai wajar.",
      badExample: "4.8 (skala 4)",
      badReason: "Di luar rentang valid.",
    },
    gpaScale: {
      label: "Skala IPK",
      description:
        "Skala IPK yang membantu pembaca memahami informasi terkait secara tepat. Nilai wajar.",
      tip: "Gunakan IPK dan skala resmi; kosongkan jika tidak tersedia.",
      goodExample: "4.0",
      goodReason: "Nilai wajar.",
      badExample: "0",
      badReason: "Di luar rentang valid.",
    },
    responsibilities: {
      label: "Tanggung jawab",
      description:
        "Tanggung jawab yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan bermakna bagi recruiter.",
      tip: "Gunakan bukti atau istilah konkret, relevan, dan sesuai fakta; ukur hanya jika ada bukti.",
      goodExample: "Menganalisis laporan pengeluaran bulanan",
      goodReason: "Spesifik dan bermakna bagi recruiter.",
      badExample: "Mengerjakan urusan kantor",
      badReason: "Generik dan tanpa bukti.",
    },
    achievements: {
      label: "Butir pencapaian",
      description:
        "Butir pencapaian yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan bermakna bagi recruiter.",
      tip: "Gunakan bukti atau istilah konkret, relevan, dan sesuai fakta; ukur hanya jika ada bukti.",
      goodExample: "Mengurangi waktu penyusunan laporan sebesar 20%",
      goodReason: "Spesifik dan bermakna bagi recruiter.",
      badExample: "Bekerja dengan sangat baik",
      badReason: "Generik dan tanpa bukti.",
    },
    description: {
      label: "Deskripsi",
      description:
        "Deskripsi yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan bermakna bagi recruiter.",
      tip: "Gunakan bukti atau istilah konkret, relevan, dan sesuai fakta; ukur hanya jika ada bukti.",
      goodExample: "Membangun dasbor untuk menggabungkan catatan inventaris",
      goodReason: "Spesifik dan bermakna bagi recruiter.",
      badExample: "Proyek luar biasa",
      badReason: "Generik dan tanpa bukti.",
    },
    academicAchievements: {
      label: "Pencapaian akademik",
      description:
        "Pencapaian akademik yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan bermakna bagi recruiter.",
      tip: "Gunakan bukti atau istilah konkret, relevan, dan sesuai fakta; ukur hanya jika ada bukti.",
      goodExample: "Meraih penghargaan riset fakultas, 2025",
      goodReason: "Spesifik dan bermakna bagi recruiter.",
      badExample: "Mahasiswa terbaik sepanjang masa",
      badReason: "Generik dan tanpa bukti.",
    },
    relevantCoursework: {
      label: "Mata kuliah relevan",
      description:
        "Mata kuliah relevan yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan bermakna bagi recruiter.",
      tip: "Gunakan bukti atau istilah konkret, relevan, dan sesuai fakta; ukur hanya jika ada bukti.",
      goodExample: "Sistem Basis Data",
      goodReason: "Spesifik dan bermakna bagi recruiter.",
      badExample: "Semua mata kuliah",
      badReason: "Generik dan tanpa bukti.",
    },
    toolsAndTechnologies: {
      label: "Alat atau teknologi",
      description:
        "Alat atau teknologi yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan bermakna bagi recruiter.",
      tip: "Gunakan bukti atau istilah konkret, relevan, dan sesuai fakta; ukur hanya jika ada bukti.",
      goodExample: "Microsoft Excel",
      goodReason: "Spesifik dan bermakna bagi recruiter.",
      badExample: "Semua perangkat lunak",
      badReason: "Generik dan tanpa bukti.",
    },
    items: {
      label: "Keahlian",
      description:
        "Keahlian yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan bermakna bagi recruiter.",
      tip: "Gunakan bukti atau istilah konkret, relevan, dan sesuai fakta; ukur hanya jika ada bukti.",
      goodExample: "Pemodelan keuangan",
      goodReason: "Spesifik dan bermakna bagi recruiter.",
      badExample: "Segalanya",
      badReason: "Generik dan tanpa bukti.",
    },
    coreCompetencies: {
      label: "Kompetensi inti",
      description:
        "Kompetensi inti yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan bermakna bagi recruiter.",
      tip: "Gunakan bukti atau istilah konkret, relevan, dan sesuai fakta; ukur hanya jika ada bukti.",
      goodExample: "Penilaian risiko",
      goodReason: "Spesifik dan bermakna bagi recruiter.",
      badExample: "Ahli segala hal",
      badReason: "Generik dan tanpa bukti.",
    },
    leadershipCompetencies: {
      label: "Kompetensi kepemimpinan",
      description:
        "Kompetensi kepemimpinan yang membantu pembaca memahami informasi terkait secara tepat. Spesifik dan bermakna bagi recruiter.",
      tip: "Gunakan bukti atau istilah konkret, relevan, dan sesuai fakta; ukur hanya jika ada bukti.",
      goodExample: "Kepemimpinan tim lintas fungsi",
      goodReason: "Spesifik dan bermakna bagi recruiter.",
      badExample: "Pemimpin sejak lahir",
      badReason: "Generik dan tanpa bukti.",
    },
    "summary.fresh-graduate": {
      label: "Ringkasan profesional",
      description:
        "Ringkasan profesional yang membantu pembaca memahami informasi terkait secara tepat. Menyampaikan bukti karier relevan.",
      tip: "Pendidikan + keahlian + pengalaman praktis + arah karier.",
      goodExample:
        "Lulusan Sistem Informasi dengan pengalaman magang dalam pelaporan data. Menguasai SQL dan Excel.",
      goodReason: "Menyampaikan bukti karier relevan.",
      badExample: "Saya membutuhkan pekerjaan apa saja.",
      badReason: "Klaim kabur tanpa bukti berguna.",
    },
    "summary.experienced-professional": {
      label: "Ringkasan profesional",
      description:
        "Ringkasan profesional yang membantu pembaca memahami informasi terkait secara tepat. Menyampaikan bukti karier relevan.",
      tip: "Jabatan + pengalaman + keahlian + kontribusi.",
      goodExample:
        "Desainer produk dengan tiga tahun pengalaman meningkatkan onboarding melalui riset dan prototipe.",
      goodReason: "Menyampaikan bukti karier relevan.",
      badExample: "Pekerja keras dan termotivasi.",
      badReason: "Klaim kabur tanpa bukti berguna.",
    },
    "summary.senior-specialist": {
      label: "Ringkasan profesional",
      description:
        "Ringkasan profesional yang membantu pembaca memahami informasi terkait secara tepat. Menyampaikan bukti karier relevan.",
      tip: "Spesialisasi + domain + bukti + dampak.",
      goodExample:
        "Spesialis keamanan yang berfokus pada penilaian risiko cloud dan remediasi sistem enterprise.",
      goodReason: "Menyampaikan bukti karier relevan.",
      badExample: "Ahli dalam segala hal.",
      badReason: "Klaim kabur tanpa bukti berguna.",
    },
    "summary.manager-executive": {
      label: "Ringkasan eksekutif",
      description:
        "Ringkasan eksekutif yang membantu pembaca memahami informasi terkait secara tepat. Menyampaikan bukti karier relevan.",
      tip: "Peran pemimpin + cakupan + strategi + dampak.",
      goodExample:
        "Manajer operasional yang memimpin tim 12 orang dan meningkatkan layanan melalui perancangan ulang proses.",
      goodReason: "Menyampaikan bukti karier relevan.",
      badExample: "Pemimpin visioner dengan bakat tak tertandingi.",
      badReason: "Klaim kabur tanpa bukti berguna.",
    },
    font: {
      label: "Font dokumen",
      description:
        "Pilih karakter visual CV tanpa mengubah isi. Semua model memakai pilihan yang sama; Arimo adalah default.",
      tip: "Cari nama font atau referensinya, gunakan filter Serif/Sans-serif, periksa keterbacaan dan jumlah halaman pada preview.",
      goodExample: "Arimo",
      goodReason: "Netral, jelas, alternatif Arial.",
      badExample: "Font dekoratif",
      badReason:
        "Bentuk huruf sulit dibaca. Pilihan kurasi bukan jaminan lolos ATS.",
    },
    paper: {
      label: "Ukuran kertas",
      description:
        "Ukuran kertas yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Sesuaikan persyaratan lamaran.",
      goodExample: "A4",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "Kertas khusus terlalu besar",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
    bodySize: {
      label: "Ukuran teks isi",
      description:
        "Ukuran teks isi yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Pertahankan isi 10 sampai 12 pt.",
      goodExample: "11 pt",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "6 pt",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
    nameSize: {
      label: "Ukuran nama",
      description:
        "Ukuran nama yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Pertahankan nama 18 sampai 24 pt.",
      goodExample: "22 pt",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "60 pt",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
    headingSize: {
      label: "Ukuran judul",
      description:
        "Ukuran judul yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Pertahankan judul 12 sampai 14 pt.",
      goodExample: "12 pt",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "5 pt",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
    marginMm: {
      label: "Margin",
      description:
        "Margin yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Pertahankan margin 15 sampai 25 mm.",
      goodExample: "19 mm",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "0 mm",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
    lineHeight: {
      label: "Jarak baris",
      description:
        "Jarak baris yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Pertahankan jarak baris 1 sampai 1.2.",
      goodExample: "1.15",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "0.5",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
    targetJobDescription: {
      label: "Deskripsi lowongan",
      description:
        "Deskripsi lowongan yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Tempel teks lowongan relevan; hapus informasi pribadi.",
      goodExample: "Menganalisis data penjualan; menyusun laporan bulanan",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "Tolong rekrut saya",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
    hiddenSections: {
      label: "Visibilitas bagian",
      description:
        "Visibilitas bagian yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Sembunyikan hanya bagian opsional yang tidak relevan.",
      goodExample: "Sembunyikan sertifikasi opsional yang kosong",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "Sembunyikan pengalaman relevan demi memanipulasi skor",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
    careerLevel: {
      label: "Model karier",
      description:
        "Model karier yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Pilih sesuai konteks karier nyata.",
      goodExample: "Fresh Graduate untuk lulusan baru",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "Executive untuk kandidat tanpa pengalaman kepemimpinan",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
    language: {
      label: "Bahasa",
      description:
        "Bahasa yang membantu pembaca memahami informasi terkait secara tepat. Sesuai tujuan dokumen atau alur.",
      tip: "Pilih bahasa label; isi tidak diterjemahkan.",
      goodExample: "ID untuk lowongan berbahasa Indonesia",
      goodReason: "Sesuai tujuan dokumen atau alur.",
      badExample: "EN dengan harapan isi diterjemahkan otomatis",
      badReason: "Mengurangi kejelasan atau tidak sesuai tujuan.",
    },
  },
  en: {
    fullName: {
      label: "Full name",
      description:
        "Provide the full name so the reader can understand the relevant information accurately. Recognizable identity.",
      tip: "Use your professional name.",
      goodExample: "Alex Morgan",
      goodReason: "Recognizable identity.",
      badExample: "xX_Alex99_Xx",
      badReason: "Alias obscures identity.",
    },
    professionalTitle: {
      label: "Professional title",
      description:
        "Provide the professional title so the reader can understand the relevant information accurately. Specific role.",
      tip: "Use a truthful, recognizable role.",
      goodExample: "Product Designer",
      goodReason: "Specific role.",
      badExample: "Creative Ninja",
      badReason: "Unclear occupation.",
    },
    email: {
      label: "Email",
      description:
        "Provide the email so the reader can understand the relevant information accurately. Valid illustrative format.",
      tip: "Use a reachable professional address.",
      goodExample: "alex@example.com",
      goodReason: "Valid illustrative format.",
      badExample: "alex@",
      badReason: "Incomplete address.",
    },
    phone: {
      label: "Phone",
      description:
        "Provide the phone so the reader can understand the relevant information accurately. Plausible format.",
      tip: "Include country code when relevant.",
      goodExample: "+62 812 3456 7890",
      goodReason: "Plausible format.",
      badExample: "123",
      badReason: "Too short to contact.",
    },
    location: {
      label: "Location",
      description:
        "Provide the location so the reader can understand the relevant information accurately. Relevant geography.",
      tip: "City and country are sufficient.",
      goodExample: "Jakarta, Indonesia",
      goodReason: "Relevant geography.",
      badExample: "Full home address",
      badReason: "Unnecessary private detail.",
    },
    linkedin: {
      label: "LinkedIn",
      description:
        "Provide the LinkedIn profile so the reader can understand the relevant information accurately. Safe illustrative URL format.",
      tip: "Use a relevant, working public HTTPS link.",
      goodExample: "https://www.linkedin.com/in/example",
      goodReason: "Safe illustrative URL format.",
      badExample: "javascript:alert(1)",
      badReason: "Unsafe protocol.",
    },
    website: {
      label: "Website",
      description:
        "Provide the website so the reader can understand the relevant information accurately. Safe illustrative URL format.",
      tip: "Use a relevant, working public HTTPS link.",
      goodExample: "https://example.com",
      goodReason: "Safe illustrative URL format.",
      badExample: "javascript:alert(1)",
      badReason: "Unsafe protocol.",
    },
    portfolio: {
      label: "Portfolio",
      description:
        "Provide the portfolio so the reader can understand the relevant information accurately. Safe illustrative URL format.",
      tip: "Use a relevant, working public HTTPS link.",
      goodExample: "https://example.com/portfolio",
      goodReason: "Safe illustrative URL format.",
      badExample: "javascript:alert(1)",
      badReason: "Unsafe protocol.",
    },
    url: {
      label: "Reference URL",
      description:
        "Provide the reference URL so the reader can understand the relevant information accurately. Safe illustrative URL format.",
      tip: "Use a relevant, working public HTTPS link.",
      goodExample: "https://example.com/project",
      goodReason: "Safe illustrative URL format.",
      badExample: "javascript:alert(1)",
      badReason: "Unsafe protocol.",
    },
    companyName: {
      label: "Company",
      description:
        "Provide the company so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Example Studio",
      goodReason: "Specific and identifiable.",
      badExample: "Some company",
      badReason: "Vague or inappropriate.",
    },
    institution: {
      label: "Institution",
      description:
        "Provide the institution so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Universitas Contoh",
      goodReason: "Specific and identifiable.",
      badExample: "My school",
      badReason: "Vague or inappropriate.",
    },
    organizationName: {
      label: "Organization",
      description:
        "Provide the organization so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Student Design Association",
      goodReason: "Specific and identifiable.",
      badExample: "Some club",
      badReason: "Vague or inappropriate.",
    },
    jobTitle: {
      label: "Job title",
      description:
        "Provide the job title so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Financial Analyst",
      goodReason: "Specific and identifiable.",
      badExample: "Staff doing everything",
      badReason: "Vague or inappropriate.",
    },
    role: {
      label: "Role",
      description:
        "Provide the role so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Project Coordinator",
      goodReason: "Specific and identifiable.",
      badExample: "Person",
      badReason: "Vague or inappropriate.",
    },
    degree: {
      label: "Degree",
      description:
        "Provide the degree so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Bachelor of Science",
      goodReason: "Specific and identifiable.",
      badExample: "College",
      badReason: "Vague or inappropriate.",
    },
    fieldOfStudy: {
      label: "Field of study",
      description:
        "Provide the field of study so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Information Systems",
      goodReason: "Specific and identifiable.",
      badExample: "Various things",
      badReason: "Vague or inappropriate.",
    },
    name: {
      label: "Project or certification name",
      description:
        "Provide the project or certification name so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Inventory Dashboard",
      goodReason: "Specific and identifiable.",
      badExample: "Something",
      badReason: "Vague or inappropriate.",
    },
    issuer: {
      label: "Issuer",
      description:
        "Provide the issuer so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Example Training Institute",
      goodReason: "Specific and identifiable.",
      badExample: "Internet",
      badReason: "Vague or inappropriate.",
    },
    title: {
      label: "Achievement title",
      description:
        "Provide the achievement title so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Reduced processing time",
      goodReason: "Specific and identifiable.",
      badExample: "Great success",
      badReason: "Vague or inappropriate.",
    },
    category: {
      label: "Skill category",
      description:
        "Provide the skill category so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "Data Analysis",
      goodReason: "Specific and identifiable.",
      badExample: "Stuff",
      badReason: "Vague or inappropriate.",
    },
    credentialId: {
      label: "Credential ID",
      description:
        "Provide the credential ID so the reader can understand the relevant information accurately. Specific and identifiable.",
      tip: "Use the specific, accurate name or designation.",
      goodExample: "CERT-2025-001",
      goodReason: "Specific and identifiable.",
      badExample: "My password",
      badReason: "Vague or inappropriate.",
    },
    startDate: {
      label: "Start date",
      description:
        "Provide the start date so the reader can understand the relevant information accurately. Consistent valid date format.",
      tip: "Enter the actual year/month; leave optional unknown dates blank.",
      goodExample: "2022-01",
      goodReason: "Consistent valid date format.",
      badExample: "sometime",
      badReason: "Invalid or ambiguous date.",
    },
    endDate: {
      label: "End date",
      description:
        "Provide the end date so the reader can understand the relevant information accurately. Consistent valid date format.",
      tip: "Enter the actual year/month; leave optional unknown dates blank.",
      goodExample: "2024-06",
      goodReason: "Consistent valid date format.",
      badExample: "before start",
      badReason: "Invalid or ambiguous date.",
    },
    issueDate: {
      label: "Issue date",
      description:
        "Provide the issue date so the reader can understand the relevant information accurately. Consistent valid date format.",
      tip: "Enter the actual year/month; leave optional unknown dates blank.",
      goodExample: "2025-03",
      goodReason: "Consistent valid date format.",
      badExample: "unknown",
      badReason: "Invalid or ambiguous date.",
    },
    expiryDate: {
      label: "Expiry date",
      description:
        "Provide the expiry date so the reader can understand the relevant information accurately. Consistent valid date format.",
      tip: "Enter the actual year/month; leave optional unknown dates blank.",
      goodExample: "2028-03",
      goodReason: "Consistent valid date format.",
      badExample: "2020-99",
      badReason: "Invalid or ambiguous date.",
    },
    isCurrent: {
      label: "Current role/study",
      description:
        "Provide the current role or study status so the reader can understand the relevant information accurately. Accurate timeline.",
      tip: "Enable only if genuinely ongoing; clear end date.",
      goodExample: "Enabled for an ongoing role",
      goodReason: "Accurate timeline.",
      badExample: "Enabled for an ended role",
      badReason: "Misrepresents status.",
    },
    gpa: {
      label: "GPA",
      description:
        "Provide the GPA so the reader can understand the relevant information accurately. Plausible official value.",
      tip: "Use official GPA and scale; omit if unavailable.",
      goodExample: "3.65",
      goodReason: "Plausible official value.",
      badExample: "4.8 (scale 4)",
      badReason: "Outside valid range.",
    },
    gpaScale: {
      label: "GPA scale",
      description:
        "Provide the GPA scale so the reader can understand the relevant information accurately. Plausible official value.",
      tip: "Use official GPA and scale; omit if unavailable.",
      goodExample: "4.0",
      goodReason: "Plausible official value.",
      badExample: "0",
      badReason: "Outside valid range.",
    },
    responsibilities: {
      label: "Responsibility",
      description:
        "Provide the responsibility so the reader can understand the relevant information accurately. Specific and meaningful to a recruiter.",
      tip: "Use concrete, truthful, relevant evidence or terminology; quantify only when supported.",
      goodExample: "Analyzed monthly expense reports",
      goodReason: "Specific and meaningful to a recruiter.",
      badExample: "Did office stuff",
      badReason: "Generic and unsupported.",
    },
    achievements: {
      label: "Achievement bullet",
      description:
        "Provide the achievement bullet so the reader can understand the relevant information accurately. Specific and meaningful to a recruiter.",
      tip: "Use concrete, truthful, relevant evidence or terminology; quantify only when supported.",
      goodExample: "Reduced report preparation time by 20%",
      goodReason: "Specific and meaningful to a recruiter.",
      badExample: "Did a great job",
      badReason: "Generic and unsupported.",
    },
    description: {
      label: "Description",
      description:
        "Provide the description so the reader can understand the relevant information accurately. Specific and meaningful to a recruiter.",
      tip: "Use concrete, truthful, relevant evidence or terminology; quantify only when supported.",
      goodExample: "Built a dashboard to consolidate inventory records",
      goodReason: "Specific and meaningful to a recruiter.",
      badExample: "Amazing project",
      badReason: "Generic and unsupported.",
    },
    academicAchievements: {
      label: "Academic achievement",
      description:
        "Provide the academic achievement so the reader can understand the relevant information accurately. Specific and meaningful to a recruiter.",
      tip: "Use concrete, truthful, relevant evidence or terminology; quantify only when supported.",
      goodExample: "Won faculty research award, 2025",
      goodReason: "Specific and meaningful to a recruiter.",
      badExample: "Best student ever",
      badReason: "Generic and unsupported.",
    },
    relevantCoursework: {
      label: "Relevant coursework",
      description:
        "Provide the relevant coursework so the reader can understand the relevant information accurately. Specific and meaningful to a recruiter.",
      tip: "Use concrete, truthful, relevant evidence or terminology; quantify only when supported.",
      goodExample: "Database Systems",
      goodReason: "Specific and meaningful to a recruiter.",
      badExample: "All subjects",
      badReason: "Generic and unsupported.",
    },
    toolsAndTechnologies: {
      label: "Tool or technology",
      description:
        "Provide the tool or technology so the reader can understand the relevant information accurately. Specific and meaningful to a recruiter.",
      tip: "Use concrete, truthful, relevant evidence or terminology; quantify only when supported.",
      goodExample: "Microsoft Excel",
      goodReason: "Specific and meaningful to a recruiter.",
      badExample: "All software",
      badReason: "Generic and unsupported.",
    },
    items: {
      label: "Skill",
      description:
        "Provide the skill so the reader can understand the relevant information accurately. Specific and meaningful to a recruiter.",
      tip: "Use concrete, truthful, relevant evidence or terminology; quantify only when supported.",
      goodExample: "Financial modeling",
      goodReason: "Specific and meaningful to a recruiter.",
      badExample: "Everything",
      badReason: "Generic and unsupported.",
    },
    coreCompetencies: {
      label: "Core competency",
      description:
        "Provide the core competency so the reader can understand the relevant information accurately. Specific and meaningful to a recruiter.",
      tip: "Use concrete, truthful, relevant evidence or terminology; quantify only when supported.",
      goodExample: "Risk assessment",
      goodReason: "Specific and meaningful to a recruiter.",
      badExample: "Expert in all things",
      badReason: "Generic and unsupported.",
    },
    leadershipCompetencies: {
      label: "Leadership competency",
      description:
        "Provide the leadership competency so the reader can understand the relevant information accurately. Specific and meaningful to a recruiter.",
      tip: "Use concrete, truthful, relevant evidence or terminology; quantify only when supported.",
      goodExample: "Cross-functional team leadership",
      goodReason: "Specific and meaningful to a recruiter.",
      badExample: "Born leader",
      badReason: "Generic and unsupported.",
    },
    "summary.fresh-graduate": {
      label: "Professional summary",
      description:
        "Provide the professional summary so the reader can understand the relevant information accurately. Communicates relevant career evidence.",
      tip: "Education + skills + practical experience + direction.",
      goodExample:
        "Information Systems graduate with internship experience in data reporting. Skilled in SQL and Excel.",
      goodReason: "Communicates relevant career evidence.",
      badExample: "I need any job.",
      badReason: "Vague claim without useful evidence.",
    },
    "summary.experienced-professional": {
      label: "Professional summary",
      description:
        "Provide the professional summary so the reader can understand the relevant information accurately. Communicates relevant career evidence.",
      tip: "Role + experience + expertise + contribution.",
      goodExample:
        "Product designer with three years of experience improving onboarding through research and prototyping.",
      goodReason: "Communicates relevant career evidence.",
      badExample: "Hardworking and motivated.",
      badReason: "Vague claim without useful evidence.",
    },
    "summary.senior-specialist": {
      label: "Professional summary",
      description:
        "Provide the professional summary so the reader can understand the relevant information accurately. Communicates relevant career evidence.",
      tip: "Specialization + domain + evidence + impact.",
      goodExample:
        "Security specialist focused on cloud risk assessment and remediation across enterprise systems.",
      goodReason: "Communicates relevant career evidence.",
      badExample: "Expert at everything.",
      badReason: "Vague claim without useful evidence.",
    },
    "summary.manager-executive": {
      label: "Executive summary",
      description:
        "Provide the executive summary so the reader can understand the relevant information accurately. Communicates relevant career evidence.",
      tip: "Leadership role + scope + strategy + impact.",
      goodExample:
        "Operations manager leading a 12-person team and improving service delivery through process redesign.",
      goodReason: "Communicates relevant career evidence.",
      badExample: "Visionary leader with unmatched talent.",
      badReason: "Vague claim without useful evidence.",
    },
    font: {
      label: "Document font",
      description:
        "Choose the visual character of the resume without changing its content. All career models share the same choices; Arimo is the default.",
      tip: "Search by family or reference, filter Serif/Sans-serif, and review readability and page count.",
      goodExample: "Arimo",
      goodReason: "Neutral, clear, Arial alternative.",
      badExample: "Decorative script",
      badReason:
        "Difficult to read. Curated fonts do not guarantee ATS success.",
    },
    paper: {
      label: "Paper size",
      description:
        "Provide the paper size so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Match application requirements.",
      goodExample: "A4",
      goodReason: "Fits the intended document or workflow.",
      badExample: "Custom oversized sheet",
      badReason: "Reduces clarity or misrepresents the document.",
    },
    bodySize: {
      label: "Body size",
      description:
        "Provide the body size so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Keep body 10 to 12 pt.",
      goodExample: "11 pt",
      goodReason: "Fits the intended document or workflow.",
      badExample: "6 pt",
      badReason: "Reduces clarity or misrepresents the document.",
    },
    nameSize: {
      label: "Name size",
      description:
        "Provide the name size so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Keep name 18 to 24 pt.",
      goodExample: "22 pt",
      goodReason: "Fits the intended document or workflow.",
      badExample: "60 pt",
      badReason: "Reduces clarity or misrepresents the document.",
    },
    headingSize: {
      label: "Heading size",
      description:
        "Provide the heading size so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Keep headings 12 to 14 pt.",
      goodExample: "12 pt",
      goodReason: "Fits the intended document or workflow.",
      badExample: "5 pt",
      badReason: "Reduces clarity or misrepresents the document.",
    },
    marginMm: {
      label: "Margins",
      description:
        "Provide the margins so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Keep margins 15 to 25 mm.",
      goodExample: "19 mm",
      goodReason: "Fits the intended document or workflow.",
      badExample: "0 mm",
      badReason: "Reduces clarity or misrepresents the document.",
    },
    lineHeight: {
      label: "Line height",
      description:
        "Provide the line height so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Keep line height 1 to 1.2.",
      goodExample: "1.15",
      goodReason: "Fits the intended document or workflow.",
      badExample: "0.5",
      badReason: "Reduces clarity or misrepresents the document.",
    },
    targetJobDescription: {
      label: "Target job description",
      description:
        "Provide the target job description so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Paste relevant vacancy text; omit private information.",
      goodExample: "Analyze sales data; prepare monthly reports",
      goodReason: "Fits the intended document or workflow.",
      badExample: "Hire me please",
      badReason: "Reduces clarity or misrepresents the document.",
    },
    hiddenSections: {
      label: "Section visibility",
      description:
        "Provide the section visibility so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Hide only irrelevant optional sections.",
      goodExample: "Hide empty optional certifications",
      goodReason: "Fits the intended document or workflow.",
      badExample: "Hide relevant work history to manipulate score",
      badReason: "Reduces clarity or misrepresents the document.",
    },
    careerLevel: {
      label: "Career model",
      description:
        "Provide the career model so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Choose by actual career context.",
      goodExample: "Fresh Graduate for a new graduate",
      goodReason: "Fits the intended document or workflow.",
      badExample: "Executive for a candidate with no leadership experience",
      badReason: "Reduces clarity or misrepresents the document.",
    },
    language: {
      label: "Language",
      description:
        "Provide the language so the reader can understand the relevant information accurately. Fits the intended document or workflow.",
      tip: "Choose document and UI labels; content is not translated.",
      goodExample: "ID for Indonesian vacancy",
      goodReason: "Fits the intended document or workflow.",
      badExample: "EN expecting automatic translation",
      badReason: "Reduces clarity or misrepresents the document.",
    },
  },
};

export function getFieldGuidance(
  lang: Lang,
  key: FieldGuidanceKey
): FieldGuidanceEntry {
  return FIELD_GUIDANCE_REGISTRY[lang][key];
}

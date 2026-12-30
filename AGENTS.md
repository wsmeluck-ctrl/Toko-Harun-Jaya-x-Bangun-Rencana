# Pedoman Kerja (Inspirasi Web Kreatif + Discovery)

File ini adalah pedoman untuk agen saat mengerjakan proyek web kreatif, landing page, atau ide produk.
Semua materi sumber ada di folder `references/`. Baca bagian yang relevan sebelum mulai bekerja.

## 1. Cara Berpikir: Temukan Masalah Dulu, Baru Solusi

Sumber:
- `references/product-discovery-wiki/` — 91 konsep singkat product discovery (JTBD, OST, RAT, Mom Test, dll.)
- `references/agent-skills/skills/idea-refine/` — metode refine ide: SCAMPER, HMW, First Principles, Pre-mortem, JTBD, Constraint-based, Analogous Inspiration.
- `references/web/design-thinking-bootleg.pdf` — Design Thinking Bootleg Stanford d.school (5 mode: Empathize, Define, Ideate, Prototype, Test).
- `https://www.nngroup.com/articles/how-might-we-questions/` — panduan HMW Nielsen Norman Group.

Alur kerja yang dipakai:

1. **Pahami masalah.** Tanyakan: siapa penggunanya, apa masalahnya, apa yang mereka lakukan sekarang, kenapa sekarang.
   - Pakai *Jobs To Be Done*: "When I [situasi], I want to [motivasi], so I can [hasil]."
   - Hindari *solutioning trap*: jangan tanya "fitur apa yang kamu mau".
2. **Tulis HMW.** Satu kalimat: "How might we [hasil yang diinginkan] untuk [pengguna spesifik] tanpa [kendala]?"
   - Harus berdasar temuan nyata, tidak menyebut solusi, cukup luas, dan ditulis positif.
3. **Perluas ide (divergen).** Pakai SCAMPER, constraint, inversion, audience shift, simplification, 10x version, analogi struktural dari domain lain. Cukup 5–8 variasi yang dipikirkan, bukan 20 ide dangkal.
4. **Uji dan kerucutkan (konvergen).** Nilai tiap arah pada:
   - **User value** — painkiller atau vitamin? Bisa sebut 3 orang nyata yang punya masalah ini?
   - **Feasibility** — apa bagian tersulit? Bisa dibangun dalam waktu yang ada?
   - **Differentiation** — apa satu hal yang tidak bisa dilakukan hal lain?
   - Lalu **pre-mortem**: bayangkan gagal dalam 12 bulan, kenapa?
5. **Tulis satu halaman ringkas.** Problem statement (HMW), arah yang dipilih, asumsi yang harus diuji, cakupan MVP, dan daftar **"Not Doing"** beserta alasannya.
6. **Prototipe dan tes.** Test cepat: five-second test, usability test, heuristic evaluation. Rujuk `references/product-discovery-wiki/concepts/` bila perlu.

## 2. Cara Membuat: Naikkan Mutu Eksekusi Visual

Sumber:
- `references/awwwards-collection/` — 257 proyek awwwards, ada kode dan efeknya. Rujukan level tertinggi.
- `references/awesome-web-prompts/` — 91 prompt AI + 26 demo HTML untuk landing page, hero, footer, komponen UI kreatif. Index di `README_EN.md` dan `catalog/index.json`.
- `references/ui-catalogue/` — katalog UI eksperimental (mis. menu restoran interaktif).
- `https://tympanus.net/codrops/` — demo interaktif dengan tutorial dan kode (Three.js/WebGL, GSAP, micro-interaction, browser game).
- `https://memorabl.es/inspiration/interactive-websites` — 40 situs interaktif pilihan untuk inspirasi.

Kebiasaan saat membangun:

- **Mulai dari pengalaman pengguna, bukan teknologi.** Tentukan dulu interaksi utama apa yang terasa menyenangkan dan bermakna, baru pilih alat.
- **Satu ide interaksi yang kuat** lebih baik daripada banyak efek yang saling berebut perhatian.
- **Ambil strukturnya, bukan tampilannya.** Tiru prinsip dari referensi (mis. cara transisi, cara respons kursor, ritme animasi), bukan menyalin desain.
- **Cek demo yang bisa dijalankan.** Di `awesome-web-prompts/collection/<slug>/index.html` dan `references/awwwards-collection/`; jalankan dan lihat sendiri.
- **Ketika lomba menilai pemakaian AI:** tunjukkan bahwa AI dipakai di proses berpikir (discovery, HMW, varian ide) dan di eksekusi (prompt, kode), dan ceritakan keputusan desainnya.
- **Kualitas dasar tetap wajib:** responsif di ponsel, aksesibel (fokus keyboard, kontras, `prefers-reduced-motion`), cepat (hindari aset video berat tanpa alasan), dan tidak rusak tanpa JavaScript bila memungkinkan.

## 3. Urutan Baca Cepat

1. `references/agent-skills/skills/idea-refine/SKILL.md` lalu `frameworks.md` dan `refinement-criteria.md`.
2. `references/product-discovery-wiki/README.md` — peta konsep; buka halaman `concepts/*.md` sesuai kebutuhan.
3. `references/awesome-web-prompts/README_EN.md` — pilih pola yang cocok.
4. `references/awwwards-collection/` dan `references/ui-catalogue/` — lihat kode untuk detail efek.
5. Codrops dan memorabl.es — untuk ide interaksi baru.

## 4. Sumber Web (tidak diunduh penuh, buka lewat internet)

- Codrops: https://tympanus.net/codrops/
- memorabl.es Interactive Websites: https://memorabl.es/inspiration/interactive-websites
- NN/g How Might We: https://www.nngroup.com/articles/how-might-we-questions/
- Stanford d.school Bootleg (PDF sudah tersimpan lokal): https://dschool.stanford.edu/resources/design-thinking-bootleg

## 5. Catatan Instalasi

- Repo GitHub diunduh dengan `git clone --depth 1` ke `references/<nama>`.
- `references/awwwards-collection` berisi 257 proyek. Mulai dari `AI-REFERENCE.md` (indeks per bagian, teknik, dan gaya) dan `README.md`. Di Windows, repo ini butuh `core.longpaths true` karena ada nama file yang panjang.
- `references/ui-catalogue` memakai *sparse checkout*: folder `media/`, `raw/`, dan `output/` tidak diambil karena repo berukuran ±15 GB. Folder `data/` (JSON indeks), `catalogue/` (Markdown + preview), `tags/`, `creators/`, dan `gallery/` tetap ada. Baca `AGENTS.md` di dalamnya untuk resep pencarian data.
- `references/product-discovery-wiki` berisi 91 konsep di `concepts/`; indeks lengkap ada di `README.md`.
- `references/agent-skills` hanya perlu folder `skills/idea-refine/`; folder lain berisi skill umum untuk agen.
- Folder `references/` bukan bagian dari aplikasi; jangan diubah, cukup dibaca.

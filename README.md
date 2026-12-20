<h1 align="center">✦ Sitara ✦</h1>

<p align="center">
  <strong>Star-Powered WhatsApp Bot</strong>
</p>

---

## 📖 About

**Sitara** adalah bot WhatsApp (berbasis `zapo-js` & `@itsliaaa/starforge`) yang dirancang untuk menjadi teman digital serbaguna — mulai dari membuat stiker, menjawab pertanyaan dengan AI, hingga mengunduh media dan mengelola grup. Ringan, modular, dan siap membantu keseharianmu.

### 🧠 Philosophy of Names

**Sitara**, berasal dari bahasa Persia yang berarti **"bintang"**. Secara keseluruhan, **Sitara** melambangkan _"bintang penunjuk arah"_ dalam ekosistem bot WhatsApp — sebuah representasi dari semangat open-source yang hadir untuk menerangi, membantu, dan memberi kebebasan kepada pengguna untuk mengeksplorasi serta mengembangkan sesuai kebutuhan.

---

> [!WARNING]
>
> ## ⚠️ Important Warning
>
> `Sitara` **tidak berafiliasi dengan WhatsApp, Meta, atau pihak terkait mana pun**. Proyek ini adalah **perangkat lunak sumber terbuka** yang dibuat untuk tujuan edukasi dan pengembangan.
>
> Bot ini menggunakan **API WhatsApp tidak resmi**, yang berarti **akun WhatsApp Anda berpotensi diblokir** oleh WhatsApp. Gunakan dengan bijak dan di bawah tanggung jawab Anda sendiri.
>
> **Kami tidak bertanggung jawab atas penyalahgunaan, kerusakan, atau pemblokiran akun** yang mungkin terjadi.

---

## 🚀 Starting

### 📋 Requirements

- **Node.js** ≥ 20
- **npm** / **yarn** / **pnpm**
- **Git**
- **FFmpeg & FFprobe** (opsional, untuk pemrosesan media/stiker)

### 1️⃣ Clone

```bash
git clone [https://github.com/itsreimau/sitara.git](https://github.com/itsreimau/sitara.git)
cd sitara
```

### 2️⃣ Install

```bash
npm i
```

### 3️⃣ Configuration

Salin file `.env.example` menjadi `.env`, lalu sesuaikan isinya:

```bash
cp .env.example .env
```

* **Bot Identity** — `BOT_NAME`, `BOT_PHONE`, `BOT_THUMBNAIL`, `BOT_GROUP_JID`, `BOT_GROUP_LINK`
* **Owner Settings** — `OWNER_NAME` dan `OWNER_JIDS` (pisahkan dengan koma jika lebih dari satu)
* **Sticker Settings** — `STICKER_PACK` dan `STICKER_AUTHOR`
* **System & Limits** — `TIMEZONE`, `COOLDOWN_MS`, `UNAVAILABLE_AT_NIGHT`, `RESTRICT`
* **Tools & Network** — `FFMPEG_PATH`, `FFPROBE_PATH`, `FETCH_TIMEOUT`

---

## ▶️ Running

| Mode | Perintah | Deskripsi |
| --- | --- | --- |
| 🧪 **Development** | `npm run dev` | Jalankan dengan `node --watch` untuk auto-restart saat mengedit kode |
| ▶️ **Standard** | `npm start` | Jalankan langsung di terminal |
| 🚀 **Production** | `npm run start:pm2` | Jalankan sebagai background service dengan PM2 |

### 🔐 Authentication

| Metode | Konfigurasi & Langkah |
| --- | --- |
| **Pairing Code** | Isi `BOT_PHONE` di `.env` → Kode 8 digit muncul di terminal → Buka WhatsApp > Perangkat Tertaut → Masukkan kode |
| **QR Code** | Kosongkan `BOT_PHONE` di `.env` → QR Code muncul di terminal → Buka WhatsApp > Perangkat Tertaut → Pindai QR |

---

## 🛠️ Creating a New Command

Untuk menambahkan perintah kustom, buat file JavaScript baru di folder `src/commands/` dengan struktur berikut:

```javascript
// src/commands/example/helloworld.js

export default {
    name: "helloworld",
    aliases: ["hello", "hw"],
    category: "example",
    permissions: {
        admin: false,
        botAdmin: false,
        group: false,
        owner: false,
        premium: false,
        private: false,
        restrict: false
    },
    run: async ({
        client,
        m,
        args,
        text,
        prefix,
        command,
        db,
        config,
        commands,
        metadata
    }) => {
        await m.reply("Hello, World! 👋");
        await m.react("✨");
    }
};
```

---

## 📄 License

Proyek ini dilisensikan di bawah [MIT License](LICENSE).

---

<p align="center">
  <sub>Dibuat dengan ❤️ oleh <a href="https://github.com/itsreimau">ItsReimau</a> dan para kontributor</sub>
  <br>
  <sub>✦ Sitara — Star-Powered WhatsApp Bot ✦</sub>
</p>

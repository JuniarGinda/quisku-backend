import db from "./db";

console.log("Membersihkan data lama (categories, questions, options)...");
// Hapus data lama biar nggak terjadi error duplicate/UNIQUE constraint
db.query("DELETE FROM options").run();
db.query("DELETE FROM questions").run();
db.query("DELETE FROM categories").run();
db.query("DELETE FROM sqlite_sequence WHERE name IN ('categories', 'questions', 'options')").run();

console.log("Memasukkan 4 Kategori...");
const insertCategory = db.query(`INSERT INTO categories (name, description) VALUES (?, ?) RETURNING id`);
const catMath = insertCategory.get("Matematika", "Soal hitung-hitungan dasar dan logika") as { id: number };
const catHistory = insertCategory.get("Sejarah", "Sejarah Indonesia dan dunia") as { id: number };
const catTech = insertCategory.get("Teknologi", "Dunia IT, komputer, dan pemrograman") as { id: number };
const catScience = insertCategory.get("Sains", "Ilmu Pengetahuan Alam, Fisika, Biologi") as { id: number };

const insertQuestion = db.query(`INSERT INTO questions (category_id, question, image_url, answer) VALUES (?, ?, ?, ?) RETURNING id`);
const insertOption = db.query(`INSERT INTO options (question_id, option_text) VALUES (?, ?)`);

const questionsList = [
  // ==================== MATEMATIKA ====================
  { catId: catMath.id, img: null, q: "Berapa hasil dari 15 + 25?", ans: "40", opts: ["30", "40", "50", "60"] },
  { catId: catMath.id, img: null, q: "Berapa akar kuadrat dari 144?", ans: "12", opts: ["10", "12", "14", "16"] },
  { catId: catMath.id, img: null, q: "Berapa hasil dari 5! (5 faktorial)?", ans: "120", opts: ["25", "50", "100", "120"] },
  { catId: catMath.id, img: null, q: "Berapa hasil dari 2 pangkat 10?", ans: "1024", opts: ["512", "1024", "2048", "4096"] },
  { catId: catMath.id, img: null, q: "Besar sudut siku-siku adalah...", ans: "90 derajat", opts: ["45 derajat", "90 derajat", "180 derajat", "360 derajat"] },
  { catId: catMath.id, img: null, q: "Sebuah segitiga memiliki alas 10 cm dan tinggi 5 cm. Berapa luasnya?", ans: "25 cm2", opts: ["15 cm2", "25 cm2", "50 cm2", "100 cm2"] },
  { catId: catMath.id, img: null, q: "Berapa hasil dari 100 / 4 + 15?", ans: "40", opts: ["30", "40", "45", "50"] },
  { catId: catMath.id, img: null, q: "Berapa FPB dari 12 dan 18?", ans: "6", opts: ["2", "4", "6", "8"] },
  { catId: catMath.id, img: null, q: "Berapa KPK dari 4 dan 6?", ans: "12", opts: ["10", "12", "24", "36"] },
  { catId: catMath.id, img: null, q: "Berapa hasil dari 7 x 8?", ans: "56", opts: ["48", "54", "56", "64"] },

  // ==================== SEJARAH ====================
  { catId: catHistory.id, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Presiden_Sukarno.jpg/220px-Presiden_Sukarno.jpg", q: "Siapakah tokoh pahlawan pada gambar di atas?", ans: "Ir. Soekarno", opts: ["Ir. Soekarno", "Moh. Hatta", "Jenderal Sudirman", "B.J. Habibie"] },
  { catId: catHistory.id, img: null, q: "Tahun berapa Indonesia memproklamasikan kemerdekaan?", ans: "1945", opts: ["1942", "1945", "1948", "1950"] },
  { catId: catHistory.id, img: null, q: "Kerajaan Islam pertama di Nusantara adalah...", ans: "Samudera Pasai", opts: ["Majapahit", "Sriwijaya", "Samudera Pasai", "Demak"] },
  { catId: catHistory.id, img: null, q: "Siapa penemu benua Amerika?", ans: "Christopher Columbus", opts: ["Vasco da Gama", "Christopher Columbus", "Ferdinand Magellan", "James Cook"] },
  { catId: catHistory.id, img: null, q: "Siapakah Presiden ke-3 Republik Indonesia?", ans: "B.J. Habibie", opts: ["Soeharto", "B.J. Habibie", "Abdurrahman Wahid", "Megawati"] },
  { catId: catHistory.id, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Ki_Hadjar_Dewantara_1935_portrait.jpg/220px-Ki_Hadjar_Dewantara_1935_portrait.jpg", q: "Tokoh di atas dikenal sebagai Bapak Pendidikan Nasional. Siapakah beliau?", ans: "Ki Hajar Dewantara", opts: ["Ki Hajar Dewantara", "Cipto Mangunkusumo", "Wahid Hasyim", "Ahmad Dahlan"] },
  { catId: catHistory.id, img: null, q: "Perang Diponegoro berlangsung pada tahun?", ans: "1825-1830", opts: ["1815-1820", "1825-1830", "1835-1840", "1845-1850"] },
  { catId: catHistory.id, img: null, q: "Teks Proklamasi Kemerdekaan RI diketik oleh...", ans: "Sayuti Melik", opts: ["Sayuti Melik", "Sukarni", "Fatmawati", "Ahmad Soebardjo"] },
  { catId: catHistory.id, img: null, q: "Kapan Sumpah Pemuda diikrarkan?", ans: "1928", opts: ["1908", "1928", "1945", "1966"] },
  { catId: catHistory.id, img: null, q: "Candi Borobudur dibangun pada masa pemerintahan wangsa...", ans: "Syailendra", opts: ["Sanjaya", "Syailendra", "Isyana", "Girindra"] },

  // ==================== TEKNOLOGI ====================
  { catId: catTech.id, img: null, q: "Apa kepanjangan dari HTML?", ans: "Hypertext Markup Language", opts: ["Hypertext Machine Language", "Hypertext Markup Language", "Hyper Tool Markup Language", "High Text Machine Language"] },
  { catId: catTech.id, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/React-icon.svg/220px-React-icon.svg.png", q: "Gambar logo di atas merupakan logo dari framework/library JavaScript apa?", ans: "React", opts: ["Vue", "Angular", "React", "Svelte"] },
  { catId: catTech.id, img: null, q: "Siapakah pencipta sistem operasi kernel Linux?", ans: "Linus Torvalds", opts: ["Bill Gates", "Steve Jobs", "Linus Torvalds", "Mark Zuckerberg"] },
  { catId: catTech.id, img: null, q: "Kepanjangan dari RAM pada komputer adalah...", ans: "Random Access Memory", opts: ["Read Access Memory", "Random Access Memory", "Run Access Memory", "Random Active Memory"] },
  { catId: catTech.id, img: null, q: "Bahasa utama yang digunakan untuk mengatur styling pada web adalah...", ans: "CSS", opts: ["HTML", "PHP", "CSS", "SQL"] },
  { catId: catTech.id, img: null, q: "Protokol standar jaringan yang digunakan untuk transfer file adalah...", ans: "FTP", opts: ["HTTP", "SMTP", "FTP", "POP3"] },
  { catId: catTech.id, img: null, q: "Sistem operasi mobile yang dikembangkan oleh Apple adalah...", ans: "iOS", opts: ["Android", "Symbian", "iOS", "BlackBerry OS"] },
  { catId: catTech.id, img: null, q: "Komponen yang sering disebut sebagai 'Otak' dari sebuah komputer adalah...", ans: "CPU", opts: ["RAM", "Motherboard", "GPU", "CPU"] },
  { catId: catTech.id, img: null, q: "Manakah di bawah ini yang merupakan database NoSQL?", ans: "MongoDB", opts: ["MySQL", "PostgreSQL", "MongoDB", "Oracle"] },
  { catId: catTech.id, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Python-logo-notext.svg/220px-Python-logo-notext.svg.png", q: "Logo di atas adalah logo dari bahasa pemrograman...", ans: "Python", opts: ["Java", "Python", "C++", "Ruby"] },

  // ==================== SAINS ====================
  { catId: catScience.id, img: null, q: "Planet manakah yang posisinya paling dekat dengan Matahari?", ans: "Merkurius", opts: ["Venus", "Merkurius", "Bumi", "Mars"] },
  { catId: catScience.id, img: null, q: "Gas apakah yang paling banyak terkandung di atmosfer bumi?", ans: "Nitrogen", opts: ["Oksigen", "Karbon Dioksida", "Hidrogen", "Nitrogen"] },
  { catId: catScience.id, img: null, q: "Apa simbol kimia untuk unsur Emas?", ans: "Au", opts: ["Ag", "Au", "Fe", "Cu"] },
  { catId: catScience.id, img: null, q: "Proses tumbuhan mengubah energi cahaya menjadi makanan disebut...", ans: "Fotosintesis", opts: ["Respirasi", "Transpirasi", "Fotosintesis", "Kondensasi"] },
  { catId: catScience.id, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Albert_Einstein_Head.jpg/220px-Albert_Einstein_Head.jpg", q: "Siapakah ilmuwan fisika terkenal pada gambar di atas?", ans: "Albert Einstein", opts: ["Isaac Newton", "Nikola Tesla", "Albert Einstein", "Galileo Galilei"] },
  { catId: catScience.id, img: null, q: "Berapa perkiraan kecepatan cahaya di ruang hampa?", ans: "300.000 km/detik", opts: ["150.000 km/detik", "300.000 km/detik", "500.000 km/detik", "1.000.000 km/detik"] },
  { catId: catScience.id, img: null, q: "Apa yang menjadi pusat tata surya kita?", ans: "Matahari", opts: ["Bumi", "Bulan", "Matahari", "Jupiter"] },
  { catId: catScience.id, img: null, q: "Mamalia satu-satunya yang diketahui memiliki kemampuan terbang secara alami adalah...", ans: "Kelelawar", opts: ["Burung Hantu", "Kelelawar", "Tupai Terbang", "Elang"] },
  { catId: catScience.id, img: null, q: "Satuan standar internasional untuk mengukur tegangan listrik adalah...", ans: "Volt", opts: ["Ampere", "Watt", "Volt", "Ohm"] },
  { catId: catScience.id, img: null, q: "Siapakah ilmuwan penemu lampu pijar komersial yang sukses?", ans: "Thomas Alva Edison", opts: ["Alexander Graham Bell", "Thomas Alva Edison", "Michael Faraday", "James Watt"] }
];

console.log("Memproses input 40 soal ke database...");
for (const item of questionsList) {
  // Insert Soal
  const q = insertQuestion.get(item.catId, item.q, item.img, item.ans) as { id: number };
  
  // Insert Pilihan Ganda (Opsi)
  for (const opt of item.opts) {
    insertOption.run(q.id, opt);
  }
}

console.log("=========================================");
console.log("SEEDING SUKSES! 40 Soal berhasil masuk.");
console.log("=========================================");
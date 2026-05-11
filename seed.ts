import db from "./db";

const historyQuestions = [
  { q: "Tahun berapa Indonesia merdeka?", a: "1945", opt: ["1945", "1950", "1942"] },
  { q: "Siapa penjahit bendera Merah Putih?", a: "Fatmawati", opt: ["Fatmawati", "Kartini", "Dewi Sartika"] },
  { q: "Dimana teks proklamasi dibacakan?", a: "Jl. Pegangsaan Timur 56", opt: ["Istana Merdeka", "Rengasdengklok", "Jl. Pegangsaan Timur 56"] },
  { q: "Siapa pencipta lagu Indonesia Raya?", a: "W.R. Supratman", opt: ["Ismail Marzuki", "W.R. Supratman", "Sudharnoto"] },
  { q: "Peristiwa Rengasdengklok terjadi tanggal?", a: "16 Agustus 1945", opt: ["17 Agustus 1945", "16 Agustus 1945", "15 Agustus 1945"] },
  { q: "Organisasi pertama di Indonesia adalah?", a: "Budi Utomo", opt: ["Sarekat Islam", "Indische Partij", "Budi Utomo"] },
  { q: "Kerajaan Islam pertama di Indonesia?", a: "Samudera Pasai", opt: ["Demak", "Samudera Pasai", "Mataram"] },
  { q: "Pahlawan yang dijuluki Ayam Jantan dari Timur?", a: "Sultan Hasanuddin", opt: ["Pangeran Diponegoro", "Sultan Hasanuddin", "Pattimura"] },
  { q: "Nama Belanda untuk Jakarta dulu adalah?", a: "Batavia", opt: ["Sunda Kelapa", "Jayakarta", "Batavia"] },
  { q: "Berapa lama Belanda menjajah Indonesia?", a: "350 Tahun", opt: ["3,5 Tahun", "100 Tahun", "350 Tahun"] },
];

// Masukin data
for (const item of historyQuestions) {
  const res = db.prepare("INSERT INTO questions (question, answer) VALUES (?, ?) RETURNING id").get(item.q, item.a) as { id: number };
  for (const o of item.opt) {
    db.run("INSERT INTO options (question_id, option_text) VALUES (?, ?)", [res.id, o]);
  }
}

console.log("✅ Data sejarah berhasil masuk, Bro!");
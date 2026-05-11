import db from "./db";

// Cek dulu biar nggak double pas dijalanin ulang
const adminExists = db.prepare("SELECT * FROM users WHERE username = ?").get("guru");

if (!adminExists) {
  db.run(
    "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
    ["guru", "guru123", "admin"]
  );
  console.log("✅ Akun Guru (Admin) berhasil dibuat!");
  console.log("Username: guru");
  console.log("Password: guru123");
} else {
  console.log("⚠️ Akun admin 'guru' sudah ada di database.");
}
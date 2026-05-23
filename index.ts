import { Hono } from 'hono'
import { cors } from 'hono/cors'
import db from './db'
import { serveStatic } from 'hono/bun'

const app = new Hono()
app.use('/api/*', cors())

// Bikin folder uploads bisa diakses publik (nanti linknya http://localhost:8000/uploads/...)
app.use('/uploads/*', serveStatic({ root: './' }))

// ==========================================
// API UPLOAD GAMBAR (BARU)
// ==========================================
app.post('/api/upload', async (c) => {
  const body = await c.req.parseBody();
  const file = body['image']; // ngambil file dengan key 'image'

  if (file && file instanceof File) {
    // Bikin nama file unik pake timestamp
    const ext = file.name.split('.').pop();
    const filename = `img_${Date.now()}.${ext}`;
    
    // Bun otomatis bakal nyimpen (dan bikin foldernya kalau belum ada)
    await Bun.write(`./uploads/${filename}`, file);
    
    // Kita balikin full URL biar DB lu nyimpen string URL kayak sebelumnya
    const fileUrl = `http://localhost:8000/uploads/${filename}`;
    
    return c.json({ url: fileUrl }, 200);
  }
  
  return c.json({ message: 'Tidak ada file' }, 400);
});



// ==========================================
// MIDDLEWARE ADMIN
// ==========================================
const isAdmin = async (c: any, next: any) => {
  const role = c.req.header('x-role') 
  if (role !== 'admin') {
    return c.json({ message: 'Akses ditolak, Anda bukan Guru!' }, 403)
  }
  await next()
}

// ==========================================
// 1. AUTH ROUTES
// ==========================================
app.post('/api/register', async (c) => {
  const { username, password, role } = await c.req.json()
  try {
    db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run(username, password, role || 'user')
    return c.json({ message: 'Registrasi berhasil' }, 201)
  } catch (e) {
    return c.json({ message: 'Username sudah digunakan' }, 400)
  }
})

app.post('/api/login', async (c) => {
  const { username, password } = await c.req.json()
  const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any
  if (!user) return c.json({ message: 'Login gagal' }, 401)
  return c.json({ id: user.id, username: user.username, role: user.role })
})

// ==========================================
// 2. KATEGORI & LEADERBOARD (BARU)
// ==========================================
app.get('/api/categories', (c) => {
  const categories = db.prepare("SELECT * FROM categories").all()
  return c.json(categories)
})

app.get('/api/leaderboard', (c) => {
  const leaderboard = db.prepare(`
    SELECT users.username, results.score, results.created_at
    FROM results
    JOIN users ON results.user_id = users.id
    ORDER BY results.score DESC, results.created_at ASC
    LIMIT 10
  `).all()
  return c.json(leaderboard)
})

// ==========================================
// 3. USER QUIZ ROUTES (Update Kategori & Gambar)
// ==========================================
app.get('/api/questions', (c) => {
  const categoryId = c.req.query("category_id")
  let questions
  
  if (categoryId) {
    questions = db.prepare("SELECT id, category_id, question, image_url FROM questions WHERE category_id = ?").all(categoryId) as any[]
  } else {
    questions = db.prepare("SELECT id, category_id, question, image_url FROM questions").all() as any[]
  }

  const data = questions.map(q => {
    const options = db.prepare("SELECT option_text FROM options WHERE question_id = ?").all(q.id) as any[]
    return { ...q, options: options.map(o => o.option_text) }
  })
  return c.json(data)
})

app.post('/api/submit', async (c) => {
  // Sekarang kita nangkep questionIds dari frontend
  const { userId, answers, questionIds } = await c.req.json()
  let correctCount = 0
  const details: any[] = []

  let query = "SELECT id, question, answer FROM questions"
  let params: any[] = []

  // Kalau frontend ngirim questionIds, filter soalnya sesuai ID tersebut
  if (questionIds && Array.isArray(questionIds) && questionIds.length > 0) {
    const placeholders = questionIds.map(() => '?').join(',')
    query = `SELECT id, question, answer FROM questions WHERE id IN (${placeholders})`
    params = questionIds
  }

  // Tarik data soal yang bener-bener dikerjain aja
  const quizQuestions = db.prepare(query).all(...params) as any[]
  const totalQuestions = quizQuestions.length

  quizQuestions.forEach((q) => {
    // Cari jawaban user buat soal ini (kasih pengaman "a &&" buat soal yang di-skip)
    const userAns = answers ? answers.find((a: any) => a && a.questionId === q.id) : null
    const isCorrect = userAns && userAns.answer.trim() === q.answer.trim()
    
    if (isCorrect) correctCount++
    
    details.push({
      question: q.question,
      userAnswer: userAns ? userAns.answer : "Tidak dijawab",
      correctAnswer: q.answer,
      isCorrect: isCorrect
    })
  })

  // Hitung skor berdasarkan jumlah soal yang bener-bener dikerjain
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0
  
  db.prepare("INSERT INTO results (user_id, score, created_at) VALUES (?, ?, datetime('now'))").run(userId, score)
  
  return c.json({ score, details, correct: correctCount, total: totalQuestions })
})

// ==========================================
// 4. ADMIN ROUTES (Update CRUD & History)
// ==========================================
app.get('/api/admin/history', isAdmin, (c) => {
  const history = db.prepare(`
    SELECT users.username, results.score, results.created_at
    FROM results
    JOIN users ON results.user_id = users.id
    ORDER BY results.created_at DESC
  `).all()
  return c.json(history)
})

app.get('/api/admin/questions', isAdmin, (c) => {
  const questions = db.prepare("SELECT * FROM questions").all() as any[]
  const data = questions.map(q => {
    const options = db.prepare("SELECT option_text FROM options WHERE question_id = ?").all(q.id) as any[]
    return { ...q, options: options.map(o => o.option_text) }
  })
  return c.json(data)
})

app.get('/api/admin/users', isAdmin, (c) => {
  const users = db.prepare("SELECT id, username, role FROM users").all()
  return c.json(users)
})

// Update: POST Soal Admin sekarang nerima category_id & image_url
app.post('/api/admin/questions', isAdmin, async (c) => {
  const { category_id, question, image_url, answer, options } = await c.req.json()
  try {
    const info = db.prepare("INSERT INTO questions (category_id, question, image_url, answer) VALUES (?, ?, ?, ?)").run(category_id || null, question, image_url || null, answer)
    const questionId = info.lastInsertRowid
    
    const insertOpt = db.prepare("INSERT INTO options (question_id, option_text) VALUES (?, ?)")
    options.filter((opt: string) => opt.trim() !== "").forEach((opt: string) => {
      insertOpt.run(questionId, opt)
    })
    return c.json({ message: 'Soal berhasil ditambahkan' }, 201)
  } catch (e) {
    return c.json({ message: 'Gagal menambah soal' }, 500)
  }
})

// Update: PUT Soal Admin sekarang nerima category_id & image_url
app.put('/api/admin/questions/:id', isAdmin, async (c) => {
  const id = c.req.param('id')
  const { category_id, question, image_url, answer, options } = await c.req.json()
  
  db.prepare("UPDATE questions SET category_id = ?, question = ?, image_url = ?, answer = ? WHERE id = ?").run(category_id || null, question, image_url || null, answer, id)
  db.prepare("DELETE FROM options WHERE question_id = ?").run(id)
  
  const insertOpt = db.prepare("INSERT INTO options (question_id, option_text) VALUES (?, ?)")
  options.filter((opt: string) => opt.trim() !== "").forEach((opt: string) => {
    insertOpt.run(id, opt)
  })
  return c.json({ message: 'Soal diperbarui' })
})

app.delete('/api/admin/questions/:id', isAdmin, (c) => {
  const id = c.req.param('id')
  db.prepare("DELETE FROM options WHERE question_id = ?").run(id)
  db.prepare("DELETE FROM questions WHERE id = ?").run(id)
  return c.json({ message: 'Soal dihapus' })
})

app.delete('/api/admin/users/:id', isAdmin, (c) => {
  const id = c.req.param('id')
  db.prepare("DELETE FROM users WHERE id = ? AND role = 'user'").run(id)
  return c.json({ message: 'Siswa berhasil dihapus' })
})

// --- CRUD KATEGORI (ADMIN) ---
app.post('/api/admin/categories', isAdmin, async (c) => {
  const { name, description } = await c.req.json()
  try {
    db.prepare("INSERT INTO categories (name, description) VALUES (?, ?)").run(name, description || '')
    return c.json({ message: 'Kategori berhasil ditambahkan' }, 201)
  } catch (e) {
    return c.json({ message: 'Gagal menambah kategori (Nama mungkin sudah ada)' }, 400)
  }
})

app.put('/api/admin/categories/:id', isAdmin, async (c) => {
  const id = c.req.param('id')
  const { name, description } = await c.req.json()
  db.prepare("UPDATE categories SET name = ?, description = ? WHERE id = ?").run(name, description || '', id)
  return c.json({ message: 'Kategori diperbarui' })
})

app.delete('/api/admin/categories/:id', isAdmin, (c) => {
  const id = c.req.param('id')
  // Hapus kategori dan kosongkan category_id di tabel soal yang terkait biar nggak error
  db.prepare("UPDATE questions SET category_id = NULL WHERE category_id = ?").run(id)
  db.prepare("DELETE FROM categories WHERE id = ?").run(id)
  return c.json({ message: 'Kategori dihapus' })
})

// Gunakan port 8000 sesuai settingan asli lu
export default { port: 8000, fetch: app.fetch }
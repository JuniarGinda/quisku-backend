import { Hono } from 'hono'
import { cors } from 'hono/cors'
import db from './db'

const app = new Hono()
app.use('/api/*', cors())

// --- Middleware Admin ---
const isAdmin = async (c: any, next: any) => {
  const role = c.req.header('x-role') 
  if (role !== 'admin') {
    return c.json({ message: 'Akses ditolak, Anda bukan Guru!' }, 403)
  }
  await next()
}

// --- AUTH ROUTES ---
app.post('/api/register', async (c) => {
  const { username, password, role } = await c.req.json()
  try {
    db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", [username, password, role || 'user'])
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

// --- USER QUIZ ROUTES ---
app.get('/api/questions', (c) => {
  const questions = db.prepare("SELECT id, question FROM questions").all() as any[]
  const data = questions.map(q => {
    const options = db.prepare("SELECT option_text FROM options WHERE question_id = ?").all(q.id) as any[]
    return { ...q, options: options.map(o => o.option_text) }
  })
  return c.json(data)
})

app.post('/api/submit', async (c) => {
  const { userId, answers } = await c.req.json()
  let correctCount = 0
  const details: any[] = []
  
  const allQuestions = db.prepare("SELECT id, question, answer FROM questions").all() as any[]
  const totalQuestions = allQuestions.length

  if (answers && Array.isArray(answers)) {
    allQuestions.forEach((q) => {
      const userAns = answers.find(a => a.questionId === q.id)
      const isCorrect = userAns && userAns.answer.trim() === q.answer.trim()
      if (isCorrect) correctCount++
      details.push({
        question: q.question,
        userAnswer: userAns ? userAns.answer : "Tidak dijawab",
        correctAnswer: q.answer,
        isCorrect: isCorrect
      })
    })
  }

  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0
  db.run("INSERT INTO results (user_id, score, created_at) VALUES (?, ?, datetime('now'))", [userId, score])
  return c.json({ score, details, correct: correctCount, total: totalQuestions })
})

// --- ADMIN ROUTES ---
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

app.post('/api/admin/questions', isAdmin, async (c) => {
  const { question, answer, options } = await c.req.json()
  try {
    const info = db.prepare("INSERT INTO questions (question, answer) VALUES (?, ?)").run(question, answer)
    const questionId = info.lastInsertRowid
    
    // FILTER pilihan kosong biar DB bersih
    const insertOpt = db.prepare("INSERT INTO options (question_id, option_text) VALUES (?, ?)")
    options.filter((opt: string) => opt.trim() !== "").forEach((opt: string) => {
      insertOpt.run(questionId, opt)
    })
    return c.json({ message: 'Soal berhasil ditambahkan' }, 201)
  } catch (e) {
    return c.json({ message: 'Gagal menambah soal' }, 500)
  }
})

app.put('/api/admin/questions/:id', isAdmin, async (c) => {
  const id = c.req.param('id')
  const { question, answer, options } = await c.req.json()
  db.run("UPDATE questions SET question = ?, answer = ? WHERE id = ?", [question, answer, id])
  db.run("DELETE FROM options WHERE question_id = ?", [id])
  
  // FILTER pilihan kosong pas update
  const insertOpt = db.prepare("INSERT INTO options (question_id, option_text) VALUES (?, ?)")
  options.filter((opt: string) => opt.trim() !== "").forEach((opt: string) => {
    insertOpt.run(id, opt)
  })
  return c.json({ message: 'Soal diperbarui' })
})

app.delete('/api/admin/questions/:id', isAdmin, (c) => {
  const id = c.req.param('id')
  db.run("DELETE FROM options WHERE question_id = ?", [id])
  db.run("DELETE FROM questions WHERE id = ?", [id])
  return c.json({ message: 'Soal dihapus' })
})

// --- HAPUS USER (Siswa) ---
app.delete('/api/admin/users/:id', isAdmin, (c) => {
  const id = c.req.param('id')
  // Pastikan jangan sampai admin hapus dirinya sendiri (opsional tapi aman)
  db.run("DELETE FROM users WHERE id = ? AND role = 'user'", [id])
  return c.json({ message: 'Siswa berhasil dihapus' })
})

export default { port: 8000, fetch: app.fetch }
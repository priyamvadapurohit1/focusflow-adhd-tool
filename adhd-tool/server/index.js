import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

import taskRouter from './routes/tasks.js'
import habitRouter from './routes/habits.js'
import { notesRouter, focusRouter } from './routes/other.js'

dotenv.config()
const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '../client/dist')))

// Routes
app.use('/api/tasks',   taskRouter)
app.use('/api/habits',  habitRouter)
app.use('/api/notes',   notesRouter)
app.use('/api/focus',   focusRouter)

// Stats endpoint
app.get('/api/stats', async (req, res) => {
  try {
    const Task         = (await import('./models/Task.js')).default
    const Habit        = (await import('./models/Habit.js')).default
    const FocusSession = (await import('./models/FocusSession.js')).default

    const [totalTasks, doneTasks, totalHabits, totalFocus] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: 'done' }),
      Habit.countDocuments(),
      FocusSession.countDocuments({ completed: true }),
    ])

    const today = new Date(); today.setHours(0,0,0,0)
    const todayTasks = await Task.find({ dueDate: { $gte: today }, status: { $ne: 'done' } })

    const urgentTasks = await Task.find({ priority: 'urgent', status: { $ne: 'done' } }).limit(3)

    res.json({ totalTasks, doneTasks, totalHabits, totalFocus, todayTasks, urgentTasks })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'))
})

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/adhd-tool'
const PORT      = process.env.PORT || 3003

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected')
    app.listen(PORT, () => console.log(`✅ ADHD Tool running at http://localhost:${PORT}`))
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message)
    console.log('💡 Make sure MongoDB is running: mongod')
    process.exit(1)
  })

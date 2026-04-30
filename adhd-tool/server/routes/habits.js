import express from 'express'
import Habit from '../models/Habit.js'

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const habits = await Habit.find().sort({ createdAt: -1 })
    res.json(habits)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/', async (req, res) => {
  try {
    const habit = new Habit(req.body)
    await habit.save()
    res.status(201).json(habit)
  } catch (e) { res.status(400).json({ error: e.message }) }
})

router.put('/:id', async (req, res) => {
  try {
    const habit = await Habit.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(habit)
  } catch (e) { res.status(400).json({ error: e.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    await Habit.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// POST complete habit for today
router.post('/:id/complete', async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id)
    if (!habit) return res.status(404).json({ error: 'Habit not found' })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const alreadyDone = habit.completions.some(c => {
      const d = new Date(c); d.setHours(0,0,0,0)
      return d.getTime() === today.getTime()
    })

    if (alreadyDone) {
      // Undo
      habit.completions = habit.completions.filter(c => {
        const d = new Date(c); d.setHours(0,0,0,0)
        return d.getTime() !== today.getTime()
      })
    } else {
      habit.completions.push(new Date())
    }

    // Recalculate streak
    let streak = 0
    const check = new Date()
    while (true) {
      check.setHours(0,0,0,0)
      const found = habit.completions.some(c => {
        const d = new Date(c); d.setHours(0,0,0,0)
        return d.getTime() === check.getTime()
      })
      if (!found) break
      streak++
      check.setDate(check.getDate() - 1)
    }
    habit.streak = streak
    await habit.save()
    res.json(habit)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router

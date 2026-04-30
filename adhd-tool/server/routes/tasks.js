import express from 'express'
import Task from '../models/Task.js'

const router = express.Router()

// GET all tasks with filters
router.get('/', async (req, res) => {
  try {
    const { status, priority, category, search } = req.query
    const filter = {}
    if (status)   filter.status = status
    if (priority) filter.priority = priority
    if (category) filter.category = category
    if (search)   filter.title = { $regex: search, $options: 'i' }
    const tasks = await Task.find(filter).sort({ createdAt: -1 })
    res.json(tasks)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// GET single task
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
    if (!task) return res.status(404).json({ error: 'Task not found' })
    res.json(task)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// POST create task
router.post('/', async (req, res) => {
  try {
    const task = new Task(req.body)
    await task.save()
    res.status(201).json(task)
  } catch (e) { res.status(400).json({ error: e.message }) }
})

// PUT update task
router.put('/:id', async (req, res) => {
  try {
    if (req.body.status === 'done' && !req.body.completedAt) {
      req.body.completedAt = new Date()
    }
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!task) return res.status(404).json({ error: 'Task not found' })
    res.json(task)
  } catch (e) { res.status(400).json({ error: e.message }) }
})

// DELETE task
router.delete('/:id', async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// PATCH toggle subtask
router.patch('/:id/subtasks/:subId', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
    if (!task) return res.status(404).json({ error: 'Task not found' })
    const sub = task.subtasks.find(s => s.id === req.params.subId)
    if (sub) sub.done = !sub.done
    await task.save()
    res.json(task)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router

import express from 'express'
import Note from '../models/Note.js'
import FocusSession from '../models/FocusSession.js'

export const notesRouter = express.Router()
export const focusRouter = express.Router()

// ── Notes ─────────────────────────────────────────────────────────────────────
notesRouter.get('/', async (req, res) => {
  try {
    const notes = await Note.find().sort({ pinned: -1, updatedAt: -1 })
    res.json(notes)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

notesRouter.post('/', async (req, res) => {
  try {
    const note = new Note(req.body)
    await note.save()
    res.status(201).json(note)
  } catch (e) { res.status(400).json({ error: e.message }) }
})

notesRouter.put('/:id', async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(note)
  } catch (e) { res.status(400).json({ error: e.message }) }
})

notesRouter.delete('/:id', async (req, res) => {
  try {
    await Note.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// ── Focus Sessions ────────────────────────────────────────────────────────────
focusRouter.get('/', async (req, res) => {
  try {
    const sessions = await FocusSession.find().sort({ createdAt: -1 }).limit(20)
    res.json(sessions)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

focusRouter.post('/', async (req, res) => {
  try {
    const session = new FocusSession(req.body)
    await session.save()
    res.status(201).json(session)
  } catch (e) { res.status(400).json({ error: e.message }) }
})

focusRouter.put('/:id', async (req, res) => {
  try {
    const session = await FocusSession.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(session)
  } catch (e) { res.status(400).json({ error: e.message }) }
})

import mongoose from 'mongoose'

const noteSchema = new mongoose.Schema({
  title:   { type: String, required: true, trim: true },
  content: { type: String, default: '' },
  color:   { type: String, default: '#FEF3C7' },
  pinned:  { type: Boolean, default: false },
  tags:    [{ type: String }],
}, { timestamps: true })

export default mongoose.model('Note', noteSchema)

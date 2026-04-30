import mongoose from 'mongoose'

const focusSchema = new mongoose.Schema({
  taskId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  taskTitle:   { type: String },
  duration:    { type: Number, required: true }, // minutes
  completed:   { type: Boolean, default: false },
  notes:       { type: String, default: '' },
  startedAt:   { type: Date, default: Date.now },
  endedAt:     { type: Date },
}, { timestamps: true })

export default mongoose.model('FocusSession', focusSchema)

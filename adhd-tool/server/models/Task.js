import mongoose from 'mongoose'

const taskSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  priority:    { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status:      { type: String, enum: ['todo', 'inprogress', 'done'], default: 'todo' },
  category:    { type: String, default: 'General' },
  dueDate:     { type: Date },
  estimatedMins: { type: Number, default: 25 },
  tags:        [{ type: String }],
  subtasks:    [{
    id:        { type: String },
    title:     { type: String },
    done:      { type: Boolean, default: false }
  }],
  completedAt: { type: Date },
}, { timestamps: true })

export default mongoose.model('Task', taskSchema)

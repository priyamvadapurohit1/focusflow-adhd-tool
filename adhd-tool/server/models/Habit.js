import mongoose from 'mongoose'

const habitSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  icon:        { type: String, default: '⭐' },
  color:       { type: String, default: '#6366F1' },
  frequency:   { type: String, enum: ['daily', 'weekly'], default: 'daily' },
  targetDays:  [{ type: String }], // ['mon','tue',...] for weekly
  completions: [{ type: Date }],   // array of completion timestamps
  streak:      { type: Number, default: 0 },
}, { timestamps: true })

export default mongoose.model('Habit', habitSchema)

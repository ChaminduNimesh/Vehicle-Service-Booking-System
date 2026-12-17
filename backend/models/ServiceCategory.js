import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 60 },
    description: { type: String, required: true, trim: true, minlength: 8, maxlength: 200 },
    duration: { type: String, trim: true, maxlength: 20, default: '1 hour' },
  },
  { timestamps: true, versionKey: false },
);

// Service names are unique regardless of upper/lower case ("Oil Change" == "oil change").
serviceSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export default mongoose.model('ServiceCategory', serviceSchema);
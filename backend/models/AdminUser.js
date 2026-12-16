import mongoose from 'mongoose';

const adminUserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['Admin', 'Staff'], default: 'Admin' },
  createdBy: { type: String, default: 'Super Admin' }
}, {
  timestamps: true
});

export const AdminUser = mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema);

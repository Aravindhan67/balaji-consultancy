import mongoose from 'mongoose';

const soldAuditSchema = new mongoose.Schema({
  productId: { type: String, required: true, index: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  brand: { type: String, default: '' },
  modelYear: { type: Number },
  soldPrice: { type: Number, required: true },
  hpPower: { type: String, default: '' },
  kmOrHours: { type: String, default: '' },
  rtoPassing: { type: String, default: '' },
  location: { type: String, default: '' },
  image: { type: String, default: '' },
  action: {
    type: String,
    enum: ['MARKED_SOLD', 'DELETED_AFTER_SALE', 'SYNCED_FROM_DB'],
    default: 'MARKED_SOLD'
  },
  soldBy: { type: String, default: 'admin@balajiconsultancy.com' },
  soldAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

export const SoldAudit = mongoose.model('SoldAudit', soldAuditSchema);

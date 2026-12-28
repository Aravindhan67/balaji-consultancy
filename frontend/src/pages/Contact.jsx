import React, { useState } from 'react';
import { api } from '../services/api';
import {
  validateName,
  validateIndianPhone,
  validateEmail,
  validateText,
  normalizeIndianPhone,
  hasFormErrors
} from '../utils/formValidation';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    interest: 'general',
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {
      name: validateName(formData.name, 'Full Name'),
      phone: validateIndianPhone(formData.phone, true),
      email: validateEmail(formData.email, false),
      city: validateText(formData.city, 'City / District', { required: false, min: 2, max: 80 }),
      message: validateText(formData.message, 'Message', { required: true, min: 10, max: 1000 })
    };

    if (hasFormErrors(errors)) {
      setFieldErrors(errors);
      setErrorMsg('Please fix the highlighted fields before submitting.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setFieldErrors({});
    try {
      const res = await api.submitEnquiry({
        ...formData,
        name: formData.name.trim(),
        phone: normalizeIndianPhone(formData.phone),
        email: formData.email.trim(),
        city: formData.city.trim(),
        message: formData.message.trim()
      });
      if (res.success) {
        setSubmitted(true);
        setFormData({
          name: '',
          phone: '',
          email: '',
          city: '',
          interest: 'general',
          message: ''
        });
      } else {
        setErrorMsg(res.message || 'Error sending enquiry');
      }
    } catch (err) {
      setErrorMsg('Network error. Please try again or reach out on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6 sm:space-y-8 bg-[#F5F1EB] text-[#111111]">
      {/* Header Banner */}
      <div className="bg-white text-[#111111] rounded-2xl p-5 sm:p-7 border border-[#E3DBD0]">
        <div className="max-w-3xl space-y-2.5">
          <span className="inline-block text-[11px] font-semibold text-[#2E7D32] bg-[#EAF3EB] px-3.5 py-1 rounded-full border border-[#C8E0CD]">
            Auto &amp; Agro Consultancy Yard Desk
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#111111] tracking-tight">
            Visit Our Yard or Enquire Online
          </h1>
          <p className="text-[#6B665F] text-xs sm:text-sm leading-relaxed">
            Have questions about a specific tractor or utility car? Need assistance with RTO transfer or valuation? Our team is available 7 days a week.
          </p>
        </div>
      </div>

      {/* Main Grid: Form on Left, Contact Details & Map on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Enquiry Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-10 rounded-3xl border border-[#E3DBD0]">
          <div className="mb-6">
            <h2 className="font-heading font-bold text-[#111111] text-xl">
              Send an Enquiry
            </h2>
            <p className="text-xs text-[#6B665F] mt-1">
              Submit your inquiry and our vehicle consultant will call you within 15 minutes.
            </p>
          </div>

          {submitted ? (
            <div className="p-8 bg-[#FAF8F5] rounded-2xl border border-[#E3DBD0] text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#111111] mx-auto" />
              <h3 className="font-heading font-bold text-[#111111] text-lg">Enquiry Sent Successfully!</h3>
              <p className="text-xs text-[#6B665F] max-w-sm mx-auto leading-relaxed">
                Thank you for reaching out to Balaji Auto &amp; Agro Consultancy. We have assigned a dedicated consultant to assist you.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="text-xs font-bold text-[#111111] underline pt-2 uppercase tracking-wider"
              >
                Send another enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Anand Sharma"
                    value={formData.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.name)}
                    className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                      fieldErrors.name ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                    }`}
                  />
                  {fieldErrors.name && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">Mobile Number (WhatsApp) *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    maxLength={14}
                    placeholder="e.g. 9865899228"
                    value={formData.phone}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                      fieldErrors.phone ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                    }`}
                  />
                  {fieldErrors.phone && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">Email Address (Optional)</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="e.g. anand@gmail.com"
                    value={formData.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.email)}
                    className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                      fieldErrors.email ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                    }`}
                  />
                  {fieldErrors.email && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.email}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">City / District / State</label>
                  <input
                    type="text"
                    name="city"
                    placeholder="e.g. Salem, Tamil Nadu"
                    value={formData.city}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.city)}
                    className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                      fieldErrors.city ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                    }`}
                  />
                  {fieldErrors.city && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.city}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">What Are You Interested In?</label>
                <select
                  name="interest"
                  value={formData.interest}
                  onChange={handleChange}
                  className="w-full text-xs font-semibold bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                >
                  <option value="buy_tractor">Buying a Second-Hand Tractor</option>
                  <option value="buy_car">Buying a Pre-Owned Car</option>
                  <option value="sell_vehicle">Selling My Tractor / Car</option>
                  <option value="rto_consultancy">RTO RC Transfer / NOC</option>
                  <option value="general">General Consultancy Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">Your Message or Vehicle Requirement *</label>
                <textarea
                  rows="4"
                  name="message"
                  required
                  placeholder="Tell us what model you are looking for, your budget range, or specific tractor/car specifications..."
                  value={formData.message}
                  onChange={handleChange}
                  aria-invalid={Boolean(fieldErrors.message)}
                  className={`w-full text-xs bg-[#FAF8F5] border rounded-xl p-3 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 resize-none ${
                    fieldErrors.message ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                  }`}
                ></textarea>
                {fieldErrors.message && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.message}</p>}
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#2E7D32] hover:bg-[#236628] disabled:bg-slate-300 text-white font-semibold py-3.5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Contact Info & Yard Location on Right */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E3DBD0] space-y-6">
            <h3 className="font-heading font-bold text-[#111111] text-base uppercase tracking-wider pb-3 border-b border-[#E3DBD0]">
              Balaji Consultation Yard
            </h3>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-full bg-[#FAF8F5] text-[#111111] border border-[#E3DBD0] flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#111111]">Physical Yard &amp; Office Address</div>
                  <p className="text-xs text-[#6B665F] leading-relaxed mt-1">
                    Sri Balaji Auto &amp; Agro Consultancy,<br />
                    Near Erode Outer Ring Rd, Rangampalayam,<br />
                    Erode, Tamil Nadu 638009, India.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-full bg-[#FAF8F5] text-[#111111] border border-[#E3DBD0] flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#111111]">Direct Consultant Desk</div>
                  <p className="text-xs text-[#6B665F] mt-1 flex flex-col gap-0.5 notranslate">
                    <a href="tel:+919865899228" className="hover:text-[#2E7D32] font-semibold whitespace-nowrap transition-colors">
                      +91 98658 99228
                    </a>
                    <a href="tel:+918870688998" className="hover:text-[#2E7D32] font-semibold whitespace-nowrap transition-colors">
                      +91 88706 88998
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-full bg-[#FAF8F5] text-[#111111] border border-[#E3DBD0] flex-shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#111111]">Inspection Yard Timings</div>
                  <p className="text-xs text-[#6B665F] mt-1">
                    Monday to Sunday (All 7 Days Open)<br />
                    9:00 AM to 8:00 PM IST
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-full bg-[#FAF8F5] text-[#111111] border border-[#E3DBD0] flex-shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#111111]">Email Desk</div>
                  <p className="text-xs text-[#6B665F] mt-1">
                    enquiry@balajiconsultancy.com
                  </p>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Callout */}
            <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#E3DBD0] flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-[#111111]">Instant WhatsApp Support</div>
                <div className="text-[11px] text-[#6B665F]">Chat directly with senior vehicle evaluator</div>
              </div>
              <a
                href="https://wa.me/919865899228?text=Hello%20Balaji%20Consultancy!%20I%20would%20like%20to%20enquire%20about%20your%20services."
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#111111] hover:bg-neutral-800 text-white p-2.5 rounded-full transition-colors"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
              </a>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Contact;

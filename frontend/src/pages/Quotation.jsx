import React, { useState, useRef } from 'react';
import { api } from '../services/api';
import {
  validateName,
  validateIndianPhone,
  validateText,
  validateYear,
  validatePositiveNumber,
  normalizeIndianPhone,
  hasFormErrors
} from '../utils/formValidation';
import { 
  FileCheck, 
  UploadCloud, 
  CheckCircle2, 
  ShieldCheck, 
  IndianRupee, 
  PhoneCall, 
  Clock, 
  AlertCircle,
  Camera,
  X
} from 'lucide-react';

const getInitialFormData = (type = 'sell_vehicle') => ({
  name: '',
  phone: '',
  email: '',
  city: '',
  type,
  vehicleType: 'tractor',
  brand: 'Mahindra',
  modelName: '',
  year: 2020,
  expectedPrice: '',
  condition: 'Excellent',
  notes: '',
  // Indian RTO / Valuation specific fields
  regNumber: '',
  rtoOffice: '',
  ownerSerial: '1st Owner',
  chassisNo: '',
  engineNo: '',
  rtoService: 'Fair Market Valuation',
  hypothecationStatus: 'No Loan / Clear Title',
  insuranceStatus: 'Valid',
  fcValidity: ''
});

export const Quotation = () => {
  const [formData, setFormData] = useState(getInitialFormData('sell_vehicle'));
  const step2Ref = useRef(null);

  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const isRtoMode = formData.type === 'consultancy_valuation';

  const handleRequirementSwitch = (newType) => {
    if (newType === formData.type) return;
    setFormData(getInitialFormData(newType));
    setUploadedPhotos([]);
    setFieldErrors({});
    setErrorMsg('');
    setTimeout(() => {
      if (step2Ref.current) {
        step2Ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const invalidFile = files.find(
      (f) => !f.type.startsWith('image/') || f.size > 10 * 1024 * 1024
    );
    if (invalidFile) {
      setErrorMsg('Please upload valid image files (PNG/JPG/WEBP) under 10MB each.');
      return;
    }

    setUploadingPhotos(true);
    setErrorMsg('');
    try {
      const res = await api.uploadMultipleImages(files);
      if (res.success && res.urls) {
        setUploadedPhotos(prev => [...prev, ...res.urls]);
      } else {
        setErrorMsg(res.message || 'Failed to upload images to backend');
      }
    } catch (err) {
      setErrorMsg('Image upload error. Please check backend server.');
    } finally {
      setUploadingPhotos(false);
    }
  };

  const removePhoto = (index) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = isRtoMode
      ? {
          regNumber: validateText(formData.regNumber, 'Registration Number (RC No.)', { required: true, min: 6, max: 20 }),
          rtoOffice: validateText(formData.rtoOffice, 'RTO Office / Code', { required: true, min: 3, max: 80 }),
          year: validateYear(formData.year, { required: true, min: 1980 }),
          name: validateName(formData.name, 'Full Name'),
          phone: validateIndianPhone(formData.phone, true),
          city: validateText(formData.city, 'City / District / State', { required: true, min: 2, max: 80 })
        }
      : {
          modelName: validateText(formData.modelName, 'Model Name / HP', { required: true, min: 2, max: 100 }),
          year: validateYear(formData.year, { required: true, min: 1980 }),
          expectedPrice: validatePositiveNumber(formData.expectedPrice, 'Expected Price', { required: false, min: 1000 }),
          name: validateName(formData.name, 'Full Name'),
          phone: validateIndianPhone(formData.phone, true),
          city: validateText(formData.city, 'City / District / State', { required: true, min: 2, max: 80 })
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
      const rtoSummary = isRtoMode
        ? [
            `RTO Service: ${formData.rtoService}`,
            `Reg. No (RC): ${formData.regNumber.trim().toUpperCase()}`,
            `RTO Office: ${formData.rtoOffice.trim()}`,
            `Owner Serial: ${formData.ownerSerial}`,
            formData.chassisNo.trim() ? `Chassis No: ${formData.chassisNo.trim().toUpperCase()}` : null,
            formData.engineNo.trim() ? `Engine No: ${formData.engineNo.trim().toUpperCase()}` : null,
            `Hypothecation: ${formData.hypothecationStatus}`,
            `Insurance: ${formData.insuranceStatus}`,
            formData.fcValidity.trim() ? `FC Validity: ${formData.fcValidity.trim()}` : null,
            formData.notes.trim() ? `Notes: ${formData.notes.trim()}` : null
          ]
            .filter(Boolean)
            .join(' | ')
        : formData.notes.trim();

      const res = await api.submitQuotation({
        ...formData,
        name: formData.name.trim(),
        phone: normalizeIndianPhone(formData.phone),
        city: formData.city.trim(),
        modelName: isRtoMode
          ? `${formData.regNumber.trim().toUpperCase()} (${formData.rtoService})`
          : formData.modelName.trim(),
        regNumber: isRtoMode ? formData.regNumber.trim().toUpperCase() : '',
        rtoOffice: isRtoMode ? formData.rtoOffice.trim() : '',
        ownerSerial: isRtoMode ? formData.ownerSerial : '',
        chassisNo: isRtoMode ? formData.chassisNo.trim().toUpperCase() : '',
        engineNo: isRtoMode ? formData.engineNo.trim().toUpperCase() : '',
        rtoService: isRtoMode ? formData.rtoService : '',
        hypothecationStatus: isRtoMode ? formData.hypothecationStatus : '',
        insuranceStatus: isRtoMode ? formData.insuranceStatus : '',
        fcValidity: isRtoMode ? formData.fcValidity.trim() : '',
        notes: isRtoMode ? formData.notes.trim() : rtoSummary,
        photos: uploadedPhotos
      });
      if (res.success) {
        setSubmitted(true);
      } else {
        setErrorMsg(res.message || 'Submission failed');
      }
    } catch (err) {
      setErrorMsg('Network error. Please try again or message on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F1EB] py-4 sm:py-6">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Header Banner */}
        <div className="bg-white rounded-2xl p-5 sm:p-7 border border-[#E3DBD0]">
          <div className="max-w-3xl space-y-3">
            <span className="inline-block text-[11px] font-semibold text-[#2E7D32] bg-[#EAF3EB] px-3.5 py-1 rounded-full border border-[#C8E0CD]">
              Auto &amp; Agro Consultancy • Free Vehicle Valuation
            </span>
            <h1 className="font-heading font-bold text-2xl sm:text-4xl text-[#111111] tracking-tight">
              Sell Your Tractor or Car at Fair Market Value.
            </h1>
            <p className="text-[#6B665F] text-xs sm:text-sm leading-relaxed">
              Need an authentic price valuation or looking to sell your pre-owned vehicle fast? Fill in your machine details below. Our valuation team analyzes current mandi rates, RTO depreciation, and mechanical condition to deliver an authentic spot cash offer.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Container */}
          <div className="lg:col-span-8 bg-white p-6 sm:p-10 rounded-2xl border border-[#E3DBD0] shadow-sm">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-[#FAF8F5] text-[#111111] rounded-full flex items-center justify-center mx-auto border border-[#E3DBD0]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="font-heading font-extrabold text-2xl text-[#111111]">
                  Quotation Request Submitted Successfully!
                </h2>
                <p className="text-[#6B665F] text-sm max-w-md mx-auto leading-relaxed">
                  Thank you, <strong>{formData.name}</strong>. Our Balaji vehicle valuation team will review your {formData.brand} {formData.modelName} specifications and contact you at <strong>{formData.phone}</strong> within 2 business hours.
                </p>
                <div className="pt-4 flex justify-center gap-3">
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setUploadedPhotos([]);
                      setFormData(getInitialFormData(formData.type));
                    }}
                    className="bg-[#2E7D32] hover:bg-[#236628] text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-full transition-colors"
                  >
                    Submit Another Vehicle
                  </button>
                  <a
                    href={`https://wa.me/919865899228?text=Hi%20Balaji%20Consultancy,%20I%20just%20submitted%20a%20valuation%20for%20my%20${formData.brand}%20${formData.modelName}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#25D366] text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-full hover:bg-[#20ba59] shadow-sm"
                  >
                    Confirm on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <h3 className="font-heading font-bold text-[#111111] text-base mb-1">
                    Step 1: What is Your Requirement?
                  </h3>
                  <p className="text-xs text-[#6B665F] mb-4">Choose whether you want to sell your vehicle or request an RTO valuation</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      { id: 'sell_vehicle', label: 'Sell My Vehicle' },
                      { id: 'consultancy_valuation', label: 'RTO / Valuation' }
                    ].map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => handleRequirementSwitch(item.id)}
                        className={`p-3 rounded-full text-xs font-bold border transition-all text-center cursor-pointer ${
                          formData.type === item.id
                            ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                            : 'bg-[#FAF8F5] text-[#111111] border-[#E3DBD0] hover:border-[#2E7D32] hover:text-[#2E7D32]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Freshly keyed Step 2 block so switching option resets all inputs cleanly */}
                <div key={formData.type} ref={step2Ref} className="scroll-mt-24">
                {isRtoMode ? (
                  <div className="pt-4 border-t border-[#E3DBD0] space-y-4">
                    <div>
                      <h3 className="font-heading font-bold text-[#111111] text-base mb-1">
                        Step 2: Indian RTO &amp; Valuation Details
                      </h3>
                      <p className="text-xs text-[#6B665F]">
                        Enter your RC book details for accurate Indian RTO transfer, NOC, hypothecation, or fair market valuation.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">Registration Number (RC No.) *</label>
                        <input
                          type="text"
                          name="regNumber"
                          required
                          placeholder="e.g. TN 33 AB 1234"
                          value={formData.regNumber}
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase();
                            setFormData(prev => ({ ...prev, regNumber: val }));
                            if (fieldErrors.regNumber) setFieldErrors(prev => ({ ...prev, regNumber: '' }));
                          }}
                          aria-invalid={Boolean(fieldErrors.regNumber)}
                          className={`w-full text-xs uppercase notranslate bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                            fieldErrors.regNumber ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                          }`}
                        />
                        {fieldErrors.regNumber && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.regNumber}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">RTO Office / Code &amp; State *</label>
                        <input
                          type="text"
                          name="rtoOffice"
                          required
                          placeholder="e.g. TN-33 Erode West, Tamil Nadu"
                          value={formData.rtoOffice}
                          onChange={handleChange}
                          aria-invalid={Boolean(fieldErrors.rtoOffice)}
                          className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                            fieldErrors.rtoOffice ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                          }`}
                        />
                        {fieldErrors.rtoOffice && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.rtoOffice}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">RTO Service Needed *</label>
                        <select
                          name="rtoService"
                          value={formData.rtoService}
                          onChange={handleChange}
                          className="w-full text-xs font-medium bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                        >
                          <option value="Fair Market Valuation">Fair Market Valuation</option>
                          <option value="RC Ownership Transfer (Form 29/30)">RC Ownership Transfer (Form 29/30)</option>
                          <option value="Interstate NOC (Form 28)">Interstate NOC (Form 28)</option>
                          <option value="Hypothecation Cancellation (Form 35)">Hypothecation Cancellation (Form 35)</option>
                          <option value="Fitness Certificate (FC) Renewal">Fitness Certificate (FC) Renewal</option>
                          <option value="Duplicate RC / Tax Status">Duplicate RC / Tax Status</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">Vehicle Class *</label>
                        <select
                          name="vehicleType"
                          value={formData.vehicleType}
                          onChange={handleChange}
                          className="w-full text-xs font-medium bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                        >
                          <option value="tractor">Agricultural Tractor</option>
                          <option value="car">LMV (Car / SUV)</option>
                          <option value="truck">LGV / Commercial Truck</option>
                          <option value="agro_equipment">Trailer / Agro Equipment</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">Owner Serial No.</label>
                        <select
                          name="ownerSerial"
                          value={formData.ownerSerial}
                          onChange={handleChange}
                          className="w-full text-xs font-medium bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                        >
                          <option value="1st Owner">1st Owner</option>
                          <option value="2nd Owner">2nd Owner</option>
                          <option value="3rd Owner">3rd Owner</option>
                          <option value="4th+ Owner">4th+ Owner</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">Registration Year *</label>
                        <input
                          type="number"
                          name="year"
                          min="1980"
                          max={new Date().getFullYear()}
                          value={formData.year}
                          onChange={handleChange}
                          aria-invalid={Boolean(fieldErrors.year)}
                          className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                            fieldErrors.year ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                          }`}
                        />
                        {fieldErrors.year && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.year}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">Hypothecation / Loan Status</label>
                        <select
                          name="hypothecationStatus"
                          value={formData.hypothecationStatus}
                          onChange={handleChange}
                          className="w-full text-xs font-medium bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                        >
                          <option value="No Loan / Clear Title">No Loan / Clear Title</option>
                          <option value="Active Bank Loan">Active Bank Loan</option>
                          <option value="Loan Closed (Pending Form 35)">Loan Closed (Pending Form 35)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">Insurance Status</label>
                        <select
                          name="insuranceStatus"
                          value={formData.insuranceStatus}
                          onChange={handleChange}
                          className="w-full text-xs font-medium bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                        >
                          <option value="Valid">Valid</option>
                          <option value="Expired">Expired</option>
                          <option value="Not Sure">Not Sure</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">Chassis No. (Optional)</label>
                        <input
                          type="text"
                          name="chassisNo"
                          placeholder="Full or last 5 digits"
                          value={formData.chassisNo}
                          onChange={handleChange}
                          className="w-full text-xs uppercase notranslate bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">Engine No. (Optional)</label>
                        <input
                          type="text"
                          name="engineNo"
                          placeholder="Full or last 5 digits"
                          value={formData.engineNo}
                          onChange={handleChange}
                          className="w-full text-xs uppercase notranslate bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">FC Validity (Optional)</label>
                        <input
                          type="text"
                          name="fcValidity"
                          placeholder="e.g. Dec 2028"
                          value={formData.fcValidity}
                          onChange={handleChange}
                          className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">Additional RTO Notes (Optional)</label>
                      <textarea
                        rows="2"
                        name="notes"
                        placeholder="Mention buyer/seller state, pending tax/challan, or any special RC transfer questions..."
                        value={formData.notes}
                        onChange={handleChange}
                        className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl p-3 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                      ></textarea>
                    </div>
                  </div>
                ) : (
                /* Step 2: Vehicle Details (Sell My Vehicle) */
                <div className="pt-4 border-t border-[#E3DBD0]">
                  <h3 className="font-heading font-bold text-[#111111] text-base mb-1">
                    Step 2: Vehicle Specifications
                  </h3>
                  <p className="text-xs text-[#6B665F] mb-4">Provide basic information about the machinery</p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Category */}
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">Type *</label>
                      <select
                        name="vehicleType"
                        value={formData.vehicleType}
                        onChange={handleChange}
                        className="w-full text-xs font-medium bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                      >
                        <option value="tractor">🚜 Tractor</option>
                        <option value="car">🚗 Car / Utility</option>
                        <option value="truck">🚚 Truck / Commercial</option>
                        <option value="agro_equipment">🌾 Tractor Agro Equipment</option>
                      </select>
                    </div>

                    {/* Brand */}
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">Manufacturer *</label>
                      <select
                        name="brand"
                        value={formData.brand}
                        onChange={handleChange}
                        className="w-full text-xs font-medium bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                      >
                        <option value="Mahindra">Mahindra</option>
                        <option value="Swaraj">Swaraj</option>
                        <option value="John Deere">John Deere</option>
                        <option value="Sonalika">Sonalika</option>
                        <option value="Massey Ferguson">Massey Ferguson</option>
                        <option value="Eicher">Eicher</option>
                        <option value="Maruti Suzuki">Maruti Suzuki</option>
                        <option value="Hyundai">Hyundai</option>
                        <option value="Tata">Tata Motors</option>
                        <option value="Toyota">Toyota</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Model Name */}
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">Model Name / HP *</label>
                      <input
                        type="text"
                        name="modelName"
                        required
                        placeholder="e.g. 575 DI, 855 FE, Bolero ZLX..."
                        value={formData.modelName}
                        onChange={handleChange}
                        aria-invalid={Boolean(fieldErrors.modelName)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                          fieldErrors.modelName ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                        }`}
                      />
                      {fieldErrors.modelName && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.modelName}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                    {/* Year */}
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">Manufacturing Year</label>
                      <input
                        type="number"
                        name="year"
                        min="1980"
                        max={new Date().getFullYear() + 1}
                        value={formData.year}
                        onChange={handleChange}
                        aria-invalid={Boolean(fieldErrors.year)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                          fieldErrors.year ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                        }`}
                      />
                      {fieldErrors.year && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.year}</p>}
                    </div>

                    {/* Expected Price */}
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">Expected Price (₹)</label>
                      <input
                        type="number"
                        name="expectedPrice"
                        min="1000"
                        placeholder="e.g. 420000"
                        value={formData.expectedPrice}
                        onChange={handleChange}
                        aria-invalid={Boolean(fieldErrors.expectedPrice)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                          fieldErrors.expectedPrice ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                        }`}
                      />
                      {fieldErrors.expectedPrice && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.expectedPrice}</p>}
                    </div>

                    {/* Condition */}
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">Current Condition</label>
                      <select
                        name="condition"
                        value={formData.condition}
                        onChange={handleChange}
                        className="w-full text-xs font-medium bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                      >
                        <option value="Excellent">Excellent (Like New)</option>
                        <option value="Very Good">Very Good (Clean Engine)</option>
                        <option value="Good">Good (Working Order)</option>
                        <option value="Fair">Fair (Needs Minor Service)</option>
                      </select>
                    </div>
                  </div>

                  {/* Machine notes */}
                  <div className="mt-4">
                    <label className="block text-xs font-bold text-[#111111] mb-1">Hours / KMs Run, Tyres &amp; RTO State</label>
                    <textarea
                      rows="3"
                      name="notes"
                      placeholder="Mention meter hours/km, insurance validity, RTO passing (e.g. TN-30, MH-12, PB-10), and major maintenance done..."
                      value={formData.notes}
                      onChange={handleChange}
                      className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl p-3 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                    ></textarea>
                  </div>
                </div>
                )}

                {/* Step 3: Photos Upload to Backend */}
                <div className="pt-4 border-t border-[#E3DBD0]">
                  <h3 className="font-heading font-bold text-[#111111] text-base mb-1">
                    {isRtoMode ? 'Step 3: RC Book & Document Photos (Optional)' : 'Step 3: Vehicle Photos (Optional)'}
                  </h3>
                  <p className="text-xs text-[#6B665F] mb-4">
                    {isRtoMode
                      ? 'Upload clear photos of RC book (front & back), insurance copy, or vehicle number plate for faster RTO verification.'
                      : 'Upload clear photos of front, side, meter dashboard, engine, and tyres to get an instant higher valuation.'}
                  </p>

                  <div className="border-2 border-dashed border-[#E3DBD0] bg-[#FAF8F5] rounded-2xl p-6 text-center hover:bg-[#EFE9DF] transition-colors relative">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      disabled={uploadingPhotos}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="flex flex-col items-center pointer-events-none">
                      <UploadCloud className="w-8 h-8 text-[#111111] mb-2" />
                      <span className="text-xs font-bold text-[#111111]">
                        {uploadingPhotos ? 'Uploading Images to Server...' : 'Click or Drag & Drop Photos Here'}
                      </span>
                      <span className="text-[11px] text-[#6B665F] mt-1">
                        PNG, JPG, JPEG up to 10MB each (Saved into backend storage)
                      </span>
                    </div>
                  </div>

                  {/* Uploaded Preview Grid */}
                  {uploadedPhotos.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
                      {uploadedPhotos.map((url, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-[#E3DBD0] group">
                          <img src={url} alt={`Uploaded ${idx}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removePhoto(idx)}
                            className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-90 hover:opacity-100"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                </div>

                {/* Step 4: Contact Details */}
                <div className="pt-4 border-t border-[#E3DBD0]">
                  <h3 className="font-heading font-bold text-[#111111] text-base mb-1">
                    Step 4: Contact Information
                  </h3>
                  <p className="text-xs text-[#6B665F] mb-4">
                    {isRtoMode
                      ? 'Where should our RTO & valuation specialist send your report?'
                      : 'Where should our vehicle valuation specialist send the quote?'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">Your Full Name *</label>
                      <input
                        type="text"
                        name="name"
                        required
                        placeholder="e.g. Ramesh Kumar"
                        value={formData.name}
                        onChange={handleChange}
                        aria-invalid={Boolean(fieldErrors.name)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                          fieldErrors.name ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                        }`}
                      />
                      {fieldErrors.name && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.name}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">Mobile Number (WhatsApp) *</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        maxLength={14}
                        placeholder="e.g. 9865899228"
                        value={formData.phone}
                        onChange={handleChange}
                        aria-invalid={Boolean(fieldErrors.phone)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                          fieldErrors.phone ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                        }`}
                      />
                      {fieldErrors.phone && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.phone}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">City / District / State *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        placeholder="e.g. Coimbatore, Tamil Nadu"
                        value={formData.city}
                        onChange={handleChange}
                        aria-invalid={Boolean(fieldErrors.city)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                          fieldErrors.city ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                        }`}
                      />
                      {fieldErrors.city && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.city}</p>}
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center gap-2 border border-red-200">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#2E7D32] hover:bg-[#236628] disabled:bg-slate-300 text-white font-semibold py-3.5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <FileCheck className="w-4 h-4 text-white" />
                  <span>{submitting ? 'Submitting Valuation Request...' : 'Get Instant Market Price Valuation'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Info Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-[#E3DBD0] space-y-4">
              <h3 className="font-heading font-bold text-[#111111] text-base">
                Why Sell or Value With Balaji?
              </h3>

              <div className="space-y-4 text-xs text-[#6B665F]">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#EAF3EB] text-[#2E7D32] flex items-center justify-center flex-shrink-0 font-bold border border-[#C8E0CD]">
                    ₹
                  </div>
                  <div>
                    <div className="font-bold text-[#111111]">Spot Cash &amp; Fast Settlement</div>
                    <p className="text-[11px] text-[#6B665F] mt-0.5">
                      Upon physical inspection at your location or our yard, payment is completed within 2 hours.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#EAF3EB] text-[#2E7D32] flex items-center justify-center flex-shrink-0 font-bold border border-[#C8E0CD]">
                    ✓
                  </div>
                  <div>
                    <div className="font-bold text-[#111111]">100% RTO Legal Release</div>
                    <p className="text-[11px] text-[#6B665F] mt-0.5">
                      We issue official seller release receipts and take full legal custody of subsequent transfer obligations.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#EAF3EB] text-[#2E7D32] flex items-center justify-center flex-shrink-0 font-bold border border-[#C8E0CD]">
                    ★
                  </div>
                  <div>
                    <div className="font-bold text-[#111111]">Pan-India Buyer Network</div>
                    <p className="text-[11px] text-[#6B665F] mt-0.5">
                      Direct access to genuine farmers and commercial operators who value clean, well-kept machines.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E3DBD0]">
                <div className="text-[11px] text-[#6B665F] mb-2 font-medium">Need urgent assistance?</div>
                <a
                  href="tel:+919865899228"
                  className="group w-full bg-[#FAF8F5] hover:bg-[#2E7D32] text-[#111111] hover:text-white font-bold text-xs uppercase tracking-wider px-5 py-3.5 rounded-full border border-[#E3DBD0] hover:border-[#2E7D32] flex items-center justify-center gap-3 text-center leading-snug transition-colors"
                >
                  <PhoneCall className="w-4 h-4 shrink-0 text-[#2E7D32] group-hover:text-white transition-colors" />
                  <span className="flex flex-col items-center">
                    <span>Call Valuation Desk</span>
                    <span className="notranslate flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
                      <span className="whitespace-nowrap">+91 98658 99228</span>
                      <span className="hidden sm:inline">/</span>
                      <span className="whitespace-nowrap">+91 88706 88998</span>
                    </span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

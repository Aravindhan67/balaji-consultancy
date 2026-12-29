import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatINR, formatDate } from '../utils/formatters';
import { resolveImageUrl } from '../utils/imageUrl';
import {
  validateName,
  validateEmail,
  validatePassword,
  validateText,
  validatePositiveNumber,
  validateYear,
  hasFormErrors
} from '../utils/formValidation';
import { 
  Package, 
  MessageSquare, 
  FileCheck, 
  Plus, 
  Trash2, 
  Edit, 
  LogOut, 
  Upload, 
  CheckCircle2, 
  X, 
  PhoneCall, 
  RefreshCw, 
  IndianRupee,
  Layers,
  Search,
  ExternalLink,
  Camera,
  Image as ImageIcon,
  BarChart3,
  Archive,
  Download,
  Users,
  UserPlus,
  ShieldCheck
} from 'lucide-react';
import { Logo } from '../components/Logo';
import SpotlightCard from '../components/SpotlightCard';
import ShimmerButton from '../components/ShimmerButton';
import NumberTicker from '../components/NumberTicker';
import AdminAnalytics from '../components/AdminAnalytics';

export const AdminDashboard = () => {
  const { admin, logout, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('inventory');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [quoteFilter, setQuoteFilter] = useState('all');
  const [soldAudits, setSoldAudits] = useState([]);
  const [soldAuditTotal, setSoldAuditTotal] = useState(0);
  const [adminUsers, setAdminUsers] = useState([]);
  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', password: '', role: 'Admin' });
  const [userErrors, setUserErrors] = useState({});
  const [userFormMsg, setUserFormMsg] = useState({ type: '', text: '' });
  const [savingUser, setSavingUser] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modal State for Add / Edit Product
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [approvingQuotationId, setApprovingQuotationId] = useState(null);
  const RC_BOOK_SPEC_KEYS = [
    'Regn. Number',
    'Date of Regn.',
    'Regn. Validity',
    'Owner Serial',
    'Owner Name',
    'Chassis No.',
    'Engine No.',
    'Fuel Used',
    'Tax Up To'
  ];

  const [productForm, setProductForm] = useState({
    title: '',
    category: 'tractor',
    subCategory: 'second_hand_vehicle',
    brand: '',
    modelYear: new Date().getFullYear(),
    price: '',
    condition: 'Excellent',
    fuelType: 'Diesel',
    rtoPassing: 'Verified All-India NOC',
    ownership: '1st Owner',
    regnNumber: '',
    regnDate: '',
    regnValidity: '',
    ownerName: '',
    chassisNo: '',
    engineNo: '',
    taxValidity: '',
    location: 'Balaji Yard, Tamil Nadu',
    status: 'available',
    images: []
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isDraggingImages, setIsDraggingImages] = useState(false);
  const [productErrors, setProductErrors] = useState({});
  const [productFormError, setProductFormError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, prodRes, enqRes, quotRes, auditRes, usersRes] = await Promise.all([
        api.getAdminStats(),
        api.getProducts(),
        api.getEnquiries(),
        api.getQuotations(),
        api.getSoldAudits(),
        api.getAdminUsers()
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (prodRes.success) setProducts(prodRes.data);
      if (enqRes.success) setEnquiries(prodRes.data ? enqRes.data : []);
      if (quotRes.success) setQuotations(quotRes.data || []);
      if (auditRes.success) {
        setSoldAudits(auditRes.data || []);
        setSoldAuditTotal(auditRes.totalSoldValue || 0);
      }
      if (usersRes.success) setAdminUsers(usersRes.data || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated]);

  const handleAddNew = () => {
    setEditingProduct(null);
    setApprovingQuotationId(null);
    setProductErrors({});
    setProductFormError('');
    setProductForm({
      title: '',
      category: 'tractor',
      subCategory: 'second_hand_vehicle',
      brand: 'Mahindra',
      modelYear: 2021,
      price: '',
      condition: 'Excellent',
      fuelType: 'Diesel',
      rtoPassing: 'RTO Salem (TN-30)',
      ownership: '1st Owner',
      regnNumber: '',
      regnDate: '',
      regnValidity: '',
      ownerName: '',
      chassisNo: '',
      engineNo: '',
      taxValidity: 'LTT (Life Time Tax)',
      location: 'Balaji Yard, Tamil Nadu',
      status: 'available',
      images: [],
      customFields: []
    });
    setShowProductModal(true);
  };

  const handleEdit = (prod) => {
    setEditingProduct(prod);
    setApprovingQuotationId(null);
    setProductErrors({});
    setProductFormError('');
    const specsObj = prod.specs && typeof prod.specs === 'object' ? prod.specs : {};
    const existingSpecs = Object.entries(specsObj)
      .filter(([label]) => !RC_BOOK_SPEC_KEYS.includes(label))
      .map(([label, value]) => ({ label, value: String(value ?? '') }));
    setProductForm({
      title: prod.title || '',
      category: prod.category || 'tractor',
      subCategory: prod.subCategory || 'second_hand_vehicle',
      brand: prod.brand || '',
      modelYear: prod.modelYear || 2021,
      price: prod.price || '',
      condition: prod.condition || 'Excellent',
      fuelType: specsObj['Fuel Used'] || prod.fuelType || 'Diesel',
      rtoPassing: prod.rtoPassing || '',
      ownership: specsObj['Owner Serial'] || prod.ownership || '1st Owner',
      regnNumber: specsObj['Regn. Number'] || '',
      regnDate: specsObj['Date of Regn.'] || '',
      regnValidity: specsObj['Regn. Validity'] || '',
      ownerName: specsObj['Owner Name'] || '',
      chassisNo: specsObj['Chassis No.'] || '',
      engineNo: specsObj['Engine No.'] || '',
      taxValidity: specsObj['Tax Up To'] || '',
      location: prod.location || 'Balaji Yard, Tamil Nadu',
      status: prod.status || 'available',
      images: prod.images || [],
      customFields: existingSpecs
    });
    setShowProductModal(true);
  };

  const handleApproveSellQuoteToStock = (q) => {
    const validCategories = ['tractor', 'car', 'truck', 'agro_equipment'];
    const mappedCategory = validCategories.includes(q.vehicleType) ? q.vehicleType : 'tractor';
    const conditionMap = {
      'Like New': 'Like New',
      Excellent: 'Excellent',
      'Very Good': 'Excellent',
      Good: 'Good',
      Fair: 'Good',
      'Certified Refurbished': 'Certified Refurbished'
    };
    const numericPrice = Number(String(q.expectedPrice || '').replace(/[^\d.]/g, '')) || '';
    const titleParts = [q.year, q.brand, q.modelName].filter(Boolean).join(' ').trim();

    setEditingProduct(null);
    setApprovingQuotationId(q._id);
    setProductErrors({});
    setProductFormError('');
    setProductForm({
      title: titleParts || 'Certified Pre-Owned Vehicle',
      category: mappedCategory,
      subCategory: 'second_hand_vehicle',
      brand: q.brand || '',
      modelYear: q.year || new Date().getFullYear(),
      price: numericPrice,
      condition: conditionMap[q.condition] || 'Excellent',
      fuelType: 'Diesel',
      rtoPassing: 'Verified All-India NOC',
      ownership: '1st Owner',
      regnNumber: '',
      regnDate: '',
      regnValidity: '',
      ownerName: q.name || '',
      chassisNo: '',
      engineNo: '',
      taxValidity: 'LTT (Life Time Tax)',
      location: q.city || 'Balaji Yard, Tamil Nadu',
      status: 'available',
      images: Array.isArray(q.photos) ? q.photos.filter(Boolean) : [],
      customFields: q.notes ? [{ label: 'Seller Notes', value: q.notes }] : []
    });
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this vehicle and its photos from the database?')) return;
    try {
      const res = await api.deleteProduct(id);
      if (res.success) {
        setProducts(prev => prev.filter(p => p._id !== id));
        loadAllData();
      } else {
        alert(res.message || 'Failed to delete product');
      }
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const fileInputRef = useRef(null);

  const handleImageUpload = async (e) => {
    const rawFiles = Array.from(e.target.files || []);
    if (rawFiles.length === 0) return;

    const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB limit
    const oversized = rawFiles.filter((f) => f.size > MAX_IMAGE_BYTES);
    const filesToUpload = rawFiles.filter((f) => f.size <= MAX_IMAGE_BYTES);

    if (oversized.length > 0) {
      alert(
        `The following image(s) exceed the 10 MB limit and were skipped:\n${oversized
          .map((f) => `• ${f.name} (${(f.size / (1024 * 1024)).toFixed(1)} MB)`)
          .join('\n')}`
      );
    }
    if (filesToUpload.length === 0) {
      if (e.target) e.target.value = '';
      return;
    }

    const readAsBase64 = (file) => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

    setUploadingImage(true);
    try {
      if (filesToUpload.length === 1) {
        const file = filesToUpload[0];
        const res = await api.uploadSingleImage(file);
        let finalUrl = (res && res.success && res.url) ? res.url : null;
        if (!finalUrl) {
          finalUrl = await readAsBase64(file);
        }
        if (finalUrl) {
          setProductForm(prev => ({
            ...prev,
            images: [...prev.images, finalUrl]
          }));
        } else {
          alert('Could not process the selected image.');
        }
      } else {
        const res = await api.uploadMultipleImages(filesToUpload);
        let finalUrls = (res && res.success && Array.isArray(res.urls) && res.urls.length > 0) ? res.urls : null;
        if (!finalUrls || finalUrls.length === 0) {
          finalUrls = await Promise.all(filesToUpload.map(readAsBase64));
          finalUrls = finalUrls.filter(Boolean);
        }
        if (finalUrls && finalUrls.length > 0) {
          setProductForm(prev => ({
            ...prev,
            images: [...prev.images, ...finalUrls]
          }));
        } else {
          alert('Could not process the selected images.');
        }
      }
    } catch (err) {
      console.warn('Backend upload notice, using local image encoding:', err);
      try {
        const fallbackUrls = await Promise.all(filesToUpload.map(readAsBase64));
        const valid = fallbackUrls.filter(Boolean);
        if (valid.length > 0) {
          setProductForm(prev => ({
            ...prev,
            images: [...prev.images, ...valid]
          }));
        }
      } catch (_) {
        alert('Error uploading image(s): ' + err.message);
      }
    } finally {
      setUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleRemoveImage = (index) => {
    setProductForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setProductForm(prev => ({
      ...prev,
      images: [...prev.images, trimmed]
    }));
    setImageUrlInput('');
  };

  const handleDropImages = async (e) => {
    e.preventDefault();
    setIsDraggingImages(false);
    const droppedFiles = Array.from(e.dataTransfer?.files || []).filter(f =>
      /\.(jpe?g|png|webp|gif)$/i.test(f.name) || f.type.startsWith('image/')
    );
    if (droppedFiles.length > 0) {
      await handleImageUpload({ target: { files: droppedFiles } });
    }
  };

  const handleAddCustomField = () => {
    setProductForm(prev => ({
      ...prev,
      customFields: [...(prev.customFields || []), { label: '', value: '' }]
    }));
  };

  const handleCustomFieldChange = (index, key, val) => {
    setProductForm(prev => ({
      ...prev,
      customFields: (prev.customFields || []).map((item, i) =>
        i === index ? { ...item, [key]: val } : item
      )
    }));
  };

  const handleRemoveCustomField = (index) => {
    setProductForm(prev => ({
      ...prev,
      customFields: (prev.customFields || []).filter((_, i) => i !== index)
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const isEquip = productForm.category === 'agro_equipment';
    const errors = {
      title: validateText(productForm.title, 'Product Name', { required: true, min: 3, max: 140 }),
      brand: validateText(productForm.brand, 'Brand', { required: true, min: 2, max: 60 }),
      ...(isEquip ? {} : {
        price: validatePositiveNumber(productForm.price, 'Price', { required: true, min: 1000 }),
        modelYear: validateYear(productForm.modelYear, { required: false, min: 1980 })
      }),
      images: !productForm.images || productForm.images.length === 0
        ? 'Please upload or add at least 1 photo.'
        : ''
    };

    if (hasFormErrors(errors)) {
      setProductErrors(errors);
      setProductFormError('Please fix the highlighted fields before saving.');
      return;
    }

    setProductErrors({});
    setProductFormError('');

    try {
      const specsObj = {};
      if (!isEquip) {
        if (productForm.regnNumber?.trim()) specsObj['Regn. Number'] = productForm.regnNumber.trim().toUpperCase();
        if (productForm.regnDate?.trim()) specsObj['Date of Regn.'] = productForm.regnDate.trim();
        if (productForm.regnValidity?.trim()) specsObj['Regn. Validity'] = productForm.regnValidity.trim();
        if (productForm.ownership?.trim()) specsObj['Owner Serial'] = productForm.ownership.trim();
        if (productForm.ownerName?.trim()) specsObj['Owner Name'] = productForm.ownerName.trim();
        if (productForm.chassisNo?.trim()) specsObj['Chassis No.'] = productForm.chassisNo.trim().toUpperCase();
        if (productForm.engineNo?.trim()) specsObj['Engine No.'] = productForm.engineNo.trim().toUpperCase();
        if (productForm.fuelType?.trim()) specsObj['Fuel Used'] = productForm.fuelType.trim();
        if (productForm.taxValidity?.trim()) specsObj['Tax Up To'] = productForm.taxValidity.trim();

        (productForm.customFields || []).forEach(({ label, value }) => {
          const cleanLabel = (label || '').trim();
          const cleanValue = (value || '').trim();
          if (cleanLabel && cleanValue) {
            specsObj[cleanLabel] = cleanValue;
          }
        });
      }

      const {
        customFields,
        regnNumber,
        regnDate,
        regnValidity,
        ownerName,
        chassisNo,
        engineNo,
        taxValidity,
        ...restForm
      } = productForm;
      const payload = isEquip
        ? {
            title: productForm.title.trim(),
            category: 'agro_equipment',
            brand: productForm.brand.trim(),
            images: productForm.images,
            status: productForm.status || 'available',
            featured: Boolean(productForm.featured),
            price: 0,
            specs: {}
          }
        : {
            ...restForm,
            title: productForm.title.trim(),
            brand: productForm.brand.trim(),
            specs: specsObj,
            status: productForm.status || 'available',
            price: Number(productForm.price),
            modelYear: productForm.modelYear ? Number(productForm.modelYear) : undefined
          };

      if (editingProduct) {
        const res = await api.updateProduct(editingProduct._id, payload);
        if (res.success) {
          setShowProductModal(false);
          loadAllData();
        } else {
          setProductFormError(res.message || 'Failed to update product.');
        }
      } else {
        const res = await api.createProduct(payload);
        if (res.success) {
          if (approvingQuotationId) {
            await api.updateQuotationStatus(approvingQuotationId, 'deal_made');
            setApprovingQuotationId(null);
          }
          setShowProductModal(false);
          loadAllData();
        } else {
          setProductFormError(res.message || 'Failed to create product.');
        }
      }
    } catch (err) {
      setProductFormError('Failed to save product. Please try again.');
    }
  };

  const handleProductStatus = async (id, status) => {
    try {
      setProducts(prev => prev.map(p => p._id === id ? { ...p, status } : p));
      const res = await api.updateProduct(id, { status });
      if (!res.success) {
        alert('Failed to update product status: ' + (res.message || 'Please try again'));
        loadAllData();
      } else if (status === 'sold') {
        loadAllData();
      }
    } catch (err) {
      alert('Failed to update product status');
      loadAllData();
    }
  };

  const handleExportSoldAuditCsv = () => {
    if (!soldAudits.length) return;
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['Title', 'Brand', 'Category', 'Model Year', 'Sold Price (INR)', 'Run', 'RTO', 'Action', 'Recorded By', 'Sold Date'];
    const rows = soldAudits.map((a) => [
      a.title,
      a.brand,
      a.category,
      a.modelYear || '',
      a.soldPrice,
      a.kmOrHours || '',
      a.rtoPassing || '',
      a.action,
      a.soldBy || '',
      a.soldAt ? new Date(a.soldAt).toLocaleString('en-IN') : ''
    ].map(escapeCsv).join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `balaji-sold-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleEnquiryStatus = async (id, status) => {
    try {
      const res = await api.updateEnquiryStatus(id, status);
      if (res.success) {
        setEnquiries(prev => prev.map(e => e._id === id ? { ...e, status } : e));
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleQuotationStatus = async (id, status) => {
    try {
      const res = await api.updateQuotationStatus(id, status);
      if (res.success) {
        setQuotations(prev => prev.map(q => q._id === id ? { ...q, status } : q));
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleCreateAdminUser = async (e) => {
    e.preventDefault();
    const errors = {
      name: validateName(newUserForm.name, 'Full Name'),
      email: validateEmail(newUserForm.email, true),
      password: validatePassword(newUserForm.password, 6)
    };
    if (hasFormErrors(errors)) {
      setUserErrors(errors);
      setUserFormMsg({ type: 'error', text: 'Please fix the highlighted fields.' });
      return;
    }

    setSavingUser(true);
    setUserErrors({});
    setUserFormMsg({ type: '', text: '' });
    try {
      const res = await api.createAdminUser({
        name: newUserForm.name.trim(),
        email: newUserForm.email.trim().toLowerCase(),
        password: newUserForm.password,
        role: newUserForm.role
      });
      if (res.success) {
        setNewUserForm({ name: '', email: '', password: '', role: 'Admin' });
        setUserFormMsg({ type: 'success', text: 'Admin user added successfully! They can now sign in at /admin/login.' });
        loadAllData();
      } else {
        setUserFormMsg({ type: 'error', text: res.message || 'Failed to add admin user.' });
      }
    } catch (err) {
      setUserFormMsg({ type: 'error', text: 'Network error while creating admin user.' });
    } finally {
      setSavingUser(false);
    }
  };

  const handleDeleteAdminUser = async (user) => {
    if (!window.confirm(`Remove admin access for ${user.name} (${user.email})?`)) return;
    const res = await api.deleteAdminUser(user._id);
    if (res.success) {
      setAdminUsers((prev) => prev.filter((u) => u._id !== user._id));
    } else {
      alert(res.message || 'Could not remove admin user');
    }
  };

  if (authLoading || !isAuthenticated) {
    return <div className="p-8 text-center text-xs font-semibold">Verifying staff credentials...</div>;
  }

  return (
    <div className="min-h-screen bg-[#F5F1EB] text-[#111111]">
      <div className="w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-5 sm:space-y-8">
        {/* Top Admin Header - User Panel Editorial Theme */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-[#E3DBD0] shadow-xs">
          <div className="space-y-2 w-full md:w-auto">
            <div className="flex flex-wrap items-center gap-2">
              <Logo size="small" showTagline={false} asLink={false} />
              <span className="text-[10px] font-bold text-[#2E7D32] uppercase tracking-widest bg-[#EAF3EB] px-2.5 sm:px-3 py-1 rounded-full border border-[#C8E0CD]">
                Management Portal
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-[#6B665F] bg-[#FAF8F5] px-2.5 py-0.5 rounded-full border border-[#E3DBD0]">
                Storage: {stats?.dbMode || 'Active'}
              </span>
            </div>
            <h1 className="font-heading font-black text-xl sm:text-2xl lg:text-3xl text-[#111111] tracking-tight">
              Balaji Auto &amp; Agro Administration
            </h1>
            <p className="text-xs text-[#6B665F] break-all sm:break-normal">
              Logged in as <strong className="text-[#111111]">{admin?.email}</strong> ({admin?.role})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-start md:justify-end">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="taste-btn flex items-center gap-1.5 bg-[#FAF8F5] hover:bg-[#EAE3D7] text-[#111111] font-bold text-xs px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full border border-[#E3DBD0] transition-colors"
              title="Open customer website in new tab"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#2E7D32]" />
              <span>View Public Site</span>
            </a>
            <button
              onClick={loadAllData}
              className="p-2 sm:p-2.5 rounded-full bg-[#FAF8F5] hover:bg-[#EAE3D7] text-[#111111] transition-colors border border-[#E3DBD0] cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 sm:gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full transition-all shadow-xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Analytics Metric Cards - User Panel SpotlightCards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <SpotlightCard className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E3DBD0] shadow-xs hover:border-[#2E7D32]/60">
            <div className="text-[10px] sm:text-[11px] font-bold text-[#6B665F] uppercase tracking-wider">Total Inventory</div>
            <div className="font-heading font-black text-xl sm:text-2xl lg:text-3xl text-[#111111] mt-1">
              <NumberTicker value={products.filter(p => p && p.category !== 'spare_part').length} />
            </div>
            <div className="text-[10px] sm:text-[11px] text-[#2E7D32] font-bold mt-1 leading-snug">
              {products.filter(p => p.category === 'tractor').length} Tractors • {products.filter(p => p.category === 'car').length} Cars • {products.filter(p => p.category === 'truck').length} Trucks
            </div>
          </SpotlightCard>

          <SpotlightCard className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E3DBD0] shadow-xs hover:border-[#2E7D32]/60">
            <div className="text-[10px] sm:text-[11px] font-bold text-[#6B665F] uppercase tracking-wider">Total Yard Valuation</div>
            <div className="font-heading font-black text-lg sm:text-2xl lg:text-3xl text-[#2E7D32] mt-1 break-words">
              {formatINR(products.filter(p => p && p.category !== 'spare_part').reduce((s, p) => s + (Number(p.price) || 0), 0))}
            </div>
            <div className="text-[10px] sm:text-[11px] text-[#6B665F] mt-1">Live active assets</div>
          </SpotlightCard>

          <SpotlightCard className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E3DBD0] shadow-xs hover:border-[#2E7D32]/60">
            <div className="text-[10px] sm:text-[11px] font-bold text-[#6B665F] uppercase tracking-wider">Customer Enquiries</div>
            <div className="font-heading font-black text-xl sm:text-2xl lg:text-3xl text-[#111111] mt-1">
              <NumberTicker value={enquiries.length} />
            </div>
            <div className="text-[10px] sm:text-[11px] text-[#2E7D32] font-bold mt-1">
              {enquiries.filter(e => e.status === 'new').length} New Pending Action
            </div>
          </SpotlightCard>

          <SpotlightCard className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E3DBD0] shadow-xs hover:border-[#2E7D32]/60">
            <div className="text-[10px] sm:text-[11px] font-bold text-[#6B665F] uppercase tracking-wider">Vehicle Quotations</div>
            <div className="font-heading font-black text-xl sm:text-2xl lg:text-3xl text-[#D97706] mt-1">
              <NumberTicker value={quotations.length} />
            </div>
            <div className="text-[10px] sm:text-[11px] text-[#B45309] font-bold mt-1">
              {quotations.filter(q => q.status === 'pending').length} Awaiting Valuation
            </div>
          </SpotlightCard>
        </div>

        {/* Pill Tab Navigation (2x2 Grid on Mobile, Wrapped Pills on Tablet/Desktop) */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 bg-white p-2 rounded-2xl border border-[#E3DBD0] shadow-xs">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`w-full sm:w-auto justify-center px-2.5 sm:px-4 py-2.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              activeTab === 'inventory'
                ? 'bg-[#2E7D32] text-white shadow-xs'
                : 'text-[#6B665F] hover:text-[#111111] hover:bg-[#FAF8F5]'
            }`}
          >
            <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Inventory ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full sm:w-auto justify-center px-2.5 sm:px-4 py-2.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-[#2E7D32] text-white shadow-xs'
                : 'text-[#6B665F] hover:text-[#111111] hover:bg-[#FAF8F5]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Analytics &amp; Graphs</span>
          </button>

          <button
            onClick={() => setActiveTab('enquiries')}
            className={`w-full sm:w-auto justify-center px-2.5 sm:px-4 py-2.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              activeTab === 'enquiries'
                ? 'bg-[#2E7D32] text-white shadow-xs'
                : 'text-[#6B665F] hover:text-[#111111] hover:bg-[#FAF8F5]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Enquiries ({enquiries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('quotations')}
            className={`w-full sm:w-auto justify-center px-2.5 sm:px-4 py-2.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              activeTab === 'quotations'
                ? 'bg-[#2E7D32] text-white shadow-xs'
                : 'text-[#6B665F] hover:text-[#111111] hover:bg-[#FAF8F5]'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Valuations ({quotations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('sold_audit')}
            className={`w-full sm:w-auto justify-center px-2.5 sm:px-4 py-2.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              activeTab === 'sold_audit'
                ? 'bg-[#2E7D32] text-white shadow-xs'
                : 'text-[#6B665F] hover:text-[#111111] hover:bg-[#FAF8F5]'
            }`}
          >
            <Archive className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Sold Audit ({soldAudits.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('admin_users')}
            className={`w-full sm:w-auto justify-center px-2.5 sm:px-4 py-2.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              activeTab === 'admin_users'
                ? 'bg-[#2E7D32] text-white shadow-xs'
                : 'text-[#6B665F] hover:text-[#111111] hover:bg-[#FAF8F5]'
            }`}
          >
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Admin Users ({adminUsers.length})</span>
          </button>
        </div>

        {/* TAB 0: ANALYTICS & GRAPHS */}
        {activeTab === 'analytics' && (
          <AdminAnalytics products={products} enquiries={enquiries} quotations={quotations} />
        )}

        {/* TAB 4: SOLD PRODUCT AUDIT & BACKUP */}
        {activeTab === 'sold_audit' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-[#E3DBD0] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading font-bold text-[#111111] text-lg">Sold Product Audit &amp; Backup</h2>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-[#EAF3EB] text-[#2E7D32] px-2.5 py-0.5 rounded-full border border-[#C8E0CD]">
                    Permanent Record
                  </span>
                </div>
                <p className="text-xs text-[#6B665F]">
                  Total Sold: <strong className="text-[#111111]">{soldAudits.length} units</strong> • Total Revenue:{' '}
                  <strong className="text-[#2E7D32]">{formatINR(soldAuditTotal)}</strong> • Backed up to{' '}
                  <code className="text-[11px] bg-[#FAF8F5] px-1.5 py-0.5 rounded border border-[#E3DBD0]">sold-audit-backup.json</code>
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportSoldAuditCsv}
                disabled={soldAudits.length === 0}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#2E7D32] hover:bg-[#236628] disabled:bg-slate-300 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download CSV Backup</span>
              </button>
            </div>

            {soldAudits.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E3DBD0] p-8 text-center text-xs text-[#6B665F]">
                No sold product audit records yet. Mark any vehicle as Sold Out to automatically create a permanent backup record.
              </div>
            ) : (
              <>
                {/* Mobile Sold Audit Cards */}
                <div className="md:hidden space-y-3">
                  {soldAudits.map((audit) => (
                    <div key={audit._id || audit.productId} className="bg-white rounded-2xl border border-[#E3DBD0] p-4 shadow-xs space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-[#111111] text-sm">{audit.title}</div>
                          <div className="text-[11px] text-[#6B665F]">
                            {audit.brand} • {audit.modelYear || 'N/A'} • {audit.category}
                          </div>
                        </div>
                        <span className="font-bold text-sm text-[#2E7D32] shrink-0">{formatINR(audit.soldPrice)}</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F0EBE3] text-[11px] text-[#6B665F]">
                        <span>Sold: {audit.soldAt ? new Date(audit.soldAt).toLocaleString('en-IN') : 'N/A'}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E3DBD0] font-semibold text-[#111111]">
                          {audit.action === 'DELETED_AFTER_SALE' ? 'Deleted After Sale' : audit.action === 'SYNCED_FROM_DB' ? 'DB Audit Sync' : 'Marked Sold'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Sold Audit Table */}
                <div className="hidden md:block bg-white rounded-3xl border border-[#E3DBD0] shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF8F5] text-[#6B665F] font-bold border-b border-[#E3DBD0] uppercase">
                        <tr>
                          <th className="py-3 px-4">Vehicle &amp; Brand</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Sold Price</th>
                          <th className="py-3 px-4">Sold Date &amp; Time</th>
                          <th className="py-3 px-4">Specs / RTO</th>
                          <th className="py-3 px-4">Audit Event</th>
                          <th className="py-3 px-4">Recorded By</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0EBE3]">
                        {soldAudits.map((audit) => (
                          <tr key={audit._id || audit.productId} className="hover:bg-[#FAF8F5]/60">
                            <td className="py-3 px-4">
                              <div className="font-bold text-[#111111]">{audit.title}</div>
                              <div className="text-[11px] text-[#6B665F]">{audit.brand} • {audit.modelYear || 'N/A'}</div>
                            </td>
                            <td className="py-3 px-4 capitalize text-[#111111] font-medium">
                              {audit.category === 'agro_equipment' ? 'Agriculture Equipment' : audit.category}
                            </td>
                            <td className="py-3 px-4 font-bold text-[#2E7D32]">{formatINR(audit.soldPrice)}</td>
                            <td className="py-3 px-4 text-[#6B665F]">
                              {audit.soldAt ? new Date(audit.soldAt).toLocaleString('en-IN') : 'N/A'}
                            </td>
                            <td className="py-3 px-4 text-[#6B665F]">
                              {audit.kmOrHours || 'N/A'} • {audit.rtoPassing || 'Verified'}
                            </td>
                            <td className="py-3 px-4">
                              <span className="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#EAF3EB] text-[#2E7D32] border border-[#C8E0CD]">
                                {audit.action === 'DELETED_AFTER_SALE' ? 'Deleted After Sale' : audit.action === 'SYNCED_FROM_DB' ? 'DB Audit Sync' : 'Marked Sold'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-[#6B665F]">{audit.soldBy || 'Admin'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

      {/* TAB 1: INVENTORY MANAGEMENT */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-heading font-bold text-[#111111] text-lg">Manage Stock</h2>
            <ShimmerButton
              onClick={handleAddNew}
              variant="primary"
              className="w-full sm:w-auto px-5 py-2.5 shadow-xs justify-center"
            >
              <Plus className="w-4 h-4" />
              <span>Add Vehicle</span>
            </ShimmerButton>
          </div>

          {/* Mobile Card List (No horizontal scroll on phones) */}
          <div className="md:hidden space-y-3">
            {products.map((prod) => (
              <div key={prod._id} className="bg-white rounded-2xl border border-[#E3DBD0] p-4 shadow-xs space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-16 h-14 rounded-xl bg-slate-100 overflow-hidden border border-[#E3DBD0] shrink-0">
                    <img
                      src={resolveImageUrl(prod.images?.[0]) || '/uploads/tractor-mahindra-575.jpg'}
                      alt={prod.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                        prod.category === 'tractor' ? 'bg-amber-100 text-amber-800' :
                        prod.category === 'car' ? 'bg-blue-100 text-blue-800' :
                        prod.category === 'truck' ? 'bg-indigo-100 text-indigo-800' :
                        prod.category === 'agro_equipment' ? 'bg-emerald-100 text-emerald-800' :
                        'bg-teal-100 text-teal-800'
                      }`}>
                        {prod.category === 'agro_equipment' ? 'Agriculture Equipment' : prod.category}
                      </span>
                      <span className="text-[11px] font-bold text-[#2E7D32]">{formatINR(prod.price)}</span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm leading-snug">{prod.title}</div>
                    <div className="text-[11px] text-[#6B665F] mt-0.5">
                      {prod.brand} • {prod.modelYear} • {prod.kmOrHours || 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F0EBE3]">
                  <select
                    value={prod.status || 'available'}
                    onChange={(e) => handleProductStatus(prod._id, e.target.value)}
                    className={`text-[11px] font-bold uppercase tracking-wider rounded-lg px-2.5 py-1.5 border transition-all cursor-pointer outline-none ${
                      (prod.status || 'available') === 'available'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : prod.status === 'sold'
                        ? 'bg-rose-50 text-rose-800 border-rose-300'
                        : prod.status === 'reserved'
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'bg-blue-50 text-blue-800 border-blue-300'
                    }`}
                  >
                    <option value="available">🟢 Available</option>
                    <option value="reserved">🟡 Reserved</option>
                    <option value="sold">🔴 Sold Out</option>
                    <option value="under_inspection">🔵 Inspection</option>
                  </select>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleEdit(prod)}
                      className="px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(prod._id)}
                      className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                      title="Delete from stock"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block bg-white rounded-3xl border border-[#E3DBD0] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase">
                  <tr>
                    <th className="py-3 px-4">Image</th>
                    <th className="py-3 px-4">Title &amp; Brand</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Year / Run</th>
                    <th className="py-3 px-4">RTO State</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((prod) => (
                    <tr key={prod._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="w-12 h-10 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                          <img
                            src={prod.images?.[0] || '/uploads/tractor-mahindra-575.jpg'}
                            alt={prod.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{prod.title}</div>
                        <div className="text-[11px] text-slate-400">{prod.brand}</div>
                      </td>
                      <td className="py-3 px-4 capitalize">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          prod.category === 'tractor' ? 'bg-amber-100 text-amber-800' :
                          prod.category === 'car' ? 'bg-blue-100 text-blue-800' :
                          prod.category === 'truck' ? 'bg-indigo-100 text-indigo-800' :
                          prod.category === 'agro_equipment' ? 'bg-emerald-100 text-emerald-800' :
                          'bg-teal-100 text-teal-800'
                        }`}>
                          {prod.category === 'agro_equipment' ? 'Agriculture Equipment' : prod.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-blue-800">
                        {formatINR(prod.price)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {prod.modelYear} • {prod.kmOrHours || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {prod.rtoPassing || 'Verified'}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={prod.status || 'available'}
                          onChange={(e) => handleProductStatus(prod._id, e.target.value)}
                          className={`text-[11px] font-bold uppercase tracking-wider rounded-lg px-2 py-1 border transition-all cursor-pointer outline-none ${
                            (prod.status || 'available') === 'available'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 focus:ring-1 focus:ring-emerald-500'
                              : prod.status === 'sold'
                              ? 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100 focus:ring-1 focus:ring-rose-500'
                              : prod.status === 'reserved'
                              ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100 focus:ring-1 focus:ring-amber-500'
                              : 'bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100 focus:ring-1 focus:ring-blue-500'
                          }`}
                        >
                          <option value="available" className="bg-white text-emerald-800 font-bold">🟢 Available</option>
                          <option value="reserved" className="bg-white text-amber-800 font-bold">🟡 Reserved</option>
                          <option value="sold" className="bg-white text-rose-800 font-bold">🔴 Sold Out</option>
                          <option value="under_inspection" className="bg-white text-blue-800 font-bold">🔵 Inspection</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleEdit(prod)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Edit Vehicle"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod._id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete from stock"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOMER ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="space-y-4">
          <h2 className="font-heading font-bold text-[#111111] text-lg">Customer Leads &amp; Messages</h2>
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3DBD0] shadow-xs overflow-hidden">
            {enquiries.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No enquiries received yet.</div>
            ) : (
              <div className="divide-y divide-[#F0EBE3]">
                {enquiries.map((enq) => (
                  <div key={enq._id} className="p-4 sm:p-5 flex flex-col md:flex-row justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{enq.name}</span>
                        <span className="text-xs text-slate-400">• {formatDate(enq.createdAt)}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          enq.status === 'new' ? 'bg-red-100 text-red-800' :
                          enq.status === 'contacted' ? 'bg-blue-100 text-blue-800' :
                          'bg-teal-100 text-teal-800'
                        }`}>
                          {enq.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-semibold text-blue-800">Ph: {enq.phone}</span>
                        {enq.city && <span>City: {enq.city}</span>}
                        {enq.productTitle && <span className="text-amber-800 font-bold">Regarding: {enq.productTitle}</span>}
                      </div>
                      <p className="text-xs text-slate-700 bg-[#FAF8F5] p-2.5 rounded-xl border border-[#E3DBD0] mt-2 break-words">
                        "{enq.message}"
                      </p>
                    </div>

                    <div className="flex flex-wrap md:flex-col items-center md:items-end justify-between gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-[#F0EBE3]">
                      <div className="flex gap-2">
                        <a
                          href={`https://wa.me/91${enq.phone.replace(/[^0-9]/g, '')}?text=Hello%20${enq.name},%20this%20is%20Balaji%20Auto%20&%20Agro%20Consultancy%20regarding%20your%20enquiry.`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#25D366] text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                        <a
                          href={`tel:${enq.phone}`}
                          className="bg-slate-900 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          Call
                        </a>
                      </div>

                      <select
                        value={enq.status}
                        onChange={(e) => handleEnquiryStatus(enq._id, e.target.value)}
                        className="text-[11px] font-semibold bg-[#FAF8F5] border border-[#E3DBD0] rounded-lg px-2.5 py-1.5"
                      >
                        <option value="new">Mark New</option>
                        <option value="contacted">Mark Contacted</option>
                        <option value="closed">Mark Closed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: QUOTATION REQUESTS (Split into Sell, Buy & RTO Valuation sections) */}
      {activeTab === 'quotations' && (() => {
        const sellQuotes = quotations.filter((q) => q.type === 'sell_vehicle');
        const buyQuotes = quotations.filter((q) => q.type === 'buy_quotation');
        const rtoQuotes = quotations.filter((q) => q.type === 'consultancy_valuation');

        const sections = [
          {
            id: 'sell_vehicle',
            title: 'Sell Requests',
            subtitle: 'Owners looking to sell their tractor, car, truck, or agriculture equipment',
            items: sellQuotes,
            badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
            emptyText: 'No sell vehicle requests yet.'
          },
          {
            id: 'buy_quotation',
            title: 'Buy Requests',
            subtitle: 'Customers requesting buy price quotes from available stock',
            items: buyQuotes,
            badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
            emptyText: 'No buy quotation requests yet.'
          },
          {
            id: 'consultancy_valuation',
            title: 'RTO / Valuation Requests',
            subtitle: 'RC transfer, interstate NOC, hypothecation, FC renewal & valuation requests',
            items: rtoQuotes,
            badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
            emptyText: 'No RTO / valuation requests yet.'
          }
        ];

        const visibleSections = quoteFilter === 'all'
          ? sections
          : sections.filter((s) => s.id === quoteFilter);

        return (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-heading font-bold text-[#111111] text-lg">Sell, Buy &amp; RTO Valuations</h2>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: `All (${quotations.length})` },
                { id: 'sell_vehicle', label: `Sell (${sellQuotes.length})` },
                { id: 'buy_quotation', label: `Buy (${buyQuotes.length})` },
                { id: 'consultancy_valuation', label: `RTO / Valuation (${rtoQuotes.length})` }
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setQuoteFilter(pill.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    quoteFilter === pill.id
                      ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                      : 'bg-white text-[#111111] border-[#E3DBD0] hover:border-[#2E7D32] hover:text-[#2E7D32]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {visibleSections.map((section) => (
          <div key={section.id} className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3DBD0] shadow-xs overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-[#FAF8F5] border-b border-[#E3DBD0] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading font-bold text-[#111111] text-sm sm:text-base">{section.title}</h3>
                <p className="text-[11px] text-[#6B665F]">{section.subtitle}</p>
              </div>
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${section.badgeClass}`}>
                {section.items.length} {section.items.length === 1 ? 'Request' : 'Requests'}
              </span>
            </div>

            {section.items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">{section.emptyText}</div>
            ) : (
              <div className="divide-y divide-[#F0EBE3]">
                {section.items.map((q) => (
                  <div key={q._id} className="p-4 sm:p-5 flex flex-col md:flex-row justify-between gap-4">
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{q.name}</span>
                        <span className="text-xs text-slate-400">• {formatDate(q.createdAt)}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          q.type === 'consultancy_valuation'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {q.type === 'consultancy_valuation' ? 'RTO / Valuation' : q.type.replace('_', ' ')}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          q.status === 'pending' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {q.status.toUpperCase()}
                        </span>
                      </div>

                      {q.type === 'consultancy_valuation' ? (
                        <div className="space-y-2">
                          <div className="text-xs text-slate-700">
                            <strong>RTO Service:</strong> {q.rtoService || q.modelName} • <strong>Vehicle Class:</strong> {q.vehicleType} • <strong>Year:</strong> {q.year}
                          </div>
                          <div className="text-xs text-slate-500">
                            Contact: {q.phone} • City: {q.city}
                          </div>
                          {(q.regNumber || q.rtoOffice || q.ownerSerial || q.hypothecationStatus || q.insuranceStatus || q.chassisNo || q.engineNo || q.fcValidity) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 bg-[#FAF8F5] border border-[#E3DBD0] p-3 rounded-xl text-[11px]">
                              {q.regNumber && (
                                <div><span className="text-slate-500 block">RC Number</span><strong className="text-slate-900">{q.regNumber}</strong></div>
                              )}
                              {q.rtoOffice && (
                                <div><span className="text-slate-500 block">RTO Office</span><strong className="text-slate-900">{q.rtoOffice}</strong></div>
                              )}
                              {q.ownerSerial && (
                                <div><span className="text-slate-500 block">Owner Serial</span><strong className="text-slate-900">{q.ownerSerial}</strong></div>
                              )}
                              {q.hypothecationStatus && (
                                <div><span className="text-slate-500 block">Hypothecation / Loan</span><strong className="text-slate-900">{q.hypothecationStatus}</strong></div>
                              )}
                              {q.insuranceStatus && (
                                <div><span className="text-slate-500 block">Insurance</span><strong className="text-slate-900">{q.insuranceStatus}</strong></div>
                              )}
                              {q.fcValidity && (
                                <div><span className="text-slate-500 block">FC Validity</span><strong className="text-slate-900">{q.fcValidity}</strong></div>
                              )}
                              {q.chassisNo && (
                                <div><span className="text-slate-500 block">Chassis No.</span><strong className="text-slate-900">{q.chassisNo}</strong></div>
                              )}
                              {q.engineNo && (
                                <div><span className="text-slate-500 block">Engine No.</span><strong className="text-slate-900">{q.engineNo}</strong></div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="text-xs text-slate-700">
                            <strong>Vehicle:</strong> {q.brand} {q.modelName} ({q.year} Model) • <strong>Expected:</strong> {q.expectedPrice || 'Open to Offer'}
                          </div>
                          <div className="text-xs text-slate-500">
                            Contact: {q.phone} • City: {q.city} • Condition: {q.condition}
                          </div>
                        </>
                      )}
                      {q.notes && (
                        <p className="text-xs text-slate-600 italic bg-[#FAF8F5] border border-[#E3DBD0] p-2.5 rounded-xl break-words">
                          "{q.notes}"
                        </p>
                      )}

                      {/* Display Photos Uploaded to Backend */}
                      {q.photos && q.photos.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {q.photos.map((photoUrl, idx) => (
                            <a
                              key={idx}
                              href={resolveImageUrl(photoUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-14 h-14 rounded-lg overflow-hidden border border-[#E3DBD0] block"
                            >
                              <img src={resolveImageUrl(photoUrl)} alt="machine" className="w-full h-full object-cover" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap md:flex-col items-center md:items-end justify-between gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-[#F0EBE3]">
                      {q.type === 'sell_vehicle' && q.status !== 'deal_made' && (
                        <button
                          type="button"
                          onClick={() => handleApproveSellQuoteToStock(q)}
                          className="bg-[#2E7D32] hover:bg-[#236628] text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve &amp; Add
                        </button>
                      )}

                      <a
                        href={`https://wa.me/91${q.phone.replace(/[^0-9]/g, '')}?text=Hello%20${q.name},%20we%20reviewed%20your%20${q.brand}%20${q.modelName}%20quotation%20request.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#25D366] text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Reply WhatsApp
                      </a>

                      <select
                        value={q.status}
                        onChange={(e) => handleQuotationStatus(q._id, e.target.value)}
                        className="text-[11px] font-semibold bg-[#FAF8F5] border border-[#E3DBD0] rounded-lg px-2.5 py-1.5"
                      >
                        <option value="pending">Pending</option>
                        <option value="evaluated">Evaluated</option>
                        <option value="deal_made">Deal Completed</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          ))}
        </div>
        );
      })()}

      {/* TAB 5: ADMIN USERS */}
      {activeTab === 'admin_users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add New Admin User Form */}
          <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl border border-[#E3DBD0] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EBE3]">
              <div className="w-9 h-9 rounded-xl bg-[#EAF3EB] text-[#2E7D32] flex items-center justify-center border border-[#C8E0CD]">
                <UserPlus className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-heading font-bold text-[#111111] text-base">Add Admin User</h2>
                <p className="text-[11px] text-[#6B665F]">Create a login account for staff or co-admins</p>
              </div>
            </div>

            {userFormMsg.text && (
              <div
                className={`p-3 rounded-xl text-xs font-medium border ${
                  userFormMsg.type === 'success'
                    ? 'bg-[#EAF3EB] text-[#2E7D32] border-[#C8E0CD]'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}
              >
                {userFormMsg.text}
              </div>
            )}

            <form onSubmit={handleCreateAdminUser} noValidate className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Karthik Raja"
                  value={newUserForm.name}
                  onChange={(e) => {
                    setNewUserForm((p) => ({ ...p, name: e.target.value }));
                    if (userErrors.name) setUserErrors((p) => ({ ...p, name: '' }));
                  }}
                  aria-invalid={Boolean(userErrors.name)}
                  className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none ${
                    userErrors.name ? 'border-red-500' : 'border-[#E3DBD0] focus:border-[#2E7D32]'
                  }`}
                />
                {userErrors.name && <p className="text-[11px] text-red-600 mt-1 font-medium">{userErrors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. karthik@sribalajiautoconsulting.com"
                  value={newUserForm.email}
                  onChange={(e) => {
                    setNewUserForm((p) => ({ ...p, email: e.target.value }));
                    if (userErrors.email) setUserErrors((p) => ({ ...p, email: '' }));
                  }}
                  aria-invalid={Boolean(userErrors.email)}
                  className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none ${
                    userErrors.email ? 'border-red-500' : 'border-[#E3DBD0] focus:border-[#2E7D32]'
                  }`}
                />
                {userErrors.email && <p className="text-[11px] text-red-600 mt-1 font-medium">{userErrors.email}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={newUserForm.password}
                    onChange={(e) => {
                      setNewUserForm((p) => ({ ...p, password: e.target.value }));
                      if (userErrors.password) setUserErrors((p) => ({ ...p, password: '' }));
                    }}
                    aria-invalid={Boolean(userErrors.password)}
                    className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none ${
                      userErrors.password ? 'border-red-500' : 'border-[#E3DBD0] focus:border-[#2E7D32]'
                    }`}
                  />
                  {userErrors.password && <p className="text-[11px] text-red-600 mt-1 font-medium">{userErrors.password}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Role</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm((p) => ({ ...p, role: e.target.value }))}
                    className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Staff">Staff</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingUser}
                className="w-full bg-[#2E7D32] hover:bg-[#236628] disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider py-3 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{savingUser ? 'Creating User...' : 'Create Admin User'}</span>
              </button>
            </form>
          </div>

          {/* Authorized Admin Users List */}
          <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-[#E3DBD0] shadow-xs overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#F0EBE3] flex items-center justify-between">
              <div>
                <h2 className="font-heading font-bold text-[#111111] text-base">Authorized Admin Accounts</h2>
                <p className="text-[11px] text-[#6B665F]">Users who can sign in at /admin/login</p>
              </div>
              <span className="text-xs font-bold text-[#2E7D32] bg-[#EAF3EB] px-3 py-1 rounded-full border border-[#C8E0CD]">
                {adminUsers.length} Active
              </span>
            </div>

            <div className="divide-y divide-[#F0EBE3]">
              {adminUsers.map((u) => (
                <div key={u._id} className="p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#FAF8F5] border border-[#E3DBD0] flex items-center justify-center shrink-0">
                      <ShieldCheck className={`w-4 h-4 ${u.isPrimary ? 'text-[#2E7D32]' : 'text-[#6B665F]'}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#111111] truncate">{u.name}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            u.isPrimary
                              ? 'bg-[#EAF3EB] text-[#2E7D32] border border-[#C8E0CD]'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.role}
                        </span>
                      </div>
                      <div className="text-xs text-[#6B665F] truncate">{u.email}</div>
                      {u.createdAt && (
                        <div className="text-[10px] text-[#8C857B] mt-0.5">
                          Added {formatDate(u.createdAt)} {u.createdBy ? `by ${u.createdBy}` : ''}
                        </div>
                      )}
                    </div>
                  </div>

                  {!u.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleDeleteAdminUser(u)}
                      className="text-xs font-bold text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-200 flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN PAGE: ADD / EDIT PRODUCT */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-[#F5F1EB] overflow-y-auto">
          <form onSubmit={handleSaveProduct} noValidate className="min-h-screen flex flex-col">
            {/* Sticky Full-Screen Header */}
            <div className="sticky top-0 z-20 bg-white border-b border-[#E3DBD0] px-4 sm:px-6 lg:px-8 py-3.5">
              <div className="w-full flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    className="p-2 rounded-xl bg-[#FAF8F5] hover:bg-[#EAE3D7] text-[#111111] border border-[#E3DBD0] transition-colors cursor-pointer shrink-0"
                    title="Back to Inventory"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                    <h3 className="font-heading font-bold text-[#111111] text-base sm:text-lg truncate">
                      {editingProduct
                        ? 'Edit Vehicle / Part'
                        : approvingQuotationId
                          ? 'Approve Seller Vehicle & Add to Stock'
                          : 'Add New Inventory Item'}
                    </h3>
                    <p className="text-[11px] text-[#6B665F] hidden sm:block">
                      Fill in vehicle specifications, upload photos (max 10 MB each), and save directly to stock.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    className="hidden sm:inline-flex px-4 py-2 rounded-xl border border-[#E3DBD0] text-xs font-semibold text-[#111111] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#236628] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {editingProduct
                      ? 'Update Vehicle'
                      : approvingQuotationId
                        ? 'Approve & Add to Stock'
                        : 'Add to Stock'}
                  </button>
                </div>
              </div>
            </div>

            {/* Full-Screen 2-Column Aligned Form Body */}
            {productFormError && (
              <div className="w-full px-4 sm:px-6 lg:px-8 pt-4">
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-medium border border-red-200">
                  {productFormError}
                </div>
              </div>
            )}
            <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Vehicle Details, Custom Fields, Description */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white rounded-2xl border border-[#E3DBD0] p-5 sm:p-6 space-y-4">
                  <h4 className="font-heading font-bold text-sm text-[#111111] pb-2.5 border-b border-[#F0EBE3]">
                    Vehicle Information
                  </h4>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 2021 Mahindra 575 DI Sarpanch (45 HP)"
                      value={productForm.title}
                      onChange={(e) => {
                        setProductForm(p => ({ ...p, title: e.target.value }));
                        if (productErrors.title) setProductErrors(prev => ({ ...prev, title: '' }));
                      }}
                      aria-invalid={Boolean(productErrors.title)}
                      className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none ${
                        productErrors.title ? 'border-red-500' : 'border-[#E3DBD0] focus:border-[#2E7D32]'
                      }`}
                    />
                    {productErrors.title && <p className="text-[11px] text-red-600 mt-1 font-medium">{productErrors.title}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                      <select
                        value={productForm.category}
                        onChange={(e) => setProductForm(p => ({ ...p, category: e.target.value }))}
                        className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                      >
                        <option value="tractor">🚜 Tractor</option>
                        <option value="car">🚗 Car</option>
                        <option value="truck">🚚 Truck</option>
                        <option value="agro_equipment">🌾 Agriculture Equipment</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Stock Status *</label>
                      <select
                        value={productForm.status || 'available'}
                        onChange={(e) => setProductForm(p => ({ ...p, status: e.target.value }))}
                        className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 font-bold focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                      >
                        <option value="available">🟢 Available (In Stock)</option>
                        <option value="reserved">🟡 Reserved / Booked</option>
                        <option value="sold">🔴 Sold Out</option>
                        <option value="under_inspection">🔵 Under Inspection</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Maker / Brand *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Mahindra, Swaraj, Maruti"
                        value={productForm.brand}
                        onChange={(e) => {
                          setProductForm(p => ({ ...p, brand: e.target.value }));
                          if (productErrors.brand) setProductErrors(prev => ({ ...prev, brand: '' }));
                        }}
                        aria-invalid={Boolean(productErrors.brand)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none ${
                          productErrors.brand ? 'border-red-500' : 'border-[#E3DBD0] focus:border-[#2E7D32]'
                        }`}
                      />
                      {productErrors.brand && <p className="text-[11px] text-red-600 mt-1 font-medium">{productErrors.brand}</p>}
                    </div>
                  </div>

                  {productForm.category === 'agro_equipment' ? (
                    <div className="p-3.5 rounded-xl bg-[#EAF3EB] border border-[#C8E0CD] text-xs text-[#2E7D32] font-medium">
                      Agriculture Equipment only require <strong>Product Name</strong>, <strong>Brand</strong>, and <strong>Images</strong>. Customers will see direct Contact &amp; Enquiry buttons.
                    </div>
                  ) : (
                  <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Price (₹) *</label>
                      <input
                        type="number"
                        required
                        min="1000"
                        placeholder="e.g. 465000"
                        value={productForm.price}
                        onChange={(e) => {
                          setProductForm(p => ({ ...p, price: e.target.value }));
                          if (productErrors.price) setProductErrors(prev => ({ ...prev, price: '' }));
                        }}
                        aria-invalid={Boolean(productErrors.price)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none ${
                          productErrors.price ? 'border-red-500' : 'border-[#E3DBD0] focus:border-[#2E7D32]'
                        }`}
                      />
                      {productErrors.price && <p className="text-[11px] text-red-600 mt-1 font-medium">{productErrors.price}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">RTO / Registering Authority</label>
                      <input
                        type="text"
                        placeholder="e.g. RTO Salem (TN-30)"
                        value={productForm.rtoPassing}
                        onChange={(e) => setProductForm(p => ({ ...p, rtoPassing: e.target.value }))}
                        className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                      />
                    </div>
                  </div>

                  {/* RC Book (Front Side) Details */}
                  <div className="pt-3 border-t border-[#F0EBE3] space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-heading font-bold text-xs uppercase tracking-wider text-[#2E7D32]">
                        RC Book (Front Side) Details
                      </h5>
                      <span className="text-[10px] font-semibold text-[#6B665F]">
                        Form 23 / Smart Card Fields
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Regn. Number</label>
                        <input
                          type="text"
                          placeholder="e.g. TN-30-AB-1234"
                          value={productForm.regnNumber}
                          onChange={(e) => setProductForm(p => ({ ...p, regnNumber: e.target.value.toUpperCase() }))}
                          className="w-full text-xs uppercase bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Date of Regn.</label>
                        <input
                          type="text"
                          placeholder="e.g. 15/06/2021"
                          value={productForm.regnDate}
                          onChange={(e) => setProductForm(p => ({ ...p, regnDate: e.target.value }))}
                          className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Regn. Validity / FC Up To</label>
                        <input
                          type="text"
                          placeholder="e.g. 14/06/2036"
                          value={productForm.regnValidity}
                          onChange={(e) => setProductForm(p => ({ ...p, regnValidity: e.target.value }))}
                          className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Owner Serial</label>
                        <select
                          value={productForm.ownership}
                          onChange={(e) => setProductForm(p => ({ ...p, ownership: e.target.value }))}
                          className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                        >
                          <option value="1st Owner">1st Owner</option>
                          <option value="2nd Owner">2nd Owner</option>
                          <option value="3rd Owner">3rd Owner</option>
                          <option value="4th Owner">4th Owner</option>
                          <option value="Unregistered / New">Unregistered / New</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Owner Name</label>
                        <input
                          type="text"
                          placeholder="e.g. S. Kumar"
                          value={productForm.ownerName}
                          onChange={(e) => setProductForm(p => ({ ...p, ownerName: e.target.value }))}
                          className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Mfg. Year</label>
                        <input
                          type="number"
                          min="1980"
                          max={new Date().getFullYear() + 1}
                          value={productForm.modelYear}
                          onChange={(e) => {
                            setProductForm(p => ({ ...p, modelYear: e.target.value }));
                            if (productErrors.modelYear) setProductErrors(prev => ({ ...prev, modelYear: '' }));
                          }}
                          aria-invalid={Boolean(productErrors.modelYear)}
                          className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none ${
                            productErrors.modelYear ? 'border-red-500' : 'border-[#E3DBD0] focus:border-[#2E7D32]'
                          }`}
                        />
                        {productErrors.modelYear && <p className="text-[11px] text-red-600 mt-1 font-medium">{productErrors.modelYear}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Chassis No.</label>
                        <input
                          type="text"
                          placeholder="e.g. MBNAA123456789"
                          value={productForm.chassisNo}
                          onChange={(e) => setProductForm(p => ({ ...p, chassisNo: e.target.value.toUpperCase() }))}
                          className="w-full text-xs uppercase bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Engine No.</label>
                        <input
                          type="text"
                          placeholder="e.g. N45C890123"
                          value={productForm.engineNo}
                          onChange={(e) => setProductForm(p => ({ ...p, engineNo: e.target.value.toUpperCase() }))}
                          className="w-full text-xs uppercase bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Fuel Used</label>
                        <select
                          value={productForm.fuelType}
                          onChange={(e) => setProductForm(p => ({ ...p, fuelType: e.target.value }))}
                          className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                        >
                          <option value="Diesel">Diesel</option>
                          <option value="Petrol">Petrol</option>
                          <option value="CNG">CNG</option>
                          <option value="Electric">Electric</option>
                          <option value="NA (Implement)">NA (Implement)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Tax Up To</label>
                        <input
                          type="text"
                          placeholder="e.g. LTT (Life Time Tax) or 31/03/2027"
                          value={productForm.taxValidity}
                          onChange={(e) => setProductForm(p => ({ ...p, taxValidity: e.target.value }))}
                          className="w-full text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                        />
                      </div>
                    </div>
                  </div>
                  </>
                  )}
                </div>

                {/* Custom Specifications / Label & Value Fields (Vehicles only) */}
                {productForm.category !== 'agro_equipment' && (
                <div className="bg-white rounded-2xl border border-[#E3DBD0] p-5 sm:p-6 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#F0EBE3]">
                    <div>
                      <label className="block text-sm font-heading font-bold text-[#111111]">
                        Custom Labels &amp; Details
                      </label>
                      <p className="text-[11px] text-[#6B665F] mt-0.5">
                        Shown on User Product Page (e.g. Tyre Condition: 85%, Insurance: Valid).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddCustomField}
                      className="self-start sm:self-auto shrink-0 inline-flex items-center gap-1 text-xs font-bold bg-[#111111] hover:bg-[#2E7D32] text-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Field
                    </button>
                  </div>

                  {(productForm.customFields || []).length > 0 ? (
                    <div className="space-y-2 pt-1">
                      {productForm.customFields.map((field, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#FAF8F5] sm:bg-transparent p-2 sm:p-0 rounded-xl border sm:border-0 border-[#E3DBD0]">
                          <input
                            type="text"
                            placeholder="Label (e.g. Tyre Condition)"
                            value={field.label}
                            onChange={(e) => handleCustomFieldChange(idx, 'label', e.target.value)}
                            className="sm:col-span-5 text-xs bg-white border border-[#E3DBD0] rounded-xl px-3 py-2 font-semibold text-[#111111] focus:outline-none focus:border-[#2E7D32]"
                          />
                          <div className="sm:col-span-7 flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Value (e.g. 85% MRF Lug)"
                              value={field.value}
                              onChange={(e) => handleCustomFieldChange(idx, 'value', e.target.value)}
                              className="flex-1 text-xs bg-white border border-[#E3DBD0] rounded-xl px-3 py-2 text-[#111111] focus:outline-none focus:border-[#2E7D32]"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomField(idx)}
                              className="h-8 w-8 shrink-0 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                              title="Remove field"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#8C857B]">No custom fields added yet. Click "+ Add Field" to add extra specs.</p>
                  )}
                </div>
                )}
              </div>

              {/* Right Column: Product Photos (Max 10 MB) + Mobile Actions */}
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDraggingImages(true); }}
                  onDragLeave={() => setIsDraggingImages(false)}
                  onDrop={handleDropImages}
                  className={`bg-white rounded-2xl border p-5 sm:p-6 space-y-3 transition-colors ${
                    isDraggingImages
                      ? 'bg-[#EAF3EB]/40 border-[#2E7D32] border-dashed'
                      : 'border-[#E3DBD0]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#F0EBE3]">
                    <div className="min-w-0 flex-1">
                      <label className="block text-sm font-heading font-bold text-[#111111]">
                        Product Photos <span className="text-red-500">*</span>
                      </label>
                      <p className="text-[11px] text-[#6B665F] mt-0.5">
                        Min 1 photo, unlimited count, <strong>max 10 MB per image</strong>.
                      </p>
                    </div>
                    <span className={`shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                      productForm.images.length >= 1
                        ? 'bg-[#2E7D32]/10 text-[#2E7D32] border border-[#2E7D32]/30'
                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}>
                      {productForm.images.length} Selected
                    </span>
                  </div>

                  {/* Native Accessible File Input */}
                  <input
                    id="admin-product-photo-input"
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.gif"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />

                  {/* Photo Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                    {productForm.images.map((rawUrl, slotIdx) => {
                      const imgUrl = resolveImageUrl(rawUrl);
                      return (
                        <div key={slotIdx} className="relative aspect-video rounded-xl overflow-hidden border border-[#E3DBD0] bg-[#FAF8F5] group">
                          <img
                            src={imgUrl}
                            alt={`Photo ${slotIdx + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = '/static-uploads/tractor-mahindra-575.jpg';
                            }}
                          />
                          <span className="absolute top-1.5 left-1.5 bg-black/75 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                            {slotIdx === 0 ? '★ Cover' : `#${slotIdx + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(slotIdx)}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-colors cursor-pointer"
                            title="Remove photo"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}

                    <label
                      htmlFor="admin-product-photo-input"
                      className={`relative aspect-video rounded-xl border-2 border-dashed border-[#D6CEC2] hover:border-[#2E7D32] hover:bg-[#FAF8F5] text-[#8C857B] hover:text-[#2E7D32] flex flex-col items-center justify-center gap-1 transition-all p-2 cursor-pointer ${
                        uploadingImage ? 'opacity-50 pointer-events-none' : ''
                      }`}
                    >
                      <Camera className="w-5 h-5" />
                      <span className="text-[10px] font-bold text-center">
                        {productForm.images.length === 0 ? '+ Cover Photo' : '+ Add More'}
                      </span>
                    </label>
                  </div>

                  {/* Upload Actions & URL Input */}
                  <div className="space-y-2.5 pt-2 border-t border-[#F0EBE3]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="admin-product-photo-input"
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold bg-[#2E7D32] hover:bg-[#236628] text-white px-4 py-2 rounded-xl transition-colors cursor-pointer ${
                          uploadingImage ? 'bg-slate-300 pointer-events-none' : ''
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingImage ? 'Uploading...' : 'Choose Photos (Max 10 MB)'}
                      </label>

                      {productForm.images.length === 0 && (
                        <span className="text-[11px] text-amber-700 font-medium">
                          ⚠️ Min 1 photo required
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        placeholder="Or paste image URL (https://...)"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddImageUrl();
                          }
                        }}
                        className="flex-1 min-w-0 text-xs bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3 py-2 text-[#111111] focus:bg-white focus:outline-none focus:border-[#2E7D32]"
                      />
                      <button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="shrink-0 text-xs font-semibold bg-white hover:bg-[#EAF3EB] text-[#2E7D32] border border-[#2E7D32]/30 px-3 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom Submit Bar (Mobile & Desktop) */}
                <div className="bg-white rounded-2xl border border-[#E3DBD0] p-4 flex flex-col-reverse sm:flex-row justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#E3DBD0] text-xs font-semibold text-[#111111] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#2E7D32] hover:bg-[#236628] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {editingProduct
                      ? 'Update Vehicle'
                      : approvingQuotationId
                        ? 'Approve & Add to Stock'
                        : 'Add to Stock'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}
      </div>
    </div>
  );
};

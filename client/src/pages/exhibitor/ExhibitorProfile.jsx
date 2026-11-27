import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Globe,
  Mail,
  Phone,
  Save,
  Plus,
  Trash2,
  Package,
  Upload,
  CheckCircle2,
} from 'lucide-react';
import api from '../../services/api';
import InputField from '../../components/forms/InputField';
import SelectField from '../../components/forms/SelectField';
import TextareaField from '../../components/forms/TextareaField';
import Button from '../../components/common/Button';
import { EXPO_CATEGORIES } from '../../utils/constants';
import toast from 'react-hot-toast';

const INDUSTRIES = [
  ...EXPO_CATEGORIES,
  'Robotics & Automation',
  'Cloud & SaaS',
  'Cybersecurity',
  'Biotech & MedTech',
  'Other',
];

export const ExhibitorProfile = () => {
  const [exhibitorId, setExhibitorId] = useState(null);
  const [formData, setFormData] = useState({
    companyName: '',
    description: '',
    industry: '',
    website: '',
    contactEmail: '',
    contactPhone: '',
    companyLogo: '',
  });
  const [products, setProducts] = useState([]);
  const [newProduct, setNewProduct] = useState({ name: '', category: '', description: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true);
      try {
        const res = await api.get('/exhibitors/me');
        const data = res?.data || res;
        if (data && (data._id || data.companyName)) {
          setExhibitorId(data._id || null);
          setFormData({
            companyName: data.companyName || '',
            description: data.description || '',
            industry: data.industry || '',
            website: data.website || '',
            contactEmail: data.contactEmail || data.email || data.user?.email || '',
            contactPhone: data.contactPhone || data.phone || '',
            companyLogo: data.companyLogo || data.logo || '',
          });
          setProducts(Array.isArray(data.products) ? data.products : []);
        }
      } catch {
        // Profile may not be created yet
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, []);

  const completionPercentage = useMemo(() => {
    const checks = [
      Boolean(formData.companyName?.trim()),
      Boolean(formData.description?.trim()),
      Boolean(formData.industry?.trim()),
      Boolean(formData.website?.trim()),
      Boolean(formData.contactEmail?.trim()),
      Boolean(formData.contactPhone?.trim()),
      Boolean(formData.companyLogo?.trim()),
      products.length > 0,
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  }, [formData, products]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Logo file must be under 5MB');
      return;
    }

    const body = new FormData();
    body.append('image', file);

    setIsUploading(true);
    try {
      let res;
      try {
        res = await api.post('/uploads/image', body, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } catch {
        res = await api.post('/upload', body, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      const url = res?.data?.url || res?.url || '';
      if (url) {
        setFormData((prev) => ({ ...prev, companyLogo: url }));
        toast.success('Logo uploaded');
      } else {
        toast.error('Upload did not return a valid URL');
      }
    } catch (err) {
      toast.error(err?.message || 'Logo upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddProduct = () => {
    if (!newProduct.name.trim() || !newProduct.category.trim()) {
      toast.error('Product name and category are required');
      return;
    }
    setProducts((prev) => [...prev, { ...newProduct, _id: `temp-${Date.now()}` }]);
    setNewProduct({ name: '', category: '', description: '' });
  };

  const handleRemoveProduct = (idx) => {
    setProducts((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.companyName.trim() || !formData.industry.trim() || !formData.description.trim()) {
      toast.error('Company name, industry, and description are required');
      return;
    }

    setIsSaving(true);
    const payload = {
      companyName: formData.companyName.trim(),
      description: formData.description.trim(),
      industry: formData.industry,
      website: formData.website.trim(),
      contactEmail: formData.contactEmail.trim(),
      contactPhone: formData.contactPhone.trim(),
      phone: formData.contactPhone.trim(),
      companyLogo: formData.companyLogo,
      products: products.map(({ name, description, category }) => ({ name, description, category })),
    };

    try {
      let res;
      try {
        res = await api.put('/exhibitors/me', payload);
      } catch (putErr) {
        if (exhibitorId) {
          res = await api.put(`/exhibitors/${exhibitorId}`, payload);
        } else {
          res = await api.post('/exhibitors', payload);
        }
      }
      const saved = res?.data || res;
      if (saved?._id) setExhibitorId(saved._id);
      if (Array.isArray(saved?.products)) setProducts(saved.products);
      toast.success('Exhibitor profile saved successfully');
    } catch (err) {
      toast.error(err?.message || 'Failed to save exhibitor profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl">
        <div className="h-24 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
        <div className="h-96 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Exhibitor Identity
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">Company Profile & Branding</h2>
          <p className="text-xs text-[#A0A0A0]">
            This information appears in the public exhibitor directory and floor plan cards.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#121212] border border-white/[0.08] min-w-[210px]">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[#A0A0A0] font-semibold">Profile Completion</span>
            <span className="text-[#49f264] font-mono font-bold">{completionPercentage}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#181818] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPercentage}%` }}
              transition={{ duration: 0.4 }}
              className="h-full bg-[#49f264]"
            />
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08] space-y-6">
        {/* Logo Upload */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-4 rounded-2xl bg-[#181818] border border-white/[0.08]">
          <div className="w-20 h-20 rounded-2xl bg-black border border-white/[0.08] flex items-center justify-center overflow-hidden flex-shrink-0">
            {formData.companyLogo ? (
              <img src={formData.companyLogo} alt="Company logo" className="w-full h-full object-cover" />
            ) : (
              <Building2 className="w-8 h-8 text-[#A0A0A0]" />
            )}
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-white uppercase tracking-wider mb-1">Company Brand Logo</p>
            <p className="text-xs text-[#A0A0A0] mb-3">PNG or JPG up to 5MB. Saved directly to your exhibitor record.</p>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#121212] border border-white/[0.08] hover:border-[#49f264] text-xs font-semibold text-white cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 text-[#49f264]" />
              <span>{isUploading ? 'Uploading...' : 'Upload Logo'}</span>
              <input type="file" accept="image/*" onChange={handleLogoUpload} disabled={isUploading} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Company Name"
            required
            value={formData.companyName}
            onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            placeholder="e.g. Aether Robotics"
            leftIcon={<Building2 className="w-4 h-4" />}
          />

          <SelectField
            label="Industry"
            required
            value={formData.industry}
            onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
            options={INDUSTRIES.map((ind) => ({ value: ind, label: ind }))}
            placeholder="Select industry"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Website"
            type="url"
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            placeholder="https://company.com"
            leftIcon={<Globe className="w-4 h-4" />}
          />

          <InputField
            label="Contact Email"
            type="email"
            required
            value={formData.contactEmail}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
            placeholder="contact@company.com"
            leftIcon={<Mail className="w-4 h-4" />}
          />
        </div>

        <InputField
          label="Contact Phone"
          value={formData.contactPhone}
          onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
          placeholder="+1 (555) 000-0000"
          leftIcon={<Phone className="w-4 h-4" />}
        />

        <TextareaField
          label="Company Description"
          rows={4}
          required
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe your company mission, products, and what attendees can experience at your booth..."
        />

        {/* Products Section */}
        <div className="pt-4 border-t border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-[#49f264]" />
                <span>Featured Products ({products.length})</span>
              </h3>
              <p className="text-xs text-[#A0A0A0]">Add key products or services to showcase on your profile</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#181818] border border-white/[0.08]">
            <input
              type="text"
              placeholder="Product name"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              className="bg-[#121212] text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            />
            <input
              type="text"
              placeholder="Category"
              value={newProduct.category}
              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              className="bg-[#121212] text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Short description"
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                className="flex-1 bg-[#121212] text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
              />
              <Button type="button" variant="secondary" size="sm" onClick={handleAddProduct} leftIcon={<Plus className="w-3.5 h-3.5" />}>
                Add
              </Button>
            </div>
          </div>

          {products.length > 0 && (
            <div className="space-y-2">
              {products.map((prod, idx) => (
                <div
                  key={prod._id || idx}
                  className="p-3.5 rounded-2xl bg-[#181818] border border-white/[0.08] flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white truncate">{prod.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#49f264]/15 text-[#49f264]">
                        {prod.category}
                      </span>
                    </div>
                    {prod.description && (
                      <p className="text-[11px] text-[#A0A0A0] mt-0.5 truncate">{prod.description}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveProduct(idx)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                    title="Remove product"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
          <span className="text-xs text-[#A0A0A0] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#49f264]" />
            Changes sync immediately to the directory
          </span>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSaving}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ExhibitorProfile;

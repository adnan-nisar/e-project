import React, { useState, useEffect } from 'react';
import { Package, Plus, Edit, Trash2, AlertCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import InputField from '../../components/forms/InputField';
import TextareaField from '../../components/forms/TextareaField';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const MyProducts = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    image: '',
  });

  const loadProducts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get('/exhibitors/me');
      const data = res?.data || res;
      setProducts(Array.isArray(data?.products) ? data.products : []);
    } catch (err) {
      if (err?.status === 404) {
        setProducts([]);
      } else {
        setError(err?.message || 'Failed to load products');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category: '',
      price: '',
      description: '',
      image: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name || '',
      category: p.category || '',
      price: p.price || '',
      description: p.description || '',
      image: p.image || '',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.category.trim()) {
      toast.error('Product name and category are required');
      return;
    }

    setIsSaving(true);
    try {
      if (editingProduct) {
        await api.put(`/exhibitors/products/${editingProduct._id}`, formData);
        toast.success('Product updated');
      } else {
        await api.post('/exhibitors/products', formData);
        toast.success('Product added to showcase');
      }
      setIsModalOpen(false);
      await loadProducts();
    } catch (err) {
      toast.error(err?.message || 'Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/exhibitors/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Product removed');
    } catch (err) {
      toast.error(err?.message || 'Failed to remove product');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Exhibitor Showcase
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">Products & Services</h2>
          <p className="text-xs text-[#A0A0A0]">Manage products displayed on your exhibitor profile</p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={handleOpenCreate}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Product
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-64 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <Package className="w-12 h-12 text-[#A0A0A0] mx-auto mb-3" />
          <h3 className="text-xl font-bold text-white mb-2">No Products Listed</h3>
          <p className="text-xs text-[#A0A0A0] max-w-md mx-auto mb-6">
            Add products or services to your exhibitor profile so attendees can discover your offerings.
          </p>
          <Button variant="primary" size="md" onClick={handleOpenCreate} leftIcon={<Plus className="w-4 h-4" />}>
            Add Your First Product
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div
              key={p._id}
              className="rounded-3xl bg-[#121212] border border-white/[0.08] overflow-hidden flex flex-col justify-between"
            >
              {p.image && (
                <div className="h-44 w-full relative bg-[#181818]">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-[#49f264]/15 text-[#49f264] border border-[#49f264]/30">
                      {p.category || 'Product'}
                    </span>
                    {p.price && (
                      <span className="text-xs font-mono font-bold text-white">{p.price}</span>
                    )}
                  </div>
                  <h3 className="font-bold text-white text-lg mb-2">{p.name}</h3>
                  <p className="text-xs text-[#A0A0A0] leading-relaxed mb-6">{p.description}</p>
                </div>

                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(p)}
                    className="p-2 rounded-xl bg-[#181818] hover:bg-white/10 text-gray-300 hover:text-white border border-white/[0.08] transition-colors"
                    title="Edit product"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors"
                    title="Delete product"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Showcase Product' : 'Add Product to Showcase'}
        subtitle="Catalog listing for visiting delegates"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <InputField
            label="Product Title"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Autonomous Lidar Drone"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Category"
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="e.g. Robotics"
            />
            <InputField
              label="Price / Range (Optional)"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              placeholder="e.g. $25,000 or Contact Sales"
            />
          </div>

          <InputField
            label="Image URL (Optional)"
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            placeholder="https://..."
          />

          <TextareaField
            label="Specification Summary"
            rows={3}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Highlight core features, dimensions, or technical certifications..."
          />

          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSaving}>
              {editingProduct ? 'Update Product' : 'Save Product'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyProducts;

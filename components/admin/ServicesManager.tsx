'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Database } from '@/types/database.types';

type Service = Database['public']['Tables']['services']['Row'];

export default function ServicesManager() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchServices = async () => {
    try {
      const res = await fetch('/api/admin/services');
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      }
    } catch (_err) {
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    
    try {
      const res = await fetch(`/api/admin/services/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Service deleted');
        fetchServices();
      } else {
        toast.error('Failed to delete service');
      }
    } catch (_err) {
      toast.error('Unexpected error occurred');
    }
  };

  const handleToggleActive = async (service: Service) => {
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...service, is_active: !service.is_active })
      });
      if (res.ok) {
        toast.success(`Service ${service.is_active ? 'hidden' : 'published'}`);
        fetchServices();
      } else {
        toast.error('Failed to update service');
      }
    } catch (_err) {
      toast.error('Unexpected error occurred');
    }
  };

  const handeSubmitNew = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get('title'),
      description: formData.get('description'),
      icon: formData.get('icon') || 'Sparkles',
      is_active: true
    };

    try {
      const res = await fetch('/api/admin/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        toast.success('Service added successfully');
        setIsAdding(false);
        fetchServices();
      } else {
        const result = await res.json();
        toast.error(result.error || 'Failed to add service');
      }
    } catch (_err) {
      toast.error('An unexpected error occurred');
    } finally {
      setSubmitting(false);
    }
  };


  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary-500 h-8 w-8" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Services</h1>
          <p className="text-sm text-gray-500 mt-1">Control the public services displayed on the website.</p>
        </div>
        <button onClick={() => setIsAdding(!isAdding)} className="btn-primary flex items-center gap-2">
          {isAdding ? 'Cancel' : <><Plus className="h-4 w-4" /> Add Service</>}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handeSubmitNew} className="card p-6 bg-white space-y-4">
          <h3 className="font-bold text-lg mb-4">Add New Service</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 mb-1 block">Title</label>
              <input name="title" required className="input" placeholder="e.g. Web Development" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 mb-1 block">Icon Name</label>
              <input name="icon" className="input" placeholder="e.g. Code, Sparkles, Globe" defaultValue="Sparkles" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 mb-1 block">Description</label>
              <textarea name="description" required className="input" rows={3} placeholder="Brief description of the service..." />
            </div>
          </div>
          <div className="flex justify-end pt-2">
             <button type="submit" disabled={submitting} className="btn-primary py-2 px-6">
               {submitting ? 'Saving...' : 'Save Service'}
             </button>
          </div>
        </form>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left font-semibold text-gray-900">Service Title</th>
              <th className="px-6 py-4 text-left font-semibold text-gray-900">Icon</th>
              <th className="px-6 py-4 text-left font-semibold text-gray-900">Status</th>
              <th className="px-6 py-4 text-right font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {services.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-gray-900">{item.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5 truncate max-w-sm">{item.description}</div>
                </td>
                <td className="px-6 py-4 text-gray-500 font-medium">
                  {item.icon}
                </td>
                <td className="px-6 py-4">
                  <button onClick={() => handleToggleActive(item)} className="hover:opacity-80 transition-opacity">
                    {item.is_active ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                        <XCircle className="h-3.5 w-3.5" /> Hidden
                      </span>
                    )}
                  </button>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Service"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {services.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-500 italic">
                  No services found. Click &quot;Add Service&quot; to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

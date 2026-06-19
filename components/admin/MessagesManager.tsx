'use client';

import { useState, useEffect } from 'react';
import { MailOpen, Trash2, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  full_name: string;
  email: string;
  inquiry_type: string;
  message: string;
  status: 'unread' | 'read' | 'resolved';
  created_at: string;
  order_number?: string;
}

export default function MessagesManager() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/admin/messages');
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;
    
    try {
      const res = await fetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Message deleted');
        fetchMessages();
      } else {
        toast.error('Failed to delete message');
      }
    } catch (err) {
      toast.error('Unexpected error occurred');
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        toast.success(`Message marked as ${status}`);
        fetchMessages();
      } else {
        toast.error('Failed to update status');
      }
    } catch (err) {
      toast.error('Unexpected error occurred');
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary-500 h-8 w-8" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contact Inbox</h1>
          <p className="text-sm text-gray-500 mt-1">Review inquiries submitted via the platform&apos;s public contact form.</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left font-semibold text-gray-900">Sender Details</th>
              <th className="px-6 py-4 text-left font-semibold text-gray-900">Inquiry & Message</th>
              <th className="px-6 py-4 text-left font-semibold text-gray-900">Status</th>
              <th className="px-6 py-4 text-right font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {messages.map((item) => (
              <tr key={item.id} className={cn("hover:bg-gray-50/50 transition-colors", item.status === 'unread' ? 'bg-primary-50/30' : '')}>
                <td className="px-6 py-4 align-top">
                  <div className="font-bold text-gray-900">{item.full_name}</div>
                  <div className="text-xs text-primary-600 font-medium">{item.email}</div>
                  <div className="text-[10px] text-gray-400 mt-2">{new Date(item.created_at).toLocaleDateString()}</div>
                </td>
                <td className="px-6 py-4 align-top max-w-md">
                  <div className="font-bold text-gray-800 mb-1 flex items-center gap-2">
                    {item.inquiry_type}
                    {item.order_number && <span className="badge bg-gray-100 text-[10px]">#{item.order_number}</span>}
                  </div>
                  <div className="text-sm text-gray-600 line-clamp-3 hover:line-clamp-none transition-all">{item.message}</div>
                </td>
                <td className="px-6 py-4 align-top">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider",
                    item.status === 'unread' ? "bg-red-100 text-red-700" :
                    item.status === 'read' ? "bg-amber-100 text-amber-700" :
                    "bg-green-100 text-green-700"
                  )}>
                    {item.status === 'unread' && <Clock className="h-3 w-3" />}
                    {item.status === 'read' && <MailOpen className="h-3 w-3" />}
                    {item.status === 'resolved' && <CheckCircle2 className="h-3 w-3" />}
                    {item.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right align-top space-x-2">
                  <select 
                    value={item.status}
                    onChange={(e) => updateStatus(item.id, e.target.value)}
                    className="text-xs font-medium bg-gray-50 border border-gray-200 rounded-lg p-1.5 outline-none hover:border-gray-300 transition-colors"
                  >
                    <option value="unread">Mark Unread</option>
                    <option value="read">Mark Read</option>
                    <option value="resolved">Mark Resolved</option>
                  </select>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-2"
                    title="Delete Message"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {messages.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-500 italic">
                  Your inbox is empty. No messages yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

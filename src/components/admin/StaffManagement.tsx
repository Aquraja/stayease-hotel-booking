'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { formatDate } from '@/lib/utils';

type StaffMember = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  isActive: boolean;
  createdAt: Date;
};

type FormData = {
  name: string;
  email: string;
  phone: string;
  role: 'ADMIN' | 'MANAGER' | 'PETUGAS';
  password: string;
};

export function StaffManagementClient() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    role: 'PETUGAS',
    password: '',
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadStaff();
  }, []);

  async function loadStaff() {
    try {
      const res = await fetch('/api/admin/staff');
      if (!res.ok) throw new Error('Failed to load staff');
      const data = await res.json();
      setStaff(data.staff);
    } catch (error) {
      setMessage(`Error loading staff: ${error}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editingId) {
        const res = await fetch(`/api/admin/staff/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone || null,
            role: formData.role,
            ...(formData.password && { password: formData.password }),
          }),
        });
        if (!res.ok) throw new Error('Failed to update staff');
      } else {
        const res = await fetch('/api/admin/staff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            phone: formData.phone || null,
          }),
        });
        if (!res.ok) throw new Error('Failed to create staff');
      }
      setMessage('Staff updated successfully');
      setShowForm(false);
      setEditingId(null);
      setFormData({ name: '', email: '', phone: '', role: 'PETUGAS', password: '' });
      loadStaff();
    } catch (error) {
      setMessage(`Error: ${error}`);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure?')) return;
    try {
      const res = await fetch(`/api/admin/staff/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete staff');
      setMessage('Staff deleted');
      loadStaff();
    } catch (error) {
      setMessage(`Error: ${error}`);
    }
  }

  function editStaff(member: StaffMember) {
    setEditingId(member.id);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone || '',
      role: member.role as 'ADMIN' | 'MANAGER' | 'PETUGAS',
      password: '',
    });
    setShowForm(true);
  }

  if (loading) return <p>Loading staff...</p>;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Staff Management</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({ name: '', email: '', phone: '', role: 'PETUGAS', password: '' });
          }}
          className="rounded-lg bg-stayease-primary px-4 py-2 text-white hover:bg-stayease-primary/90"
        >
          {showForm ? 'Cancel' : 'Add Staff'}
        </button>
      </div>

      {message && (
        <div className="animate-slide-up rounded-lg border border-stayease-border bg-blue-50 p-4 text-sm text-blue-800">
          {message}
        </div>
      )}

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 w-full rounded border border-stayease-border px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1 w-full rounded border border-stayease-border px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="mt-1 w-full rounded border border-stayease-border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as 'ADMIN' | 'MANAGER' | 'PETUGAS' })}
                className="mt-1 w-full rounded border border-stayease-border px-3 py-2"
              >
                <option value="PETUGAS">Petugas</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">{editingId ? 'Password (leave empty to keep)' : 'Password'}</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="mt-1 w-full rounded border border-stayease-border px-3 py-2"
                required={!editingId}
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-stayease-primary px-4 py-2 text-white hover:bg-stayease-primary/90"
            >
              {editingId ? 'Update' : 'Create'} Staff
            </button>
          </form>
        </Card>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-stayease-border">
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Role</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Joined</th>
              <th className="px-4 py-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stayease-border">
            {staff.map((member) => (
              <tr key={member.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">{member.name}</td>
                <td className="px-4 py-3">{member.email}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                    member.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                    member.role === 'MANAGER' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {member.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold ${member.isActive ? 'text-green-600' : 'text-red-600'}`}>
                    {member.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{formatDate(member.createdAt)}</td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button
                    onClick={() => editStaff(member)}
                    className="text-blue-600 hover:underline text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(member.id)}
                    className="text-red-600 hover:underline text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {staff.length === 0 && (
          <p className="p-4 text-center text-slate-500">No staff members found</p>
        )}
      </div>
    </div>
  );
}

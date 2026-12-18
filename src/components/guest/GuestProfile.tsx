'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { formatPrice, formatDate } from '@/lib/utils';

type UserProfile = {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  address?: string | null;
  role: string;
};

type FormData = {
  name: string;
  phone: string;
  address: string;
  password: string;
};

export function GuestProfileClient() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    address: '',
    password: '',
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const res = await fetch('/api/guest/profile');
      if (!res.ok) throw new Error('Failed to load profile');
      const data = await res.json();
      setUser(data.user);
      setFormData({
        name: data.user.name,
        phone: data.user.phone || '',
        address: data.user.address || '',
        password: '',
      });
    } catch (error) {
      setMessage(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch('/api/guest/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone || null,
          address: formData.address || null,
          ...(formData.password && { password: formData.password }),
        }),
      });
      if (!res.ok) throw new Error('Failed to update profile');
      setMessage('Profile updated successfully');
      setEditing(false);
      loadProfile();
    } catch (error) {
      setMessage(`Error: ${error}`);
    }
  }

  if (loading) return <p>Loading profile...</p>;
  if (!user) return <p>Unable to load profile</p>;

  return (
    <div className="space-y-5">
      <Card className="p-5">
        {!editing ? (
          <div>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-600">Email</p>
                <p className="font-semibold">{user.email}</p>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="rounded-lg bg-stayease-primary px-4 py-2 text-sm font-semibold text-white hover:bg-stayease-primary/90"
              >
                Edit Profile
              </button>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-slate-600">Name</p>
                <p className="font-semibold">{user.name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Phone</p>
                <p className="font-semibold">{user.phone || 'Not provided'}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-slate-600">Address</p>
                <p className="font-semibold">{user.address || 'Not provided'}</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-4">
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
              <label className="block text-sm font-medium">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="mt-1 w-full rounded border border-stayease-border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Address</label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="mt-1 w-full rounded border border-stayease-border px-3 py-2"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Password (leave empty to keep)</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="mt-1 w-full rounded border border-stayease-border px-3 py-2"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-lg bg-stayease-primary px-4 py-2 text-sm font-semibold text-white hover:bg-stayease-primary/90"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-stayease-border px-4 py-2 text-sm font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </Card>

      {message && (
        <div className="animate-slide-up rounded-lg border border-stayease-border bg-blue-50 p-4 text-sm text-blue-800">
          {message}
        </div>
      )}
    </div>
  );
}

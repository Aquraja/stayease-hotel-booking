'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Check, Edit2, Plus, ShieldCheck, UserRound, UserX, X } from 'lucide-react';
import { permissionsForRole, PERMISSION_LABELS, type AppPermission } from '@/lib/roles';

type TeamRole = 'ADMIN' | 'MANAGER' | 'PETUGAS';
type TeamShift = 'Morning' | 'Afternoon' | 'Night';
type StaffMember = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: TeamRole;
  isActive: boolean;
  shift?: TeamShift | null;
  createdAt: string;
};
type FormValues = { name: string; email: string; phone: string; role: TeamRole; shift: TeamShift; password: string };
const initialForm: FormValues = { name: '', email: '', phone: '', role: 'PETUGAS', shift: 'Morning', password: '' };
const roleOptions: { value: TeamRole; label: string; band: string; ring: string }[] = [
  { value: 'ADMIN', label: 'Admin', band: 'bg-stayease-goldSoft/65', ring: '#A6833D' },
  { value: 'MANAGER', label: 'Manager', band: 'bg-stayease-border/50', ring: '#7C6128' },
  { value: 'PETUGAS', label: 'Staff', band: 'bg-stayease-sageSoft', ring: '#4B5A45' },
];

const permissionsFor = (role: TeamRole): readonly AppPermission[] => permissionsForRole(role);

export function StaffManagementClient() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [form, setForm] = useState<FormValues>(initialForm);
  const [confirmTarget, setConfirmTarget] = useState<StaffMember | null>(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { void loadStaff(); }, []);

  async function loadStaff() {
    try {
      const response = await fetch('/api/admin/staff');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Unable to load team members.');
      setStaff(data.staff as StaffMember[]);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to load team members.');
    } finally {
      setLoading(false);
    }
  }

  const totals = useMemo(() => ({
    ADMIN: staff.filter((member) => member.role === 'ADMIN').length,
    MANAGER: staff.filter((member) => member.role === 'MANAGER').length,
    PETUGAS: staff.filter((member) => member.role === 'PETUGAS').length,
  }), [staff]);

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setPanelOpen(true);
  }

  function openEdit(member: StaffMember) {
    setEditing(member);
    setForm({ name: member.name, email: member.email, phone: member.phone ?? '', role: member.role, shift: member.shift ?? 'Morning', password: '' });
    setPanelOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(editing ? `/api/admin/staff/${editing.id}` : '/api/admin/staff', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone || null,
          role: form.role,
          ...(form.role === 'PETUGAS' ? { shift: form.shift } : {}),
          ...(!editing ? { password: form.password } : form.password ? { password: form.password } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Unable to save team member.');
      setPanelOpen(false);
      setEditing(null);
      setMessage(`${form.name} saved.`);
      await loadStaff();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save team member.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(member: StaffMember) {
    try {
      const response = await fetch(`/api/admin/staff/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !member.isActive }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Unable to update account status.');
      setConfirmTarget(null);
      setMessage(`${member.name} is now ${member.isActive ? 'inactive' : 'active'}.`);
      await loadStaff();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to update account status.');
      setConfirmTarget(null);
    }
  }

  const grouped = roleOptions.map((role) => ({ ...role, members: staff.filter((member) => member.role === role.value) }));

  return (
    <section className="space-y-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-stayease-inkSoft">Manage who has access, and to what.</p>
          <div className="mt-5 flex flex-wrap items-center gap-5">
            {roleOptions.map((role) => {
              const total = staff.length;
              const count = totals[role.value];
              const fraction = total ? (count / total) * 100 : 0;
              return <div key={role.value} className="flex items-center gap-2.5">
                <span aria-label={`${count} of ${total} ${role.label.toLowerCase()} members`} className="grid h-11 w-11 place-items-center rounded-full" style={{ background: `conic-gradient(${role.ring} ${fraction}%, #E7DFD0 ${fraction}% 100%)` }}>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-xs font-bold text-stayease-ink">{count}</span>
                </span>
                <span><span className="block text-xs font-semibold text-stayease-ink">{role.label}</span><span className="text-[11px] text-stayease-inkSoft">{count}/{total}</span></span>
              </div>;
            })}
            <span className="text-sm font-medium text-stayease-inkSoft">{staff.length} team members</span>
          </div>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-stayease-primary to-stayease-goldDeep px-5 text-sm font-semibold text-white shadow-warm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2">
          <Plus size={17} aria-hidden="true" /> Add team member
        </button>
      </div>

      {message && <p role="status" className="rounded-lg border border-stayease-border bg-white px-4 py-3 text-sm text-stayease-inkSoft">{message}</p>}
      {loading ? <div className="grid gap-4 lg:grid-cols-3"><div className="h-64 animate-pulse rounded-xl bg-stayease-border/60" /><div className="h-64 animate-pulse rounded-xl bg-stayease-border/60" /><div className="h-64 animate-pulse rounded-xl bg-stayease-border/60" /></div> : (
        <div className="grid gap-4 lg:grid-cols-3">
          {grouped.map((group) => <section key={group.value} className="overflow-hidden rounded-xl border border-stayease-border bg-white shadow-sm">
            <header className={`flex items-center justify-between px-4 py-3 ${group.band}`}>
              <h2 className="text-sm font-bold text-stayease-ink">{group.label}</h2>
              <span className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold text-stayease-ink">{group.members.length}</span>
            </header>
            <div className="space-y-2 p-3">
              {group.members.map((member) => <article key={member.id} className="group relative rounded-lg border border-stayease-border/80 p-3 transition hover:border-stayease-goldSoft hover:bg-stayease-canvas/50">
                <div className="flex min-w-0 items-start gap-3 pr-14">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold ${group.value === 'ADMIN' ? 'bg-stayease-goldSoft text-stayease-goldDeep' : group.value === 'MANAGER' ? 'bg-stayease-border text-stayease-ink' : 'bg-stayease-sageSoft text-stayease-sage'}`}>{member.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-stayease-ink">{member.name}</span><span className="mt-0.5 block truncate text-xs text-stayease-inkSoft">{member.email}</span></span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 pl-[52px]">
                  <span className={`h-2 w-2 rounded-full ${member.isActive ? 'bg-stayease-sage' : 'bg-stayease-danger'}`} aria-label={member.isActive ? 'Active' : 'Inactive'} />
                  <span className="text-xs text-stayease-inkSoft">{member.isActive ? 'Active' : 'Inactive'}</span>
                  {member.role === 'PETUGAS' && member.shift && <span className="rounded-full border border-stayease-border px-2 py-0.5 text-[10px] font-medium text-stayease-inkSoft">{member.shift}</span>}
                </div>
                <div className="absolute right-2 top-2 flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                  <button type="button" onClick={() => openEdit(member)} aria-label={`Edit ${member.name}`} title="Edit" className="grid h-8 w-8 place-items-center rounded-md text-stayease-inkSoft hover:bg-stayease-goldSoft/60 hover:text-stayease-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary"><Edit2 size={15} /></button>
                  <button type="button" onClick={() => setConfirmTarget(member)} aria-label={`${member.isActive ? 'Deactivate' : 'Activate'} ${member.name}`} title={member.isActive ? 'Deactivate' : 'Activate'} className="grid h-8 w-8 place-items-center rounded-md text-stayease-inkSoft hover:bg-stayease-danger/10 hover:text-stayease-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-danger">{member.isActive ? <UserX size={15} /> : <Check size={15} />}</button>
                </div>
              </article>)}
              {!group.members.length && <p className="px-2 py-7 text-center text-xs text-stayease-inkSoft">No {group.label.toLowerCase()} accounts yet.</p>}
            </div>
          </section>)}
        </div>
      )}

      {panelOpen && <div className="fixed inset-0 z-[70] flex justify-end">
        <button type="button" aria-label="Close panel" className="absolute inset-0 bg-stayease-ink/40" onClick={() => setPanelOpen(false)} />
        <aside role="dialog" aria-modal="true" aria-labelledby="team-form-title" className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
          <header className="flex items-start justify-between border-b border-stayease-border px-6 py-5">
            <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-stayease-primary">Team &amp; Access</p><h2 id="team-form-title" className="mt-1 text-xl font-bold text-stayease-ink">{editing ? 'Edit team member' : 'Add team member'}</h2></div>
            <button type="button" aria-label="Close panel" onClick={() => setPanelOpen(false)} className="rounded-lg p-2 text-stayease-inkSoft hover:bg-stayease-canvas"><X size={19} /></button>
          </header>
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <label className="block text-sm font-medium text-stayease-ink">Full name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-stayease-border px-3 outline-none focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary/15" /></label>
              <label className="block text-sm font-medium text-stayease-ink">Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-stayease-border px-3 outline-none focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary/15" /></label>
              <label className="block text-sm font-medium text-stayease-ink">Phone<input type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-stayease-border px-3 outline-none focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary/15" /></label>
              <fieldset><legend className="mb-2 text-sm font-medium text-stayease-ink">Role</legend><div className="grid grid-cols-3 rounded-lg border border-stayease-border bg-stayease-canvas p-1">{roleOptions.map((option) => <button key={option.value} type="button" onClick={() => setForm({ ...form, role: option.value })} aria-pressed={form.role === option.value} className={`rounded-md px-2 py-2 text-sm font-semibold transition ${form.role === option.value ? 'bg-white text-stayease-ink shadow-sm ring-1 ring-stayease-border' : 'text-stayease-inkSoft hover:text-stayease-ink'}`}>{option.label}</button>)}</div></fieldset>
              {form.role === 'PETUGAS' && <label className="block text-sm font-medium text-stayease-ink">Shift<select value={form.shift} onChange={(event) => setForm({ ...form, shift: event.target.value as TeamShift })} className="mt-1.5 h-11 w-full rounded-lg border border-stayease-border bg-white px-3 outline-none focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary/15"><option>Morning</option><option>Afternoon</option><option>Night</option></select></label>}
              <label className="block text-sm font-medium text-stayease-ink">{editing ? 'New password (optional)' : 'Initial password'}<input required={!editing} minLength={6} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-stayease-border px-3 outline-none focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary/15" /></label>
              <section className="rounded-xl border border-stayease-border bg-stayease-canvas p-4" aria-live="polite">
                <div className="flex items-center gap-2 text-sm font-semibold text-stayease-ink"><ShieldCheck size={16} className="text-stayease-primary" />Access preview</div>
                <p className="mt-1 text-xs text-stayease-inkSoft">This role can access:</p>
                <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">{permissionsFor(form.role).map((permission) => <li key={permission} className="flex items-center gap-2 text-xs text-stayease-ink"><Check size={13} className="text-stayease-sage" />{PERMISSION_LABELS[permission]}</li>)}</ul>
              </section>
            </div>
            <footer className="flex gap-3 border-t border-stayease-border px-6 py-4"><button type="button" onClick={() => setPanelOpen(false)} className="h-11 flex-1 rounded-full border border-stayease-border text-sm font-semibold text-stayease-ink hover:bg-stayease-canvas">Cancel</button><button type="submit" disabled={saving} className="h-11 flex-1 rounded-full bg-gradient-to-r from-stayease-primary to-stayease-goldDeep text-sm font-semibold text-white shadow-warm disabled:cursor-not-allowed disabled:opacity-60">{saving ? 'Saving...' : editing ? 'Save changes' : 'Add member'}</button></footer>
          </form>
        </aside>
      </div>}

      {confirmTarget && <div className="fixed inset-0 z-[80] grid place-items-center bg-stayease-ink/45 p-4">
        <section role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-md rounded-2xl border border-stayease-border bg-white p-6 shadow-2xl">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-stayease-canvas text-stayease-primary"><UserRound size={20} /></div>
          <h2 id="confirm-title" className="mt-4 text-lg font-bold text-stayease-ink">{confirmTarget.isActive ? `Deactivate ${confirmTarget.name}?` : `Activate ${confirmTarget.name}?`}</h2>
          <p className="mt-2 text-sm leading-6 text-stayease-inkSoft">{confirmTarget.isActive ? 'This account will no longer be able to sign in. Booking and account history will be kept.' : 'This account will be able to sign in again with its existing account history.'}</p>
          <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setConfirmTarget(null)} className="h-10 rounded-full border border-stayease-border px-4 text-sm font-semibold text-stayease-ink hover:bg-stayease-canvas">Cancel</button><button type="button" onClick={() => void toggleActive(confirmTarget)} className={`h-10 rounded-full px-4 text-sm font-semibold text-white ${confirmTarget.isActive ? 'bg-stayease-danger hover:bg-stayease-danger/90' : 'bg-stayease-sage hover:bg-stayease-sage/90'}`}>{confirmTarget.isActive ? 'Deactivate' : 'Activate'}</button></div>
        </section>
      </div>}
    </section>
  );
}

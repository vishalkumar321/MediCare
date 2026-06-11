import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import FamilyMemberCard from '../components/FamilyMemberCard';
import { Plus, Search, Heart, Users, FileText, Pill } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [form, setForm] = useState({ name: '', relation: 'SPOUSE', dateOfBirth: '', bloodGroup: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchMembers(); }, []);

  const fetchMembers = async () => {
    try {
      const { data } = await api.get('/family');
      setMembers(data.data.members);
    } catch { toast.error('Failed to load family members.'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditMember(null); setForm({ name: '', relation: 'SPOUSE', dateOfBirth: '', bloodGroup: '' }); setShowModal(true); };
  const openEdit = (m) => { setEditMember(m); setForm({ name: m.name, relation: m.relation, dateOfBirth: m.dateOfBirth ? m.dateOfBirth.split('T')[0] : '', bloodGroup: m.bloodGroup || '' }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editMember) {
        await api.put(`/family/${editMember.id}`, form);
        toast.success('Family member updated.');
      } else {
        await api.post('/family', form);
        toast.success('Family member added.');
      }
      setShowModal(false);
      fetchMembers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (member) => {
    if (!window.confirm(`Remove ${member.name}? This will also delete their records.`)) return;
    try {
      await api.delete(`/family/${member.id}`);
      toast.success('Family member removed.');
      fetchMembers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete.'); }
  };

  const filtered = members.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
  const totalRecords = members.reduce((s, m) => s + (m._count?.records ?? 0), 0);
  const totalMeds = members.reduce((s, m) => s + (m._count?.medications ?? 0), 0);

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const RELATIONS = ['SPOUSE', 'PARENT', 'CHILD', 'SIBLING', 'OTHER'];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container">
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>
                Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
              </h1>
              <p style={{ color: '#94a3b8', fontSize: 15 }}>Manage your family's health records in one place.</p>
            </div>
            <button onClick={openAdd} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Plus size={16} /> Add Family Member
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
          {[
            { icon: Users, label: 'Family Members', value: members.length, color: '#14b8a6' },
            { icon: FileText, label: 'Total Records', value: totalRecords, color: '#60a5fa' },
            { icon: Pill, label: 'Active Medications', value: totalMeds, color: '#a78bfa' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="glass" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}22`, border: `1px solid ${color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={22} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9' }}>{value}</div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 24, maxWidth: 360 }}>
          <Search size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input className="input" style={{ paddingLeft: 38 }} placeholder="Search family members..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Members Grid */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}>
            <div className="spinner" style={{ width: 32, height: 32 }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 80 }}>
            <Heart size={56} color="#1f2937" style={{ margin: '0 auto 20px' }} />
            <h3 style={{ color: '#94a3b8', fontSize: 18, marginBottom: 10 }}>No family members yet</h3>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24 }}>Add your family members to start managing their health records.</p>
            <button onClick={openAdd} className="btn-primary"><Plus size={16} style={{ marginRight: 8 }} />Add First Member</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {filtered.map(m => (
              <FamilyMemberCard key={m.id} member={m} onEdit={openEdit} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 500,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
          backdropFilter: 'blur(4px)',
        }}>
          <div className="glass" style={{ width: '100%', maxWidth: 440, padding: 32 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginBottom: 24 }}>
              {editMember ? 'Edit Family Member' : 'Add Family Member'}
            </h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label>Full Name</label>
                <input className="input" required placeholder="Name"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              {!editMember && (
                <div>
                  <label>Relation</label>
                  <select className="input" value={form.relation} onChange={e => setForm({ ...form, relation: e.target.value })}>
                    {RELATIONS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label>Date of Birth</label>
                <input type="date" className="input" value={form.dateOfBirth} onChange={e => setForm({ ...form, dateOfBirth: e.target.value })} />
              </div>
              <div>
                <label>Blood Group</label>
                <select className="input" value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
                  <option value="">Unknown</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary" style={{ flex: 1 }}>
                  {saving ? 'Saving…' : (editMember ? 'Update' : 'Add Member')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

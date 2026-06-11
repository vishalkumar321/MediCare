import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import FamilyMemberCard from '../components/FamilyMemberCard';
import { Plus, Users } from 'lucide-react';

const RELATIONS = ['SPOUSE', 'PARENT', 'CHILD', 'SIBLING', 'OTHER'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function FamilyPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [form, setForm] = useState({ name: '', relation: 'SPOUSE', dateOfBirth: '', bloodGroup: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchMembers(); }, []);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/family');
      setMembers(data.data.members);
    } catch { toast.error('Failed to load family members.'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditMember(null); setForm({ name: '', relation: 'SPOUSE', dateOfBirth: '', bloodGroup: '' }); setShowModal(true); };
  const openEdit = (m) => { setEditMember(m); setForm({ name: m.name, relation: m.relation, dateOfBirth: m.dateOfBirth?.split('T')[0] || '', bloodGroup: m.bloodGroup || '' }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editMember) {
        await api.put(`/family/${editMember.id}`, form);
        toast.success('Updated.');
      } else {
        await api.post('/family', form);
        toast.success('Family member added.');
      }
      setShowModal(false);
      fetchMembers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (member) => {
    if (!window.confirm(`Remove ${member.name}?`)) return;
    try {
      await api.delete(`/family/${member.id}`);
      toast.success('Removed.');
      fetchMembers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>
              <span className="gradient-text">Family</span> Members
            </h1>
            <p style={{ color: '#94a3b8', fontSize: 14 }}>{members.length} member{members.length !== 1 ? 's' : ''} in your care</p>
          </div>
          <button onClick={openAdd} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={16} /> Add Member
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : members.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 80 }}>
            <Users size={56} color="#1f2937" style={{ margin: '0 auto 16px' }} />
            <p style={{ color: '#94a3b8', fontSize: 16 }}>No family members yet.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {members.map(m => <FamilyMemberCard key={m.id} member={m} onEdit={openEdit} onDelete={handleDelete} />)}
          </div>
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, backdropFilter: 'blur(4px)' }}>
          <div className="glass" style={{ width: '100%', maxWidth: 440, padding: 32 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginBottom: 24 }}>
              {editMember ? 'Edit Member' : 'Add Family Member'}
            </h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label>Full Name</label>
                <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Name" />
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

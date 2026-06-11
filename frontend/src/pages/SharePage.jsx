import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import ShareTokenCard from '../components/ShareTokenCard';
import { Plus, Share2, Users } from 'lucide-react';

export default function SharePage() {
  const [tokens, setTokens] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ memberId: '', duration: '24h', maxAccessCount: 3 });
  const [creating, setCreating] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tokensRes, membersRes] = await Promise.all([
        api.get('/share'),
        api.get('/family'),
      ]);
      setTokens(tokensRes.data.data.tokens);
      const mems = membersRes.data.data.members;
      setMembers(mems);
      if (mems.length > 0) setForm(f => ({ ...f, memberId: mems[0].id }));
    } catch { toast.error('Failed to load data.'); }
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/share', form);
      toast.success('Share link created!');
      setShowModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create link.'); }
    finally { setCreating(false); }
  };

  const handleRevoke = async (id) => {
    if (!window.confirm('Revoke this share link? It will stop working immediately.')) return;
    try {
      await api.delete(`/share/${id}`);
      toast.success('Share link revoked.');
      fetchData();
    } catch { toast.error('Failed to revoke.'); }
  };

  const activeCount = tokens.filter(t => t.status === 'active').length;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>
              Share <span className="gradient-text">Records</span>
            </h1>
            <p style={{ color: '#94a3b8', fontSize: 14 }}>
              Create secure, time-limited share links for doctors or specialists.
            </p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={16} /> Create Share Link
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
          {[
            { label: 'Total Links', value: tokens.length, color: '#14b8a6' },
            { label: 'Active', value: activeCount, color: '#10b981' },
            { label: 'Expired / Revoked', value: tokens.length - activeCount, color: '#94a3b8' },
          ].map(({ label, value, color }) => (
            <div key={label} className="glass" style={{ padding: '16px 24px', minWidth: 140 }}>
              <div style={{ fontSize: 26, fontWeight: 800, color }}>{value}</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Tokens List */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : tokens.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 80 }}>
            <Share2 size={56} color="#1f2937" style={{ margin: '0 auto 20px' }} />
            <h3 style={{ color: '#94a3b8', marginBottom: 10 }}>No share links yet</h3>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24 }}>Create a secure link to share records with a doctor.</p>
            <button onClick={() => setShowModal(true)} className="btn-primary"><Plus size={16} style={{ marginRight: 8 }} />Create First Link</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {tokens.map(t => <ShareTokenCard key={t.id} token={t} onRevoke={handleRevoke} />)}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, backdropFilter: 'blur(4px)' }}>
          <div className="glass" style={{ width: '100%', maxWidth: 420, padding: 32 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginBottom: 24 }}>
              Create Share Link
            </h2>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label>Family Member</label>
                <select className="input" value={form.memberId} onChange={e => setForm({ ...form, memberId: e.target.value })}>
                  {members.map(m => <option key={m.id} value={m.id}>{m.name} ({m.relation})</option>)}
                </select>
              </div>
              <div>
                <label>Link Expires In</label>
                <select className="input" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })}>
                  <option value="6h">6 Hours</option>
                  <option value="12h">12 Hours</option>
                  <option value="24h">24 Hours (default)</option>
                  <option value="48h">48 Hours</option>
                </select>
              </div>
              <div>
                <label>Max Access Count (1–10)</label>
                <input type="number" min={1} max={10} className="input" value={form.maxAccessCount}
                  onChange={e => setForm({ ...form, maxAccessCount: Number(e.target.value) })} />
              </div>
              <div style={{ background: 'rgba(13,148,136,0.08)', border: '1px solid rgba(13,148,136,0.2)', borderRadius: 10, padding: 14, fontSize: 12, color: '#94a3b8', lineHeight: 1.7 }}>
                🔒 The recipient can view records but <strong style={{ color: '#f1f5f9' }}>cannot download</strong> files or see your personal contact info.
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" disabled={creating} className="btn-primary" style={{ flex: 1 }}>
                  {creating ? 'Creating…' : 'Create Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

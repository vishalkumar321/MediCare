import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import MedicationCard from '../components/MedicationCard';
import { Plus, ArrowLeft, Pill } from 'lucide-react';

export default function MedicationsPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const [activeMeds, setActiveMeds] = useState([]);
  const [pastMeds, setPastMeds] = useState([]);
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');

  useEffect(() => {
    fetchData();
  }, [memberId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [memberRes, activeRes, pastRes] = await Promise.all([
        api.get('/family'),
        api.get(`/family/${memberId}/medications?isActive=true`),
        api.get(`/family/${memberId}/medications?isActive=false`),
      ]);
      const m = memberRes.data.data.members.find(m => m.id === memberId);
      setMember(m);
      setActiveMeds(activeRes.data.data.medications);
      setPastMeds(pastRes.data.data.medications);
    } catch { toast.error('Failed to load medications.'); }
    finally { setLoading(false); }
  };

  const handleDeactivate = async (med) => {
    if (!window.confirm(`Mark "${med.medicineName}" as completed?`)) return;
    try {
      await api.delete(`/family/${memberId}/medications/${med.id}`);
      toast.success('Medication marked as complete.');
      fetchData();
    } catch { toast.error('Failed to update.'); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container">
        <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9' }}>
              {member?.name}'s <span className="gradient-text">Medications</span>
            </h1>
            <p style={{ color: '#94a3b8', fontSize: 14, marginTop: 4 }}>{activeMeds.length} active</p>
          </div>
          <Link to={`/family/${memberId}/medications/add`} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', padding: '10px 18px' }}>
            <Plus size={16} /> Add Medication
          </Link>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(255,255,255,0.04)', padding: 4, borderRadius: 10, width: 'fit-content' }}>
          {['active', 'past'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
              background: tab === t ? 'linear-gradient(135deg, #0d9488, #0891b2)' : 'transparent',
              color: tab === t ? 'white' : '#94a3b8',
            }}>
              {t === 'active' ? `Active (${activeMeds.length})` : `Past (${pastMeds.length})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {(tab === 'active' ? activeMeds : pastMeds).length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', paddingTop: 60 }}>
                <Pill size={48} color="#1f2937" style={{ margin: '0 auto 16px' }} />
                <p style={{ color: '#94a3b8', fontSize: 16 }}>No {tab} medications.</p>
              </div>
            ) : (
              (tab === 'active' ? activeMeds : pastMeds).map(med => (
                <MedicationCard key={med.id} medication={med}
                  onToggleActive={handleDeactivate}
                  onEdit={() => {}} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

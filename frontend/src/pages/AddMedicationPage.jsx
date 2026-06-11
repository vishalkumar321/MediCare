import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { ArrowLeft, Plus, X, Clock } from 'lucide-react';

const FREQUENCIES = ['ONCE_DAILY', 'TWICE_DAILY', 'THRICE_DAILY', 'AS_NEEDED'];

export default function AddMedicationPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    medicineName: '', dosage: '', frequency: 'ONCE_DAILY',
    startDate: '', endDate: '', notes: '',
    reminderEnabled: false, reminderTimes: ['08:00'],
  });
  const [loading, setLoading] = useState(false);

  const addReminderTime = () => {
    if (form.reminderTimes.length >= 4) return toast.error('Max 4 reminder times.');
    setForm({ ...form, reminderTimes: [...form.reminderTimes, '08:00'] });
  };

  const removeReminderTime = (i) => {
    setForm({ ...form, reminderTimes: form.reminderTimes.filter((_, idx) => idx !== i) });
  };

  const updateReminderTime = (i, val) => {
    const times = [...form.reminderTimes];
    times[i] = val;
    setForm({ ...form, reminderTimes: times });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.medicineName || !form.startDate) return toast.error('Medicine name and start date required.');
    setLoading(true);
    try {
      await api.post(`/family/${memberId}/medications`, {
        ...form,
        reminderTimes: form.reminderEnabled ? form.reminderTimes : [],
      });
      toast.success('Medication added successfully!');
      navigate(`/family/${memberId}/medications`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add medication.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container" style={{ maxWidth: 600 }}>
        <button onClick={() => navigate(`/family/${memberId}/medications`)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back to Medications
        </button>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9', marginBottom: 28 }}>
          Add <span className="gradient-text">Medication</span>
        </h1>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="glass" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1 }}>Medication Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ gridColumn: '1/-1' }}>
                <label>Medicine Name *</label>
                <input className="input" required placeholder="e.g., Metformin 500mg"
                  value={form.medicineName} onChange={e => setForm({ ...form, medicineName: e.target.value })} />
              </div>
              <div>
                <label>Dosage</label>
                <input className="input" placeholder="e.g., 1 tablet"
                  value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })} />
              </div>
              <div>
                <label>Frequency</label>
                <select className="input" value={form.frequency} onChange={e => setForm({ ...form, frequency: e.target.value })}>
                  {FREQUENCIES.map(f => <option key={f} value={f}>{f.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <div>
                <label>Start Date *</label>
                <input type="date" className="input" required value={form.startDate}
                  onChange={e => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div>
                <label>End Date (optional)</label>
                <input type="date" className="input" value={form.endDate}
                  onChange={e => setForm({ ...form, endDate: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label>Notes</label>
                <textarea className="input" rows={2} placeholder="Special instructions…"
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                  style={{ resize: 'vertical' }} />
              </div>
            </div>
          </div>

          {/* Reminders */}
          <div className="glass" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Medication Reminders</h3>
                <p style={{ fontSize: 12, color: '#64748b' }}>In-app notifications at these times</p>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', margin: 0 }}>
                <span style={{ fontSize: 13, color: '#94a3b8' }}>Enable</span>
                <div onClick={() => setForm({ ...form, reminderEnabled: !form.reminderEnabled })} style={{
                  width: 44, height: 24, borderRadius: 12, cursor: 'pointer',
                  background: form.reminderEnabled ? 'linear-gradient(135deg, #0d9488, #0891b2)' : 'rgba(255,255,255,0.1)',
                  transition: 'all 0.3s', position: 'relative',
                }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: '50%', background: 'white',
                    position: 'absolute', top: 3,
                    left: form.reminderEnabled ? 23 : 3,
                    transition: 'left 0.3s',
                  }} />
                </div>
              </label>
            </div>

            {form.reminderEnabled && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {form.reminderTimes.map((time, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Clock size={15} color="#14b8a6" />
                    <input type="time" className="input" value={time}
                      onChange={e => updateReminderTime(i, e.target.value)}
                      style={{ flex: 1 }} />
                    {form.reminderTimes.length > 1 && (
                      <button type="button" onClick={() => removeReminderTime(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addReminderTime} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, width: 'fit-content' }}>
                  <Plus size={14} /> Add Time
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={() => navigate(`/family/${memberId}/medications`)}>Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary" style={{ flex: 2, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {loading ? <div className="spinner" style={{ width: 18, height: 18 }} /> : <><Plus size={16} /> Add Medication</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { ArrowLeft, Upload, X, Tag } from 'lucide-react';

const RECORD_TYPES = ['PRESCRIPTION', 'LAB_REPORT', 'SCAN', 'VACCINATION', 'DISCHARGE_SUMMARY', 'OTHER'];

export default function UploadRecordPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    recordType: 'PRESCRIPTION', title: '', doctorName: '',
    hospitalName: '', recordDate: '', notes: '', tags: '',
  });
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFile = (f) => {
    if (!f) return;
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(f.type)) return toast.error('Only PDF, JPG, PNG allowed.');
    if (f.size > 5 * 1024 * 1024) return toast.error('File must be under 5MB.');
    setFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.recordDate) return toast.error('Title and record date are required.');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('file', file);
      await api.post(`/family/${memberId}/records`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Health record uploaded successfully!');
      navigate(`/family/${memberId}/records`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container" style={{ maxWidth: 680 }}>
        <button onClick={() => navigate(`/family/${memberId}/records`)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back to Records
        </button>

        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9', marginBottom: 28 }}>
          Upload <span className="gradient-text">Health Record</span>
        </h1>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="glass" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#94a3b8', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Record Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label>Record Title *</label>
                <input className="input" required placeholder="e.g., Blood Test Results - June 2025"
                  value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label>Record Type</label>
                <select className="input" value={form.recordType} onChange={e => setForm({ ...form, recordType: e.target.value })}>
                  {RECORD_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <div>
                <label>Record Date *</label>
                <input type="date" className="input" required value={form.recordDate}
                  onChange={e => setForm({ ...form, recordDate: e.target.value })} />
              </div>
              <div>
                <label>Doctor Name</label>
                <input className="input" placeholder="Dr. Smith"
                  value={form.doctorName} onChange={e => setForm({ ...form, doctorName: e.target.value })} />
              </div>
              <div>
                <label>Hospital / Clinic</label>
                <input className="input" placeholder="City Hospital"
                  value={form.hospitalName} onChange={e => setForm({ ...form, hospitalName: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label>Notes</label>
                <textarea className="input" rows={3} placeholder="Additional notes about this record…"
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                  style={{ resize: 'vertical' }} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label>Tags (comma separated)</label>
                <div style={{ position: 'relative' }}>
                  <Tag size={15} color="#64748b" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <input className="input" style={{ paddingLeft: 36 }} placeholder="diabetes, routine, annual"
                    value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
                </div>
                <p style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>Tags will be split by commas</p>
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div className="glass" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#94a3b8', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Attach File (Optional)</h3>
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
              onClick={() => document.getElementById('file-input').click()}
              style={{
                border: `2px dashed ${dragOver ? '#14b8a6' : 'rgba(255,255,255,0.12)'}`,
                borderRadius: 12, padding: 36, textAlign: 'center', cursor: 'pointer',
                background: dragOver ? 'rgba(13,148,136,0.06)' : 'rgba(255,255,255,0.02)',
                transition: 'all 0.2s',
              }}>
              <input id="file-input" type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: 'none' }}
                onChange={e => handleFile(e.target.files[0])} />
              <Upload size={32} color={dragOver ? '#14b8a6' : '#64748b'} style={{ margin: '0 auto 12px' }} />
              <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 4 }}>
                {file ? file.name : 'Drag & drop or click to upload'}
              </p>
              <p style={{ color: '#64748b', fontSize: 12 }}>PDF, JPG, PNG • Max 5MB</p>
            </div>
            {file && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, background: 'rgba(13,148,136,0.1)', border: '1px solid rgba(13,148,136,0.25)', borderRadius: 8, padding: '8px 14px' }}>
                <span style={{ fontSize: 13, color: '#14b8a6' }}>{file.name} ({(file.size / 1024).toFixed(0)} KB)</span>
                <button type="button" onClick={() => setFile(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X size={16} /></button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={() => navigate(`/family/${memberId}/records`)}>Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary" style={{ flex: 2, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {loading ? <div className="spinner" style={{ width: 18, height: 18 }} /> : <><Upload size={16} /> Upload Record</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

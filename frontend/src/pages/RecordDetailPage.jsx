import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import FilePreview from '../components/FilePreview';
import { ArrowLeft, Edit2, Trash2, Calendar, User, Building2, Tag, FileText } from 'lucide-react';
import { format } from 'date-fns';

const RECORD_TYPES = ['PRESCRIPTION', 'LAB_REPORT', 'SCAN', 'VACCINATION', 'DISCHARGE_SUMMARY', 'OTHER'];

export default function RecordDetailPage() {
  const { memberId, recordId } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRecord();
  }, [recordId]);

  const fetchRecord = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/family/${memberId}/records/${recordId}`);
      setRecord(data.data.record);
      const r = data.data.record;
      setForm({
        title: r.title, recordType: r.recordType,
        doctorName: r.doctorName || '', hospitalName: r.hospitalName || '',
        recordDate: r.recordDate?.split('T')[0] || '', notes: r.notes || '',
        tags: r.tags?.join(', ') || '',
      });
    } catch { toast.error('Record not found.'); navigate(`/family/${memberId}/records`); }
    finally { setLoading(false); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const tags = form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
      await api.put(`/family/${memberId}/records/${recordId}`, { ...form, tags });
      toast.success('Record updated.');
      setEditing(false);
      fetchRecord();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this record? It will be archived and hidden.')) return;
    try {
      await api.delete(`/family/${memberId}/records/${recordId}`);
      toast.success('Record deleted.');
      navigate(`/family/${memberId}/records`);
    } catch { toast.error('Delete failed.'); }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 100 }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container" style={{ maxWidth: 800 }}>
        <button onClick={() => navigate(`/family/${memberId}/records`)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back to Records
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9' }}>{record?.title}</h1>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setEditing(!editing)} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <Edit2 size={14} /> {editing ? 'Cancel' : 'Edit'}
            </button>
            <button onClick={handleDelete} className="btn-danger" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          {[
            { icon: FileText, label: 'Type', value: record?.recordType?.replace(/_/g, ' ') },
            { icon: Calendar, label: 'Date', value: record?.recordDate ? format(new Date(record.recordDate), 'MMMM dd, yyyy') : '—' },
            { icon: User, label: 'Doctor', value: record?.doctorName || '—' },
            { icon: Building2, label: 'Hospital', value: record?.hospitalName || '—' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="glass" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(13,148,136,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={16} color="#14b8a6" />
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
                <div style={{ fontSize: 14, color: '#f1f5f9', fontWeight: 500 }}>{value}</div>
              </div>
            </div>
          ))}
        </div>

        {record?.notes && !editing && (
          <div className="glass" style={{ padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontSize: 13, color: '#94a3b8', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Notes</h3>
            <p style={{ color: '#f1f5f9', fontSize: 14, lineHeight: 1.7 }}>{record.notes}</p>
          </div>
        )}

        {record?.tags?.length > 0 && !editing && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20, alignItems: 'center' }}>
            <Tag size={14} color="#94a3b8" />
            {record.tags.map(t => (
              <span key={t} style={{ fontSize: 12, color: '#94a3b8', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: 20 }}>{t}</span>
            ))}
          </div>
        )}

        {/* Edit Form */}
        {editing && (
          <form onSubmit={handleUpdate} className="glass" style={{ padding: 24, marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1 }}>Edit Record Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ gridColumn: '1/-1' }}>
                <label>Title</label>
                <input className="input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label>Record Type</label>
                <select className="input" value={form.recordType} onChange={e => setForm({ ...form, recordType: e.target.value })}>
                  {RECORD_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <div>
                <label>Record Date</label>
                <input type="date" className="input" value={form.recordDate} onChange={e => setForm({ ...form, recordDate: e.target.value })} />
              </div>
              <div>
                <label>Doctor</label>
                <input className="input" value={form.doctorName} onChange={e => setForm({ ...form, doctorName: e.target.value })} />
              </div>
              <div>
                <label>Hospital</label>
                <input className="input" value={form.hospitalName} onChange={e => setForm({ ...form, hospitalName: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label>Notes</label>
                <textarea className="input" rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label>Tags (comma separated)</label>
                <input className="input" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary" style={{ flex: 1 }}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

        {/* File Preview */}
        {(record?.fileData || record?.fileType) && (
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#94a3b8', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 }}>Attached File</h3>
            <FilePreview fileData={record.fileData} fileType={record.fileType} fileName={record.fileName} />
          </div>
        )}
      </div>
    </div>
  );
}

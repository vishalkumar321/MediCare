import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import AuditLogTable from '../components/AuditLogTable';
import { Activity, ChevronLeft, ChevronRight } from 'lucide-react';

const ACTIONS = ['LOGIN', 'LOGOUT', 'REGISTER', 'RECORD_UPLOADED', 'RECORD_DELETED', 'SHARE_TOKEN_CREATED', 'SHARE_TOKEN_REVOKED', 'SHARE_TOKEN_ACCESSED', 'MEDICATION_ADDED', 'FAMILY_MEMBER_ADDED'];

export default function ActivityPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [loading, setLoading] = useState(true);
  const LIMIT = 20;

  useEffect(() => { fetchLogs(); }, [page, action]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: LIMIT });
      if (action) params.set('action', action);
      const { data } = await api.get(`/activity?${params}`);
      setLogs(data.data.logs);
      setTotal(data.data.total);
    } catch { toast.error('Failed to load activity.'); }
    finally { setLoading(false); }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container">
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>
            Security & <span className="gradient-text">Activity</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>Your personal audit trail. All actions are logged for your security.</p>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <select className="input" style={{ maxWidth: 220 }} value={action} onChange={e => { setAction(e.target.value); setPage(1); }}>
            <option value="">All Actions</option>
            {ACTIONS.map(a => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
          </select>
          <span style={{ color: '#64748b', fontSize: 13 }}>{total} log{total !== 1 ? 's' : ''} found</span>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : (
          <>
            <AuditLogTable logs={logs} showActor={false} />
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 24 }}>
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-ghost" style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <ChevronLeft size={15} /> Prev
                </button>
                <span style={{ fontSize: 13, color: '#94a3b8' }}>Page {page} of {totalPages}</span>
                <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="btn-ghost" style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 4 }}>
                  Next <ChevronRight size={15} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

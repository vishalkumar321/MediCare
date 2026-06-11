import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import AuditLogTable from '../components/AuditLogTable';
import { Shield, Users, FileText, Share2, Pill, UserCheck, UserX, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

const ALL_ACTIONS = ['LOGIN', 'LOGOUT', 'RECORD_UPLOADED', 'RECORD_DELETED', 'SHARE_TOKEN_CREATED', 'SHARE_TOKEN_REVOKED', 'SHARE_TOKEN_ACCESSED', 'MEDICATION_ADDED', 'FAMILY_MEMBER_ADDED', 'ACCOUNT_DEACTIVATED', 'ACCOUNT_REACTIVATED'];

export default function AdminPage() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [logTotal, setLogTotal] = useState(0);
  const [logPage, setLogPage] = useState(1);
  const [logAction, setLogAction] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tab === 'overview') fetchStats();
    if (tab === 'users') fetchUsers();
    if (tab === 'logs') fetchLogs();
  }, [tab, logPage, logAction]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data.data);
    } catch {} finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.data.users);
    } catch {} finally { setLoading(false); }
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: logPage, limit: 30 });
      if (logAction) params.set('action', logAction);
      const { data } = await api.get(`/admin/audit-logs?${params}`);
      setLogs(data.data.logs);
      setLogTotal(data.data.total);
    } catch {} finally { setLoading(false); }
  };

  const toggleUser = async (userId, isActive) => {
    const action = isActive ? 'deactivate' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${action} this account?`)) return;
    try {
      await api.put(`/admin/users/${userId}/toggle-active`);
      toast.success(`Account ${action}d.`);
      fetchUsers();
    } catch { toast.error('Failed.'); }
  };

  const totalLogPages = Math.ceil(logTotal / 30);

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: 'Users' },
    { id: 'logs', label: 'Audit Logs' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={22} color="#a78bfa" />
          </div>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9' }}>Admin <span className="gradient-text">Dashboard</span></h1>
            <p style={{ color: '#94a3b8', fontSize: 13 }}>System management and oversight</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: 'rgba(255,255,255,0.04)', padding: 4, borderRadius: 10, width: 'fit-content' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '8px 22px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
              background: tab === t.id ? 'linear-gradient(135deg, #0d9488, #0891b2)' : 'transparent',
              color: tab === t.id ? 'white' : '#94a3b8',
            }}>{t.label}</button>
          ))}
        </div>

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        )}

        {/* Overview Tab */}
        {tab === 'overview' && !loading && stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {[
              { icon: Users, label: 'Total Users', value: stats.totalUsers, color: '#14b8a6' },
              { icon: FileText, label: 'Total Records', value: stats.totalRecords, color: '#60a5fa' },
              { icon: Share2, label: 'Active Share Links', value: stats.totalShareTokens, color: '#a78bfa' },
              { icon: Pill, label: 'Active Medications', value: stats.totalMedications, color: '#fb923c' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="glass" style={{ padding: 24, textAlign: 'center' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: `${color}22`, border: `1px solid ${color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <Icon size={24} color={color} />
                </div>
                <div style={{ fontSize: 32, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>{value}</div>
                <div style={{ fontSize: 13, color: '#94a3b8' }}>{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && !loading && (
          <div>
            <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    {['Name', 'Email', 'Role', 'Members', 'Records', 'Status', 'Joined', 'Action'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                      <td style={{ padding: '12px 16px', fontSize: 14, color: '#f1f5f9', fontWeight: 500 }}>{u.name}</td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#94a3b8' }}>{u.email}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className={`badge ${u.role === 'ADMIN' ? 'badge-purple' : 'badge-gray'}`}>{u.role}</span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#94a3b8', textAlign: 'center' }}>{u._count?.familyMembers ?? 0}</td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#94a3b8', textAlign: 'center' }}>{u.recordCount ?? 0}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>{u.isActive ? '● Active' : '○ Inactive'}</span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748b', whiteSpace: 'nowrap' }}>
                        {format(new Date(u.createdAt), 'MMM dd, yyyy')}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {u.role !== 'ADMIN' && (
                          <button onClick={() => toggleUser(u.id, u.isActive)}
                            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 500, transition: 'all 0.2s', background: u.isActive ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', color: u.isActive ? '#ef4444' : '#10b981' }}>
                            {u.isActive ? <><UserX size={13} /> Deactivate</> : <><UserCheck size={13} /> Activate</>}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Logs Tab */}
        {tab === 'logs' && !loading && (
          <div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="input" style={{ maxWidth: 240 }} value={logAction} onChange={e => { setLogAction(e.target.value); setLogPage(1); }}>
                <option value="">All Actions</option>
                {ALL_ACTIONS.map(a => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
              </select>
              <span style={{ color: '#64748b', fontSize: 13 }}>{logTotal} total logs</span>
            </div>
            <AuditLogTable logs={logs} showActor={true} />
            {totalLogPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 20 }}>
                <button disabled={logPage === 1} onClick={() => setLogPage(p => p - 1)} className="btn-ghost" style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                  <ChevronLeft size={15} /> Prev
                </button>
                <span style={{ fontSize: 13, color: '#94a3b8' }}>{logPage} / {totalLogPages}</span>
                <button disabled={logPage === totalLogPages} onClick={() => setLogPage(p => p + 1)} className="btn-ghost" style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                  Next <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

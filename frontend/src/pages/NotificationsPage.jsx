import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { Bell, CheckCheck, Clock, Pill } from 'lucide-react';
import { format } from 'date-fns';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.data.notifications);
    } catch { toast.error('Failed to load notifications.'); }
    finally { setLoading(false); }
  };

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(n => n.filter(x => x.id !== id));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications([]);
      toast.success('All notifications cleared.');
    } catch { toast.error('Failed to clear.'); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container" style={{ maxWidth: 700 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>
              <span className="gradient-text">Notifications</span>
            </h1>
            <p style={{ color: '#94a3b8', fontSize: 14 }}>{notifications.length} unread medication reminder{notifications.length !== 1 ? 's' : ''}</p>
          </div>
          {notifications.length > 0 && (
            <button onClick={markAllRead} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <CheckCheck size={15} /> Mark All Read
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : notifications.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 80 }}>
            <Bell size={56} color="#1f2937" style={{ margin: '0 auto 20px' }} />
            <h3 style={{ color: '#94a3b8', marginBottom: 8 }}>All caught up!</h3>
            <p style={{ color: '#64748b', fontSize: 14 }}>No unread medication reminders.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notifications.map(n => (
              <div key={n.id} className="glass fade-in" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(13,148,136,0.15)', border: '1px solid rgba(13,148,136,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Pill size={20} color="#14b8a6" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}>
                    💊 {n.medication?.medicineName} — {n.medication?.dosage}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', display: 'flex', gap: 12 }}>
                    <span>For: {n.member?.name}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={11} /> {format(new Date(n.scheduledTime), 'MMM dd, HH:mm')}
                    </span>
                  </div>
                </div>
                <button onClick={() => markRead(n.id)} className="btn-ghost" style={{ padding: '6px 14px', fontSize: 12 }}>
                  Dismiss
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

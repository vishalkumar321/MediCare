import { format } from 'date-fns';

const ACTION_COLORS = {
  LOGIN: 'badge-green',
  LOGOUT: 'badge-gray',
  REGISTER: 'badge-teal',
  RECORD_UPLOADED: 'badge-blue',
  RECORD_DELETED: 'badge-red',
  SHARE_TOKEN_CREATED: 'badge-purple',
  SHARE_TOKEN_REVOKED: 'badge-yellow',
  SHARE_TOKEN_ACCESSED: 'badge-orange',
  MEDICATION_ADDED: 'badge-pink',
  FAMILY_MEMBER_ADDED: 'badge-teal',
  ACCOUNT_DEACTIVATED: 'badge-red',
  ACCOUNT_REACTIVATED: 'badge-green',
};

export default function AuditLogTable({ logs, showActor = false }) {
  if (!logs?.length) {
    return (
      <div style={{
        textAlign: 'center', padding: 40, color: '#94a3b8', fontSize: 14,
        background: 'rgba(255,255,255,0.02)', borderRadius: 12,
        border: '1px dashed rgba(255,255,255,0.1)',
      }}>
        No activity logs found.
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            {showActor && <th style={thStyle}>User</th>}
            <th style={thStyle}>Action</th>
            <th style={thStyle}>Description</th>
            <th style={thStyle}>IP</th>
            <th style={thStyle}>Time</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, i) => (
            <tr key={log.id} style={{
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(13,148,136,0.06)'}
              onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)'}
            >
              {showActor && (
                <td style={tdStyle}>
                  <div style={{ fontSize: 13, color: '#f1f5f9' }}>{log.actor?.name || '—'}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{log.actor?.email}</div>
                </td>
              )}
              <td style={tdStyle}>
                <span className={`badge ${ACTION_COLORS[log.action] || 'badge-gray'}`} style={{ fontSize: 10 }}>
                  {log.action}
                </span>
              </td>
              <td style={{ ...tdStyle, color: '#94a3b8', fontSize: 13, maxWidth: 280 }}>
                {log.description || '—'}
              </td>
              <td style={{ ...tdStyle, color: '#64748b', fontSize: 12, fontFamily: 'monospace' }}>
                {log.ipAddress || '—'}
              </td>
              <td style={{ ...tdStyle, color: '#64748b', fontSize: 12, whiteSpace: 'nowrap' }}>
                {format(new Date(log.timestamp), 'MMM dd, HH:mm')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const thStyle = {
  padding: '12px 16px', textAlign: 'left', fontSize: 11,
  fontWeight: 600, color: '#64748b', letterSpacing: '0.5px',
  textTransform: 'uppercase', whiteSpace: 'nowrap',
};

const tdStyle = { padding: '12px 16px' };

import { useState } from 'react';
import { format } from 'date-fns';
import { Link2, Copy, XCircle, Clock, CheckCircle, AlertCircle, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  active: { label: 'Active', badge: 'badge-green', icon: CheckCircle },
  expired: { label: 'Expired', badge: 'badge-yellow', icon: Clock },
  revoked: { label: 'Revoked', badge: 'badge-red', icon: XCircle },
};

export default function ShareTokenCard({ token, onRevoke }) {
  const [copied, setCopied] = useState(false);
  const config = STATUS_CONFIG[token.status] || STATUS_CONFIG.expired;
  const StatusIcon = config.icon;

  const shareUrl = `${window.location.origin}/shared/${token.token}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy.');
    }
  };

  return (
    <div className="glass fade-in" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Link2 size={16} color="#14b8a6" />
            <span style={{ fontSize: 15, fontWeight: 600, color: '#f1f5f9' }}>
              {token.member?.name}
            </span>
            <span className={`badge ${token.member?.relation ? 'badge-teal' : 'badge-gray'}`} style={{ fontSize: 10 }}>
              {token.member?.relation}
            </span>
          </div>
          <span className={`badge ${config.badge}`}>
            <StatusIcon size={10} /> {config.label}
          </span>
        </div>

        {token.status === 'active' && (
          <button onClick={() => onRevoke(token.id)} className="btn-danger" style={{ fontSize: 12, padding: '6px 12px' }}>
            Revoke
          </button>
        )}
      </div>

      {/* Share URL */}
      {token.status === 'active' && (
        <div style={{
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 8, padding: '8px 12px', display: 'flex',
          alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 8,
        }}>
          <span style={{
            fontSize: 12, color: '#94a3b8', overflow: 'hidden',
            textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1,
          }}>
            {shareUrl}
          </span>
          <button onClick={handleCopy} style={{
            background: copied ? 'rgba(13,148,136,0.2)' : 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6,
            padding: '4px 10px', cursor: 'pointer', color: copied ? '#14b8a6' : '#94a3b8',
            fontSize: 12, display: 'flex', alignItems: 'center', gap: 4,
            transition: 'all 0.2s', whiteSpace: 'nowrap',
          }}>
            <Copy size={12} /> {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 5 }}>
          <Eye size={12} />
          {token.accessCount} / {token.maxAccessCount} accesses
        </div>
        <div style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 5 }}>
          <Clock size={12} />
          Expires: {format(new Date(token.expiresAt), 'MMM dd, yyyy HH:mm')}
        </div>
        {token.accessedAt && (
          <div style={{ fontSize: 12, color: '#94a3b8' }}>
            Last accessed: {format(new Date(token.accessedAt), 'MMM dd, HH:mm')}
          </div>
        )}
      </div>
    </div>
  );
}

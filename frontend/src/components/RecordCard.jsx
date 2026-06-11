import { format } from 'date-fns';
import { FileText, Image, File, Tag, Building2, User, Calendar } from 'lucide-react';

const TYPE_CONFIG = {
  PRESCRIPTION: { label: 'Prescription', badge: 'badge-teal', icon: FileText },
  LAB_REPORT: { label: 'Lab Report', badge: 'badge-blue', icon: FileText },
  SCAN: { label: 'Scan', badge: 'badge-purple', icon: Image },
  VACCINATION: { label: 'Vaccination', badge: 'badge-green', icon: FileText },
  DISCHARGE_SUMMARY: { label: 'Discharge', badge: 'badge-orange', icon: FileText },
  OTHER: { label: 'Other', badge: 'badge-gray', icon: File },
};

export default function RecordCard({ record, onClick }) {
  const config = TYPE_CONFIG[record.recordType] || TYPE_CONFIG.OTHER;
  const Icon = config.icon;

  return (
    <div
      className="glass fade-in"
      onClick={onClick}
      style={{ padding: 20, cursor: 'pointer', transition: 'all 0.2s ease' }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(13,148,136,0.4)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'rgba(13,148,136,0.15)', border: '1px solid rgba(13,148,136,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={18} color="#14b8a6" />
          </div>
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}>
              {record.title}
            </h4>
            <span className={`badge ${config.badge}`}>{config.label}</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={11} />
            {record.recordDate ? format(new Date(record.recordDate), 'MMM dd, yyyy') : '—'}
          </div>
        </div>
      </div>

      {(record.doctorName || record.hospitalName) && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 10, flexWrap: 'wrap' }}>
          {record.doctorName && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#94a3b8' }}>
              <User size={12} /> {record.doctorName}
            </div>
          )}
          {record.hospitalName && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#94a3b8' }}>
              <Building2 size={12} /> {record.hospitalName}
            </div>
          )}
        </div>
      )}

      {record.tags?.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <Tag size={11} color="#94a3b8" />
          {record.tags.slice(0, 3).map((tag) => (
            <span key={tag} style={{
              fontSize: 11, color: '#94a3b8', background: 'rgba(255,255,255,0.05)',
              padding: '2px 8px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.08)',
            }}>
              {tag}
            </span>
          ))}
          {record.tags.length > 3 && (
            <span style={{ fontSize: 11, color: '#94a3b8' }}>+{record.tags.length - 3}</span>
          )}
        </div>
      )}

      {record.fileName && (
        <div style={{
          marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#94a3b8',
        }}>
          <File size={12} />
          {record.fileName}
          {record.fileSize && <span>({(record.fileSize / 1024).toFixed(0)} KB)</span>}
        </div>
      )}
    </div>
  );
}

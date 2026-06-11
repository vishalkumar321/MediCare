import { format } from 'date-fns';
import { Pill, Clock, CheckCircle } from 'lucide-react';

const FREQ_LABELS = {
  ONCE_DAILY: 'Once Daily',
  TWICE_DAILY: 'Twice Daily',
  THRICE_DAILY: 'Thrice Daily',
  AS_NEEDED: 'As Needed',
};

export default function MedicationCard({ medication, onToggleActive, onEdit }) {
  return (
    <div className="glass fade-in" style={{ padding: 20, transition: 'all 0.2s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: medication.isActive ? 'rgba(139,92,246,0.15)' : 'rgba(100,116,139,0.15)',
            border: `1px solid ${medication.isActive ? 'rgba(139,92,246,0.3)' : 'rgba(100,116,139,0.2)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Pill size={20} color={medication.isActive ? '#a78bfa' : '#64748b'} />
          </div>
          <div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>{medication.medicineName}</h4>
            {medication.dosage && (
              <span style={{ fontSize: 12, color: '#94a3b8' }}>{medication.dosage}</span>
            )}
          </div>
        </div>
        <span className={`badge ${medication.isActive ? 'badge-green' : 'badge-gray'}`}>
          {medication.isActive ? '● Active' : '○ Inactive'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
        <div style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 5 }}>
          <Clock size={12} /> {FREQ_LABELS[medication.frequency]}
        </div>
        {medication.startDate && (
          <div style={{ fontSize: 12, color: '#94a3b8' }}>
            From: {format(new Date(medication.startDate), 'MMM dd, yyyy')}
          </div>
        )}
        {medication.endDate && (
          <div style={{ fontSize: 12, color: '#94a3b8' }}>
            To: {format(new Date(medication.endDate), 'MMM dd, yyyy')}
          </div>
        )}
      </div>

      {medication.reminderEnabled && medication.reminderTimes?.length > 0 && (
        <div style={{
          background: 'rgba(13,148,136,0.08)', border: '1px solid rgba(13,148,136,0.2)',
          borderRadius: 8, padding: '8px 12px', marginBottom: 14,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <Clock size={13} color="#14b8a6" />
          <span style={{ fontSize: 12, color: '#14b8a6', fontWeight: 500 }}>Reminders: </span>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>{medication.reminderTimes.join(', ')}</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => onEdit?.(medication)} className="btn-ghost" style={{ flex: 1, fontSize: 12, padding: '7px 12px' }}>
          Edit
        </button>
        {medication.isActive && (
          <button onClick={() => onToggleActive?.(medication)} className="btn-danger" style={{ flex: 1, fontSize: 12, padding: '7px 12px' }}>
            <CheckCircle size={13} style={{ marginRight: 5 }} />
            Mark Complete
          </button>
        )}
      </div>
    </div>
  );
}

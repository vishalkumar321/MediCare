import { useNavigate } from 'react-router-dom';
import { FileText, Pill, Calendar, Droplets, ChevronRight, User } from 'lucide-react';

const RELATION_COLORS = {
  SELF: 'badge-teal',
  SPOUSE: 'badge-pink',
  PARENT: 'badge-purple',
  CHILD: 'badge-blue',
  SIBLING: 'badge-orange',
  OTHER: 'badge-gray',
};

const BLOOD_GROUP_COLORS = {
  'A+': '#ef4444', 'A-': '#f87171',
  'B+': '#3b82f6', 'B-': '#60a5fa',
  'AB+': '#8b5cf6', 'AB-': '#a78bfa',
  'O+': '#10b981', 'O-': '#34d399',
};

export default function FamilyMemberCard({ member, onEdit, onDelete }) {
  const navigate = useNavigate();
  const recordCount = member._count?.records ?? 0;
  const medCount = member._count?.medications ?? 0;

  return (
    <div className="glass fade-in" style={{
      padding: 24, cursor: 'pointer', transition: 'all 0.25s ease',
      position: 'relative', overflow: 'hidden',
    }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.3), 0 0 0 1px rgba(13,148,136,0.3)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Decorative gradient */}
      <div style={{
        position: 'absolute', top: 0, right: 0, width: 120, height: 120,
        background: 'radial-gradient(circle at top right, rgba(13,148,136,0.12), transparent)',
        pointerEvents: 'none',
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: 'linear-gradient(135deg, #0d9488, #0891b2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, fontWeight: 700, color: 'white',
            boxShadow: '0 4px 12px rgba(13,148,136,0.35)',
          }}>
            {member.name[0].toUpperCase()}
          </div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>
              {member.name}
            </h3>
            <span className={`badge ${RELATION_COLORS[member.relation] || 'badge-gray'}`}>
              <User size={9} />
              {member.relation}
            </span>
          </div>
        </div>

        {member.bloodGroup && (
          <div style={{
            background: `${BLOOD_GROUP_COLORS[member.bloodGroup] || '#94a3b8'}22`,
            border: `1px solid ${BLOOD_GROUP_COLORS[member.bloodGroup] || '#94a3b8'}44`,
            borderRadius: 8, padding: '4px 10px', textAlign: 'center',
          }}>
            <Droplets size={12} color={BLOOD_GROUP_COLORS[member.bloodGroup] || '#94a3b8'} />
            <div style={{ fontSize: 13, fontWeight: 700, color: BLOOD_GROUP_COLORS[member.bloodGroup] || '#94a3b8' }}>
              {member.bloodGroup}
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div style={{
          flex: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 10,
          padding: '10px 12px', textAlign: 'center',
        }}>
          <FileText size={16} color="#14b8a6" style={{ margin: '0 auto 4px' }} />
          <div style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9' }}>{recordCount}</div>
          <div style={{ fontSize: 11, color: '#94a3b8' }}>Records</div>
        </div>
        <div style={{
          flex: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 10,
          padding: '10px 12px', textAlign: 'center',
        }}>
          <Pill size={16} color="#a78bfa" style={{ margin: '0 auto 4px' }} />
          <div style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9' }}>{medCount}</div>
          <div style={{ fontSize: 11, color: '#94a3b8' }}>Active Meds</div>
        </div>
        {member.dateOfBirth && (
          <div style={{
            flex: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 10,
            padding: '10px 12px', textAlign: 'center',
          }}>
            <Calendar size={16} color="#fb923c" style={{ margin: '0 auto 4px' }} />
            <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9' }}>
              {new Date().getFullYear() - new Date(member.dateOfBirth).getFullYear()}y
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>Age</div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={() => navigate(`/family/${member.id}/records`)}
          className="btn-primary"
          style={{ flex: 1, fontSize: 13, padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <FileText size={14} /> Records
        </button>
        <button
          onClick={() => navigate(`/family/${member.id}/medications`)}
          className="btn-ghost"
          style={{ flex: 1, fontSize: 13, padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Pill size={14} /> Meds
        </button>
        <button onClick={() => onEdit(member)} className="btn-ghost" style={{ padding: '8px 10px', fontSize: 13 }}>✏️</button>
        {member.relation !== 'SELF' && (
          <button onClick={() => onDelete(member)} className="btn-danger" style={{ padding: '8px 10px', fontSize: 13 }}>🗑️</button>
        )}
      </div>
    </div>
  );
}

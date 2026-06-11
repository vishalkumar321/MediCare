import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import FilePreview from '../components/FilePreview';
import { Heart, Droplets, Calendar, FileText, User, Building2, Tag, Shield, XCircle, Pill, Clock } from 'lucide-react';
import { format } from 'date-fns';

const TYPE_BADGES = {
  PRESCRIPTION: 'badge-teal',
  LAB_REPORT: 'badge-blue',
  SCAN: 'badge-purple',
  VACCINATION: 'badge-green',
  DISCHARGE_SUMMARY: 'badge-orange',
  OTHER: 'badge-gray',
};

export default function SharedViewPage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    const fetchShared = async () => {
      try {
        const res = await api.get(`/share/shared/${token}`);
        setData(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid or expired link.');
      } finally { setLoading(false); }
    };
    fetchShared();
  }, [token]);

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" style={{ width: 36, height: 36 }} />
    </div>
  );

  if (error) return (
    <div style={{
      minHeight: '100vh', background: 'var(--color-bg)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 24,
      backgroundImage: 'radial-gradient(ellipse at 50% 40%, rgba(239,68,68,0.1) 0%, transparent 60%)',
    }}>
      <div className="glass" style={{ padding: 48, textAlign: 'center', maxWidth: 440 }}>
        <XCircle size={56} color="#ef4444" style={{ margin: '0 auto 20px' }} />
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#f1f5f9', marginBottom: 12 }}>Link Expired or Revoked</h2>
        <p style={{ color: '#94a3b8', fontSize: 15, lineHeight: 1.7 }}>{error}</p>
        <p style={{ color: '#64748b', fontSize: 13, marginTop: 16 }}>Please contact the person who shared this link for a new one.</p>
      </div>
    </div>
  );

  const { member, expiresAt, accessCount, maxAccessCount } = data;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', backgroundImage: 'radial-gradient(ellipse at 30% 20%, rgba(13,148,136,0.1) 0%, transparent 60%)' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '16px 24px', background: 'rgba(10,15,30,0.9)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #0d9488, #0891b2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Heart size={16} color="white" fill="white" />
            </div>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9' }}>Medi<span className="gradient-text">Track</span></span>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span className="badge badge-green"><Shield size={10} /> Read Only</span>
            <span style={{ fontSize: 12, color: '#64748b' }}>Expires {format(new Date(expiresAt), 'MMM dd, HH:mm')}</span>
            <span style={{ fontSize: 12, color: '#64748b' }}>Accesses: {accessCount}/{maxAccessCount}</span>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
        {/* Member Info */}
        <div className="glass fade-in" style={{ padding: 28, marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ width: 64, height: 64, borderRadius: 18, background: 'linear-gradient(135deg, #0d9488, #0891b2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, color: 'white' }}>
              {member.name[0].toUpperCase()}
            </div>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>{member.name}</h1>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <span className="badge badge-teal">{member.relation}</span>
                {member.bloodGroup && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#94a3b8' }}>
                    <Droplets size={13} color="#ef4444" /> {member.bloodGroup}
                  </span>
                )}
                {member.dateOfBirth && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#94a3b8' }}>
                    <Calendar size={13} /> {new Date().getFullYear() - new Date(member.dateOfBirth).getFullYear()} years old
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Medications Section */}
        {member.medications?.length > 0 && (
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16 }}>
              Current Medications
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
              {member.medications.map(med => (
                <div key={med.id} className="glass" style={{ padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Pill size={18} color="#a78bfa" />
                    </div>
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', margin: 0 }}>{med.medicineName}</h4>
                      {med.dosage && <span style={{ fontSize: 12, color: '#94a3b8' }}>{med.dosage}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 12, color: '#64748b' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={11} /> {med.frequency?.replace(/_/g, ' ')}</span>
                    <span>From: {med.startDate ? format(new Date(med.startDate), 'MMM dd, yyyy') : '—'}</span>
                    {med.endDate && <span>To: {format(new Date(med.endDate), 'MMM dd, yyyy')}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: selectedRecord ? '1fr 1fr' : '1fr', gap: 20 }}>
          {/* Records List */}
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16 }}>
              Health Records ({member.records?.length || 0})
            </h2>
            {member.records?.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>No records shared.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {member.records.map(r => (
                  <div key={r.id}
                    onClick={() => setSelectedRecord(selectedRecord?.id === r.id ? null : r)}
                    className="glass"
                    style={{ padding: 16, cursor: 'pointer', transition: 'all 0.2s', borderColor: selectedRecord?.id === r.id ? 'rgba(13,148,136,0.5)' : 'rgba(255,255,255,0.08)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', marginBottom: 5 }}>{r.title}</h4>
                        <span className={`badge ${TYPE_BADGES[r.recordType] || 'badge-gray'}`}>{r.recordType?.replace(/_/g, ' ')}</span>
                      </div>
                      <span style={{ fontSize: 12, color: '#64748b' }}>{r.recordDate ? format(new Date(r.recordDate), 'MMM dd, yyyy') : ''}</span>
                    </div>
                    {(r.doctorName || r.hospitalName) && (
                      <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
                        {r.doctorName && <span style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}><User size={11} />{r.doctorName}</span>}
                        {r.hospitalName && <span style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}><Building2 size={11} />{r.hospitalName}</span>}
                      </div>
                    )}
                    {r.fileData && <span style={{ fontSize: 11, color: '#14b8a6', marginTop: 8, display: 'block' }}>📎 Click to preview</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Preview Panel */}
          {selectedRecord && (
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16 }}>
                Preview: {selectedRecord.title}
              </h2>
              <FilePreview fileData={selectedRecord.fileData} fileType={selectedRecord.fileType} fileName={selectedRecord.fileName} />
              {selectedRecord.notes && (
                <div className="glass" style={{ padding: 16, marginTop: 14 }}>
                  <h4 style={{ fontSize: 12, color: '#64748b', marginBottom: 8, textTransform: 'uppercase' }}>Notes</h4>
                  <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.7 }}>{selectedRecord.notes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

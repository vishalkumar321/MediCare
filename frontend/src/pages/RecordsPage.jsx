import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import RecordCard from '../components/RecordCard';
import { Plus, Search, Filter, ArrowLeft, X, ChevronDown } from 'lucide-react';

const RECORD_TYPES = ['PRESCRIPTION', 'LAB_REPORT', 'SCAN', 'VACCINATION', 'DISCHARGE_SUMMARY', 'OTHER'];

export default function RecordsPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [recordType, setRecordType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('recordDate');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchMember();
    fetchRecords();
  }, [memberId]);

  const fetchMember = async () => {
    try {
      const { data } = await api.get('/family');
      const m = data.data.members.find(m => m.id === memberId);
      setMember(m);
    } catch {}
  };

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (recordType) params.set('recordType', recordType);
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      if (sortBy) params.set('sortBy', sortBy);
      const { data } = await api.get(`/family/${memberId}/records?${params}`);
      setRecords(data.data.records);
    } catch { toast.error('Failed to load records.'); }
    finally { setLoading(false); }
  };

  const handleSearch = (e) => { e.preventDefault(); fetchRecords(); };

  const clearFilters = () => {
    setRecordType(''); setStartDate(''); setEndDate(''); setSortBy('recordDate');
    setTimeout(fetchRecords, 100);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <div className="page-container">
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 16 }}>
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9' }}>
                {member?.name}'s <span className="gradient-text">Health Records</span>
              </h1>
              <p style={{ color: '#94a3b8', fontSize: 14, marginTop: 4 }}>{records.length} record{records.length !== 1 ? 's' : ''} found</p>
            </div>
            <Link to={`/family/${memberId}/records/upload`} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', padding: '10px 18px' }}>
              <Plus size={16} /> Upload Record
            </Link>
          </div>
        </div>

        {/* Search & Filters */}
        <div style={{ marginBottom: 24 }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input className="input" style={{ paddingLeft: 38 }} placeholder="Search by title, doctor, hospital, or tag…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary" style={{ padding: '10px 20px' }}>Search</button>
            <button type="button" className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              onClick={() => setShowFilters(!showFilters)}>
              <Filter size={15} /> Filters {(recordType || startDate || endDate) && <span className="badge badge-teal" style={{ padding: '1px 6px' }}>!</span>}
            </button>
          </form>

          {showFilters && (
            <div className="glass" style={{ padding: 20, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: 1, minWidth: 160 }}>
                <label>Record Type</label>
                <select className="input" value={recordType} onChange={e => setRecordType(e.target.value)}>
                  <option value="">All Types</option>
                  {RECORD_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <label>From Date</label>
                <input type="date" className="input" value={startDate} onChange={e => setStartDate(e.target.value)} />
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <label>To Date</label>
                <input type="date" className="input" value={endDate} onChange={e => setEndDate(e.target.value)} />
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <label>Sort By</label>
                <select className="input" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="recordDate">Record Date</option>
                  <option value="createdAt">Recently Added</option>
                  <option value="recordType">Record Type</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-primary" style={{ padding: '10px 16px' }} onClick={fetchRecords}>Apply</button>
                <button className="btn-ghost" style={{ padding: '10px 12px' }} onClick={clearFilters}><X size={15} /></button>
              </div>
            </div>
          )}
        </div>

        {/* Records Grid */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : records.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 80 }}>
            <p style={{ color: '#94a3b8', fontSize: 16, marginBottom: 20 }}>No records found.</p>
            <Link to={`/family/${memberId}/records/upload`} className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Plus size={16} /> Upload First Record
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {records.map(r => (
              <RecordCard key={r.id} record={r} onClick={() => navigate(`/family/${memberId}/records/${r.id}`)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

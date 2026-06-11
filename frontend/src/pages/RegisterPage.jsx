import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Heart, User, Mail, Lock, Phone, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [touched, setTouched] = useState({ name: false, email: false, phone: false, password: false, confirmPassword: false });
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => !phone || /^[0-9]{10}$/.test(phone);
  const validateName = (name) => /^[A-Za-z\s]{2,50}$/.test(name);

  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: '', color: 'transparent' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[@$!%*?&]/.test(pass)) score++;
    
    if (score < 2) return { score, label: 'WEAK', color: '#ef4444' };
    if (score === 2 || score === 3) return { score, label: 'MEDIUM', color: '#eab308' };
    return { score, label: 'STRONG', color: '#10b981' };
  };

  const strength = getPasswordStrength(form.password);

  const errors = useMemo(() => {
    return {
      name: !form.name ? 'Name is required' : !validateName(form.name) ? 'Name must be 2-50 chars (letters/spaces only)' : '',
      email: !form.email ? 'Email is required' : !validateEmail(form.email) ? 'Invalid email format' : '',
      phone: !validatePhone(form.phone) ? 'Must be exactly 10 digits' : '',
      password: !form.password ? 'Password is required' : strength.score < 4 ? 'Must have 8+ chars, upper, lower, number, special char' : '',
      confirmPassword: !form.confirmPassword ? 'Confirm your password' : form.password !== form.confirmPassword ? 'Passwords do not match' : '',
    };
  }, [form, strength.score]);

  const isValid = !errors.name && !errors.email && !errors.phone && !errors.password && !errors.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) {
      setTouched({ name: true, email: true, phone: true, password: true, confirmPassword: true });
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name, email: form.email, phone: form.phone, password: form.password
      });
      login(data.data.user, data.data.accessToken);
      toast.success('Account created! Welcome to MediTrack.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const getInputStyle = (field) => {
    if (!touched[field]) return {};
    return {
      borderColor: errors[field] ? '#ef4444' : '#10b981',
      boxShadow: errors[field] ? '0 0 0 1px #ef4444' : '0 0 0 1px #10b981'
    };
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--color-bg)', padding: '40px 24px',
      backgroundImage: 'radial-gradient(ellipse at 70% 20%, rgba(13,148,136,0.12) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(8,145,178,0.08) 0%, transparent 50%)',
    }}>
      <div className="glass fade-in" style={{ width: '100%', maxWidth: 460, padding: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #0d9488, #0891b2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(13,148,136,0.4)',
          }}>
            <Heart size={26} color="white" fill="white" />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>
            Create Account
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>Start managing your family's health records</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label>Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input type="text" className="input" style={{ paddingLeft: 38, ...getInputStyle('name') }}
                placeholder="John Doe" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                onBlur={() => setTouched({ ...touched, name: true })} />
            </div>
            {touched.name && errors.name && <span style={{ color: '#ef4444', fontSize: 12, marginTop: 4, display: 'block' }}>{errors.name}</span>}
          </div>

          <div>
            <label>Email address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input type="email" className="input" style={{ paddingLeft: 38, ...getInputStyle('email') }}
                placeholder="you@example.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                onBlur={() => setTouched({ ...touched, email: true })} />
            </div>
            {touched.email && errors.email && <span style={{ color: '#ef4444', fontSize: 12, marginTop: 4, display: 'block' }}>{errors.email}</span>}
          </div>

          <div>
            <label>Phone (optional)</label>
            <div style={{ position: 'relative' }}>
              <Phone size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input type="tel" className="input" style={{ paddingLeft: 38, ...getInputStyle('phone') }}
                placeholder="9876543210" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                onBlur={() => setTouched({ ...touched, phone: true })} />
            </div>
            {touched.phone && errors.phone && <span style={{ color: '#ef4444', fontSize: 12, marginTop: 4, display: 'block' }}>{errors.phone}</span>}
          </div>

          <div>
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input type={showPass ? 'text' : 'password'} className="input"
                style={{ paddingLeft: 38, paddingRight: 40, ...getInputStyle('password') }}
                placeholder="••••••••" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                onBlur={() => setTouched({ ...touched, password: true })} />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: '#64748b',
              }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {form.password && (
              <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 4, flex: 1, marginRight: 12 }}>
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} style={{
                      height: 4, flex: 1, borderRadius: 2,
                      background: strength.score >= i ? strength.color : 'rgba(255,255,255,0.1)'
                    }} />
                  ))}
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: strength.color }}>{strength.label}</span>
              </div>
            )}
            {touched.password && errors.password && <span style={{ color: '#ef4444', fontSize: 12, marginTop: 4, display: 'block' }}>{errors.password}</span>}
          </div>

          <div>
            <label>Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input type={showConfirmPass ? 'text' : 'password'} className="input"
                style={{ paddingLeft: 38, paddingRight: 40, ...getInputStyle('confirmPassword') }}
                placeholder="••••••••" value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                onBlur={() => setTouched({ ...touched, confirmPassword: true })} />
              <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: '#64748b',
              }}>
                {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {touched.confirmPassword && errors.confirmPassword && <span style={{ color: '#ef4444', fontSize: 12, marginTop: 4, display: 'block' }}>{errors.confirmPassword}</span>}
          </div>

          <button type="submit" disabled={loading || !isValid} className="btn-primary"
            style={{ marginTop: 12, height: 46, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {loading ? <div className="spinner" style={{ width: 18, height: 18 }} /> : (
              <><span>Create Account</span><ArrowRight size={16} /></>
            )}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: '#94a3b8', fontSize: 14 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#14b8a6', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

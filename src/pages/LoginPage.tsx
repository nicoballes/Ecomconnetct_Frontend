import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@ecomconnect.demo');
  const [password, setPassword] = useState('Demo1234!');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try { await login(email, password); navigate('/'); }
    catch (err) { setError(getErrorMessage(err, 'No fue posible iniciar sesión.')); }
    finally { setBusy(false); }
  };

  return <div className="login-screen">
    <section className="login-brand-panel"><div className="brand login-brand"><span className="brand-mark">e</span><span>EcomConnect</span></div><div className="login-brand-copy"><span className="eyebrow">GESTIÓN INTELIGENTE</span><h1>Tu equipo.<br />Tus clientes.<br /><span>Todo conectado.</span></h1><p>Un espacio de trabajo para gestionar relaciones, resolver solicitudes y crecer con confianza.</p></div><div className="login-highlight"><div className="highlight-icon"><ShieldCheck size={19} /></div><div><span>ESPACIO CONFIABLE</span><strong>Relaciones que avanzan</strong><small>Gestión segura · Información centralizada</small></div></div><div className="login-copy">© 2026 EcomConnect · Conexión segura</div></section>
    <section className="login-form-panel"><form className="login-form" onSubmit={submit}><div className="welcome-mark"><span className="brand-mark">e</span></div><h2>Bienvenido de nuevo</h2><p className="muted">Accede al espacio de trabajo de tu equipo.</p>
      <label className="field-label">Correo electrónico</label><div className="input-with-icon"><Mail size={17} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></div>
      <label className="field-label">Contraseña</label><div className="input-with-icon"><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /><button type="button" className="password-toggle" onClick={() => setShowPassword((v) => !v)} aria-label="Mostrar contraseña">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
      <button type="button" className="text-link login-forgot" onClick={() => setError('Solicita al administrador el restablecimiento de tu contraseña.')}>¿Olvidaste tu contraseña?</button>
      {error && <div className="alert alert-error">{error}</div>}
      <button className="button button-primary button-full login-submit" disabled={busy}>{busy ? 'Ingresando...' : <>Iniciar sesión <ArrowRight size={17} /></>}</button>
      <div className="login-secure"><ShieldCheck size={15} /> Sesión protegida y autenticada</div>
      <div className="demo-credentials"><strong>Acceso de demostración</strong><span>admin@ecomconnect.demo · Demo1234!</span><small>También disponibles: agente@ecomconnect.demo y viewer@ecomconnect.demo</small></div>
    </form><div className="login-footer">Ayuda <span>·</span> Privacidad <span>·</span> Términos de uso</div></section>
  </div>;
}

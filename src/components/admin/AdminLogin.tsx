'use client';

import { useState } from 'react';
import { ArrowRight, LoaderCircle, ShieldCheck } from 'lucide-react';
import { SALON_NAME } from '@/lib/config';
import { useAdmin } from './AdminDataProvider';

export function AdminLogin() {
  const { busy, error, login } = useAdmin();
  const [password, setPassword] = useState('');

  return <div className="admin-login-wrap">
    <form
      className="panel auth-panel login-form"
      onSubmit={async e => {
        e.preventDefault();
        const ok = await login(password);
        if (ok) setPassword('');
      }}
    >
      <span className="login-icon">
        <ShieldCheck size={26} />
      </span>
      <div className="eyebrow">{SALON_NAME} · SALON MANAGEMENT</div>
      <h1>Your salon.<br /><em>In good hands.</em></h1>
      <label>Admin password<input
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={e => setPassword(e.target.value)}
      /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button full" disabled={busy}>
        {busy ? <LoaderCircle size={18} className="spin" /> : <>Open dashboard <ArrowRight size={17} /></>}
      </button>
    </form>
  </div>;
}

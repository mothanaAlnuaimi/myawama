import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { authAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Brand } from '../../components/marketplace/MarketplaceLayout';
import { Alert, Button, Input } from '../../components/ui';

export default function LoginPage() {
  const nav = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const r = await authAPI.login(form);
      login(r.data.token, r.data.user);
      const role = r.data.user.role;
      if (role === 'ADMIN') nav('/admin');
      else if (role === 'EMPLOYER') nav('/employer');
      else nav('/');
    } catch (e) {
      setErr(e.response?.data?.error || 'تعذر تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSuccess(credentialResponse) {
    setErr('');
    setLoading(true);
    try {
      const r = await authAPI.googleAuth({ credential: credentialResponse.credential });
      login(r.data.token, r.data.user);
      const role = r.data.user.role;
      if (role === 'ADMIN') nav('/admin');
      else if (role === 'EMPLOYER') nav('/employer');
      else nav('/');
    } catch (e) {
      setErr(e.response?.data?.error || 'تعذر تسجيل الدخول بـ Google');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="أهلاً بعودتك"
      subtitle="ادخل إلى سوق مياومه وتابع فرصك اليومية"
    >
      <form onSubmit={submit} className="space-y-4">

        <Input
          icon={Mail}
          type="email"
          label="البريد"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          required
        />

        <div className="relative">
          <Input
            icon={Lock}
            type={show ? 'text' : 'password'}
            label="كلمة المرور"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute left-3 top-10 text-slate-400"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {err && <Alert type="danger">{err}</Alert>}

        <Button loading={loading} className="w-full" size="lg">
          تسجيل الدخول
        </Button>

        <div className="flex justify-between text-sm font-bold">
          <Link to="/forgot-password" className="text-slate-500">
            نسيت كلمة المرور؟
          </Link>
          <Link to="/register" className="text-amber-600">
            إنشاء حساب
          </Link>
        </div>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-3 text-slate-400">أو</span>
          </div>
        </div>

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setErr('فشل تسجيل الدخول بـ Google')}
            text="signin_with"
            shape="rectangular"
            locale="ar"
            width="100%"
          />
        </div>

      </form>
    </AuthLayout>
  );
}

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="min-h-screen bg-[#F5F7FA] p-4">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-xl lg:grid-cols-2">

        <section className="flex flex-col justify-center p-6 sm:p-10">
          <Brand />
          <div className="mt-10 max-w-md">
            <h1 className="text-4xl font-black text-[#0B1F33]">{title}</h1>
            <p className="mt-3 text-slate-500">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </section>

        <section className="hero-grid relative hidden p-10 text-white lg:block">
          <div className="absolute inset-0 opacity-30">
            <img
              src="https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=75"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="relative flex h-full flex-col justify-end">
            <p className="text-lg font-bold text-amber-200">
              Marketplace for Daily Jobs
            </p>
            <h2 className="mt-2 text-5xl font-black leading-tight">
              فرص يومية واضحة، سريعة، وموثوقة.
            </h2>
            <div className="mt-8 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/10 p-4">
                <b>+50K</b>
                <p className="text-sm text-white/70">فرصة</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <b>98%</b>
                <p className="text-sm text-white/70">ثقة</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <b>25 JOD</b>
                <p className="text-sm text-white/70">أجر متوسط</p>
              </div>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
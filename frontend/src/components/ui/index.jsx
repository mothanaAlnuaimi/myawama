import { Loader2, ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  ...props
}) {
  const variants = {
    primary: 'yellow-btn',
    secondary: 'bg-white hover:bg-slate-50 text-[#0B1F33] border border-slate-200 font-bold rounded-xl',
    navy: 'navy-btn',
    success: 'bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold rounded-xl',
    danger: 'bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl',
    outline: 'border border-[#F4B400] text-[#0B1F33] bg-amber-50 hover:bg-amber-100 font-bold rounded-xl',
    ghost: 'text-slate-600 hover:bg-slate-100 font-bold rounded-xl',
  };

  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-6 py-4 text-base',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 ${variants[variant] || variants.primary} ${sizes[size]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="animate-spin" size={16} />}
      {children}
    </button>
  );
}

export function Input({ label, error, icon: Icon, className = '', ...props }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-sm font-bold text-slate-700">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
        )}
        <input
          dir="rtl"
          className={`soft-input ${Icon ? 'pr-10' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}

export function Select({ label, error, options = [], className = '', ...props }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-sm font-bold text-slate-700">
          {label}
        </label>
      )}
      <select className={`soft-input ${className}`} {...props}>
        {options.map(o => (
          <option key={o.value || o} value={o.value || o}>
            {o.label || o}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, className = '', ...props }) {
  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-sm font-bold text-slate-700">
          {label}
        </label>
      )}
      <textarea
        className={`soft-input min-h-[120px] resize-y ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}

export function LoadingSpinner({ size = 'md', className = '' }) {
  const s = size === 'lg' ? 32 : 22;
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Loader2 size={s} className="animate-spin text-[#F4B400]" />
    </div>
  );
}

export function Badge({ children, variant = 'default', className = '' }) {
  const v = {
    default: 'bg-slate-100 text-slate-700',
    primary: 'bg-amber-100 text-amber-800',
    verified: 'bg-green-50 text-green-700 border border-green-100',
    danger: 'bg-red-50 text-red-600',
    success: 'bg-green-50 text-green-700',
    navy: 'bg-[#0B1F33] text-white',
    muted: 'bg-slate-50 text-slate-500 border border-slate-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${v[variant] || v.default} ${className}`}>
      {children}
    </span>
  );
}

export function Alert({ type = 'info', children, className = '' }) {
  const v = {
    info: 'bg-blue-50 border-blue-100 text-blue-800',
    success: 'bg-green-50 border-green-100 text-green-800',
    warning: 'bg-amber-50 border-amber-100 text-amber-800',
    danger: 'bg-red-50 border-red-100 text-red-700',
  };
  return (
    <div className={`rounded-2xl border p-4 text-sm ${v[type]} ${className}`}>
      {children}
    </div>
  );
}

export function EmptyState({
  title = 'لا توجد بيانات',
  description = 'لا يوجد محتوى لعرضه الآن',
  action,
}) {
  return (
    <div className="market-card p-10 text-center">
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
        🧺
      </div>
      <h3 className="text-lg font-black text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ children, isOpen, onClose }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
      <div className="market-card w-full max-w-lg p-5">
        {children}
        <Button variant="secondary" className="mt-4 w-full" onClick={onClose}>
          إغلاق
        </Button>
      </div>
    </div>
  );
}

export function TrustScoreBadge({ score = 50 }) {
  const ok = Number(score) >= 70;
  return (
    <Badge variant={ok ? 'verified' : 'primary'}>
      <ShieldCheck size={12} /> ثقة {score}
    </Badge>
  );
}

export function RiskBadge({ score = 0 }) {
  const high = Number(score) > 60;
  return (
    <Badge variant={high ? 'danger' : 'success'}>
      {high ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
      مخاطرة {score}%
    </Badge>
  );
}

export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-xl font-black text-[#0B1F33]">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatsCard({ label, value, icon: Icon, tone = 'amber' }) {
  const colors = {
    amber: 'bg-amber-50 text-amber-700',
    green: 'bg-green-50 text-green-700',
    blue: 'bg-blue-50 text-blue-700',
    navy: 'bg-slate-100 text-[#0B1F33]',
  };
  return (
    <div className="market-card p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-black text-[#0B1F33]">{value}</p>
        </div>
        {Icon && (
          <div className={`grid h-11 w-11 place-items-center rounded-xl ${colors[tone]}`}>
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  );
}
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Camera,
  Check,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';

import { authAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Alert, Button, Input, Select } from '../../components/ui';

const cities = [
  { value: '', label: 'اختر مدينة' },
  { value: 'عمان', label: 'عمان' },
  { value: 'إربد', label: 'إربد' },
  { value: 'الزرقاء', label: 'الزرقاء' },
  { value: 'السلط', label: 'السلط' },
  { value: 'العقبة', label: 'العقبة' },
  { value: 'مادبا', label: 'مادبا' },
  { value: 'الكرك', label: 'الكرك' },
];

const skillOptions = [
  'تصميم جرافيك',
  'برمجة',
  'خدمة عملاء',
  'مبيعات',
  'توصيل',
  'تصوير',
  'إدخال بيانات',
  'ترجمة',
  'تدريس',
  'محاسبة',
];

const availabilityOptions = [
  'صباح',
  'ظهر',
  'مساء',
  'ليل',
  'عطل نهاية الأسبوع',
  'متاح دائماً',
];

const jobTypeOptions = [
  'توصيل',
  'فعاليات',
  'إدخال بيانات',
  'تصميم',
  'خدمة عملاء',
  'تصوير',
  'مبيعات',
  'مساعدة في متجر',
];

const avatarImages = [
  '/job-images/img1.png',
  '/job-images/img2.png',
  '/job-images/img3.png',
  '/job-images/img4.png',
  '/job-images/img5.png',
  '/job-images/img6.png',
  '/job-images/img7.png',
  '/job-images/img8.png',
];

const avatarEmojis = ['👷', '🚚', '🍽️', '🧹', '📦', '🧑‍💻', '🛒', '⭐'];

function checkPasswordStrength(password) {
  const checks = {
    length: password.length >= 8,
    hasNumber: /\d/.test(password),
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
  };

  const strength = Object.values(checks).filter(Boolean).length;

  if (strength <= 2) {
    return { checks, strength, strengthText: 'ضعيفة', strengthClass: 'bg-red-500', textClass: 'text-red-500' };
  }

  if (strength === 3) {
    return { checks, strength, strengthText: 'متوسطة', strengthClass: 'bg-amber-500', textClass: 'text-amber-600' };
  }

  return { checks, strength, strengthText: 'قوية', strengthClass: 'bg-green-500', textClass: 'text-green-600' };
}

function isSequential(password) {
  if (password.length < 3) return false;

  const onlyDigits = /^\d+$/.test(password);

  let isSequentialUp = onlyDigits;
  for (let i = 0; i < password.length - 1; i += 1) {
    if (Number(password[i + 1]) !== Number(password[i]) + 1) {
      isSequentialUp = false;
      break;
    }
  }

  let isSequentialDown = onlyDigits;
  for (let i = 0; i < password.length - 1; i += 1) {
    if (Number(password[i + 1]) !== Number(password[i]) - 1) {
      isSequentialDown = false;
      break;
    }
  }

  const isAllSame = password.length > 2 && password.split('').every((char) => char === password[0]);
  const forbiddenPatterns = ['123456', '12345678', '123456789', '012345', '111111', '222222', '333333', '444444', '555555', '654321', '987654'];
  const containsForbidden = forbiddenPatterns.some((pattern) => password.includes(pattern));

  return isSequentialUp || isSequentialDown || isAllSame || containsForbidden;
}

function normalizeJordanPhone(value) {
  let digits = String(value || '').replace(/\D/g, '');

  if (!digits.startsWith('07')) {
    if (digits.startsWith('7')) digits = `0${digits}`;
    else if (digits.startsWith('0')) digits = `07${digits.slice(1)}`;
    else digits = `07${digits}`;
  }

  return digits.slice(0, 10);
}

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        const max = 512;
        const scale = Math.min(max / img.width, max / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };

      img.onerror = reject;
      img.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '07',
    password: '',
    confirmPassword: '',
    city: '',
    role: 'JOB_SEEKER',
    skills: [],
    availability: [],
    preferredJobTypes: [],
    avatar: '👷',
    avatarType: 'emoji',
    avatarImage: null,
    businessName: '',
    businessType: '',
    customBusinessType: '',
    location: '',
  });

  const passwordStrength = useMemo(() => checkPasswordStrength(form.password), [form.password]);
  const passwordsMatch = !form.confirmPassword || form.password === form.confirmPassword;

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handlePhoneChange(e) {
    update('phone', normalizeJordanPhone(e.target.value));
  }

  function toggleArray(field, value, maxCount, errorMessage) {
    setError('');

    setForm((prev) => {
      const current = prev[field];

      if (current.includes(value)) {
        return { ...prev, [field]: current.filter((item) => item !== value) };
      }

      if (current.length >= maxCount) {
        setError(errorMessage);
        return prev;
      }

      return { ...prev, [field]: [...current, value] };
    });
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('الملف المختار يجب أن يكون صورة');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const imageData = await resizeImageFile(file);
      setForm((prev) => ({
        ...prev,
        avatar: imageData,
        avatarImage: imageData,
        avatarType: 'image',
      }));
      setInfo('تم رفع الصورة بنجاح');
    } catch {
      setError('تعذر رفع الصورة. جرب صورة أخرى بصيغة jpg أو png');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  }

  function selectImage(src) {
    setForm((prev) => ({
      ...prev,
      avatar: src,
      avatarImage: null,
      avatarType: 'image',
    }));
    setShowImagePicker(false);
    setShowEmojiPicker(false);
  }

  function selectEmoji(emoji) {
    setForm((prev) => ({
      ...prev,
      avatar: emoji,
      avatarImage: null,
      avatarType: 'emoji',
    }));
    setShowEmojiPicker(false);
    setShowImagePicker(false);
  }

  async function handleNextStep() {
    setError('');
    setInfo('');

    const missing = [];
    if (!form.fullName.trim()) missing.push('الاسم الكامل');
    if (!form.email.trim()) missing.push('البريد الإلكتروني');
    if (!form.phone.trim() || form.phone === '07') missing.push('رقم الهاتف');
    if (!form.city) missing.push('المدينة');
    if (!form.password) missing.push('كلمة المرور');
    if (!form.confirmPassword) missing.push('تأكيد كلمة المرور');

    if (missing.length) {
      setError(`يرجى تعبئة الحقول التالية: ${missing.join('، ')}`);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setError('البريد الإلكتروني غير صالح');
      return;
    }

    if (form.phone.length !== 10 || !form.phone.startsWith('07')) {
      setError('رقم الهاتف يجب أن يبدأ بـ 07 ويتكون من 10 أرقام');
      return;
    }

    if (!passwordStrength.checks.length || !passwordStrength.checks.hasNumber || !passwordStrength.checks.hasUpperCase || !passwordStrength.checks.hasLowerCase) {
      setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على رقم وحرف كبير وحرف صغير');
      return;
    }

    if (isSequential(form.password)) {
      setError('كلمة المرور غير مقبولة. لا تستخدم أرقامًا متتابعة أو مكررة مثل 12345678 أو 11111111');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('كلمتا المرور غير متطابقتان');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.checkEmail(form.email.trim());

      if (response.data.exists) {
        setError('البريد الإلكتروني مستخدم بالفعل. استخدم بريدًا آخر أو سجل الدخول');
        return;
      }

      setInfo('البريد متاح، أكمل البيانات التالية');
      setStep(2);
    } catch {
      setError('حدث خطأ في التحقق من البريد الإلكتروني. تأكد من تشغيل الباك إند');
    } finally {
      setLoading(false);
    }
  }

  function handleNextStep2() {
    setError('');

    if (form.role === 'JOB_SEEKER') {
      if (form.skills.length < 1) {
        setError('يجب اختيار مهارة واحدة على الأقل');
        return;
      }

      if (form.availability.length < 1) {
        setError('يجب اختيار وقت تفرغ واحد على الأقل');
        return;
      }

      if (form.preferredJobTypes.length < 1) {
        setError('يجب اختيار نوع عمل مفضل واحد على الأقل');
        return;
      }
    } else {
      if (!form.businessName.trim()) {
        setError('يرجى إدخال اسم الشركة / النشاط التجاري');
        return;
      }

      if (!form.businessType) {
        setError('يرجى اختيار نوع النشاط');
        return;
      }

      if (form.businessType === 'أخرى' && !form.customBusinessType.trim()) {
        setError('يرجى كتابة نوع النشاط');
        return;
      }

      if (!form.location.trim()) {
        setError('يرجى إدخال الموقع / العنوان');
        return;
      }
    }

    setStep(3);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const submitData = {
        ...form,
        email: form.email.trim(),
        fullName: form.fullName.trim(),
        businessType: form.businessType === 'أخرى' ? form.customBusinessType : form.businessType,
        avatar: form.avatarImage || form.avatar,
        avatarImage: form.avatarImage,
      };

      const res = await authAPI.register(submitData);
      login(res.data.token, res.data.user);
      navigate(form.role === 'EMPLOYER' ? '/employer' : '/');
    } catch (err) {
      setError(err.response?.data?.error || 'حدث خطأ في إنشاء الحساب');
    } finally {
      setLoading(false);
    }
  }

  const currentAvatar = form.avatarImage || form.avatar;
  const isImageAvatar = currentAvatar && (currentAvatar.startsWith('data:image') || currentAvatar.startsWith('/') || currentAvatar.startsWith('http'));

  return (
    <main className="min-h-screen bg-[#F5F7FA] px-4 py-6" dir="rtl">
      <section className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-2xl lg:grid-cols-[1fr_1.15fr]">
        <aside className="relative hidden bg-[#0B1F33] p-10 text-white lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(244,180,0,0.28),transparent_35%),linear-gradient(135deg,rgba(244,180,0,0.12),transparent)]" />

          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 font-black backdrop-blur">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F4B400] text-[#0B1F33]">م</span>
                مياومه
              </div>

              <h1 className="mt-12 text-5xl font-black leading-[1.25]">
                أنشئ حسابك وابدأ فرص العمل اليومية بثقة
              </h1>

              <p className="mt-5 max-w-md text-lg leading-8 text-slate-200">
                سوق يومي عربي للفرص السريعة: تصفح، قدم، وابنِ سمعتك المهنية من ملف واحد واضح.
              </p>
            </div>

            <div className="grid gap-3">
              <Feature icon={ShieldCheck} title="تحقق قبل الانتقال" text="نفحص البريد ورقم الهاتف قبل إكمال التسجيل." />
              <Feature icon={Sparkles} title="ملف شخصي قوي" text="صورة أو إيموجي، مهارات، أوقات تفرغ، وأنواع عمل مفضلة." />
              <Feature icon={Briefcase} title="مناسب للباحث وصاحب العمل" text="نفس التجربة بتصميم Marketplace واضح وسريع." />
            </div>
          </div>
        </aside>

        <section className="p-5 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-xl">
            <div className="mb-7 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black text-[#F4B400]">إنشاء حساب جديد</p>
                <h2 className="mt-1 text-3xl font-black text-[#0B1F33]">انضم إلى مياومه</h2>
              </div>

              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#F4B400] text-2xl font-black text-[#0B1F33] shadow-lg shadow-amber-200">
                م
              </div>
            </div>

            <div className="mb-6 grid grid-cols-3 gap-2">
              {[1, 2, 3].map((item) => (
                <div key={item} className={`h-2 rounded-full ${item <= step ? 'bg-[#F4B400]' : 'bg-slate-200'}`} />
              ))}
            </div>

            {error && <Alert type="danger" className="mb-4">{error}</Alert>}
            {info && <Alert type="success" className="mb-4">{info}</Alert>}

            <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
              {step === 1 && (
                <div className="space-y-5">
                  <SectionTitle title="المعلومات الأساسية" subtitle="رقم الهاتف يبدأ بـ 07 والبريد يتم فحصه قبل المرحلة التالية" />

                  <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
                    <RoleButton
                      active={form.role === 'JOB_SEEKER'}
                      icon={Users}
                      label="باحث عن عمل"
                      onClick={() => update('role', 'JOB_SEEKER')}
                    />
                    <RoleButton
                      active={form.role === 'EMPLOYER'}
                      icon={Briefcase}
                      label="صاحب عمل"
                      onClick={() => update('role', 'EMPLOYER')}
                    />
                  </div>

                  <Input icon={User} label="الاسم الكامل" placeholder="مثال: محمد أحمد" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} required />
                  <Input icon={Mail} label="البريد الإلكتروني" type="email" placeholder="example@email.com" value={form.email} onChange={(e) => update('email', e.target.value)} required />

                  <div>
                    <Input icon={Phone} label="رقم الهاتف" type="tel" inputMode="numeric" dir="ltr" value={form.phone} onChange={handlePhoneChange} placeholder="07XXXXXXXX" required />
                    <p className={`mt-1 text-xs font-bold ${form.phone.length === 10 && form.phone.startsWith('07') ? 'text-green-600' : 'text-amber-600'}`}>
                      {form.phone.length === 10 && form.phone.startsWith('07') ? '✓ رقم هاتف صحيح' : 'يجب أن يبدأ الرقم بـ 07 ويتكون من 10 أرقام'}
                    </p>
                  </div>

                  <Select label="المدينة" options={cities} value={form.city} onChange={(e) => update('city', e.target.value)} />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Input label="كلمة المرور" type="password" placeholder="••••••••" value={form.password} onChange={(e) => update('password', e.target.value)} required />
                      {form.password && (
                        <div className="mt-3 rounded-2xl bg-slate-50 p-3">
                          <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-200">
                            <div className={`h-full ${passwordStrength.strengthClass}`} style={{ width: `${(passwordStrength.strength / 4) * 100}%` }} />
                          </div>
                          <p className={`mb-2 text-center text-xs font-black ${passwordStrength.textClass}`}>
                            قوة كلمة المرور: {passwordStrength.strengthText}
                          </p>
                          <PasswordCheck ok={passwordStrength.checks.length} text="8 أحرف على الأقل" />
                          <PasswordCheck ok={passwordStrength.checks.hasNumber} text="تحتوي على رقم" />
                          <PasswordCheck ok={passwordStrength.checks.hasUpperCase} text="تحتوي على حرف كبير A-Z" />
                          <PasswordCheck ok={passwordStrength.checks.hasLowerCase} text="تحتوي على حرف صغير a-z" />
                        </div>
                      )}
                    </div>

                    <div>
                      <Input label="تأكيد كلمة المرور" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} required />
                      {form.confirmPassword && (
                        <p className={`mt-2 flex items-center gap-1 text-xs font-bold ${passwordsMatch ? 'text-green-600' : 'text-red-500'}`}>
                          {passwordsMatch ? <Check size={14} /> : <X size={14} />}
                          {passwordsMatch ? 'كلمتا المرور متطابقتان' : 'كلمتا المرور غير متطابقتان'}
                        </p>
                      )}
                    </div>
                  </div>

                  <Button className="w-full" size="lg" loading={loading} onClick={handleNextStep}>
                    التحقق والمتابعة
                  </Button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <StepHeader title={form.role === 'JOB_SEEKER' ? 'المهارات والتفضيلات' : 'معلومات النشاط التجاري'} onBack={() => setStep(1)} />

                  {form.role === 'JOB_SEEKER' ? (
                    <>
                      <ChipGroup
                        title="المهارات"
                        hint="اختر من 1 إلى 3 مهارات"
                        items={skillOptions}
                        selected={form.skills}
                        onToggle={(value) => toggleArray('skills', value, 3, 'يمكنك اختيار 3 مهارات كحد أقصى')}
                      />

                      <ChipGroup
                        title="أوقات التفرغ"
                        hint="اختر من 1 إلى 3 أوقات"
                        items={availabilityOptions}
                        selected={form.availability}
                        onToggle={(value) => toggleArray('availability', value, 3, 'يمكنك اختيار 3 أوقات كحد أقصى')}
                      />

                      <ChipGroup
                        title="أنواع العمل المفضلة"
                        hint="اختر من 1 إلى 3 أنواع"
                        items={jobTypeOptions}
                        selected={form.preferredJobTypes}
                        onToggle={(value) => toggleArray('preferredJobTypes', value, 3, 'يمكنك اختيار 3 أنواع عمل كحد أقصى')}
                      />
                    </>
                  ) : (
                    <>
                      <Input label="اسم الشركة / النشاط التجاري" placeholder="مثال: مطعم الورد" value={form.businessName} onChange={(e) => update('businessName', e.target.value)} />
                      <Select
                        label="نوع النشاط"
                        value={form.businessType}
                        onChange={(e) => update('businessType', e.target.value)}
                        options={[
                          { value: '', label: 'اختر نوع النشاط' },
                          { value: 'مطعم وطعام', label: 'مطعم وطعام' },
                          { value: 'توصيل وشحن', label: 'توصيل وشحن' },
                          { value: 'تقنية معلومات', label: 'تقنية معلومات' },
                          { value: 'تنظيم فعاليات', label: 'تنظيم فعاليات' },
                          { value: 'تجزئة ومبيعات', label: 'تجزئة ومبيعات' },
                          { value: 'تصميم وإعلام', label: 'تصميم وإعلام' },
                          { value: 'أخرى', label: 'أخرى' },
                        ]}
                      />

                      {form.businessType === 'أخرى' && (
                        <Input label="اكتب نوع النشاط" placeholder="مثال: خدمات لوجستية" value={form.customBusinessType} onChange={(e) => update('customBusinessType', e.target.value)} />
                      )}

                      <Input icon={MapPin} label="الموقع / العنوان" placeholder="عمان - الشميساني" value={form.location} onChange={(e) => update('location', e.target.value)} />
                    </>
                  )}

                  <Button className="w-full" size="lg" onClick={handleNextStep2}>
                    التالي
                  </Button>
                </div>
              )}

              {step === 3 && (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <StepHeader title="الصورة الشخصية" onBack={() => setStep(2)} />

                  <div className="flex flex-col items-center gap-5">
                    <div className="grid h-32 w-32 place-items-center overflow-hidden rounded-[2rem] border-4 border-white bg-[#F4B400] text-6xl font-black text-[#0B1F33] shadow-xl shadow-amber-100">
                      {isImageAvatar ? (
                        <img src={currentAvatar} alt="الصورة الشخصية" className="h-full w-full object-cover" />
                      ) : (
                        <span>{currentAvatar || '👷'}</span>
                      )}
                    </div>

                    <div className="grid w-full gap-3 sm:grid-cols-3">
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-700 transition hover:border-[#F4B400] hover:bg-amber-50">
                        <Upload size={18} />
                        رفع صورة
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </label>

                      <button type="button" onClick={() => { setShowImagePicker((v) => !v); setShowEmojiPicker(false); }} className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-700 transition hover:border-[#F4B400] hover:bg-amber-50">
                        <Camera size={18} />
                        صور جاهزة
                      </button>

                      <button type="button" onClick={() => { setShowEmojiPicker((v) => !v); setShowImagePicker(false); }} className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-700 transition hover:border-[#F4B400] hover:bg-amber-50">
                        <span>😀</span>
                        إيموجي
                      </button>
                    </div>

                    {showImagePicker && (
                      <div className="grid w-full grid-cols-4 gap-3 rounded-3xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-8">
                        {avatarImages.map((src) => (
                          <button key={src} type="button" onClick={() => selectImage(src)} className="h-16 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-sm transition hover:border-[#F4B400]">
                            <img src={src} alt="صورة جاهزة" className="h-full w-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}

                    {showEmojiPicker && (
                      <div className="grid w-full grid-cols-4 gap-3 rounded-3xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-8">
                        {avatarEmojis.map((emoji) => (
                          <button key={emoji} type="button" onClick={() => selectEmoji(emoji)} className="grid h-16 place-items-center rounded-2xl border-2 border-white bg-white text-3xl shadow-sm transition hover:border-[#F4B400]">
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button type="submit" className="w-full" size="lg" loading={loading}>
                    إنشاء الحساب
                  </Button>
                </form>
              )}
            </div>

            <p className="mt-5 text-center text-sm font-bold text-slate-500">
              لديك حساب؟{' '}
              <Link to="/login" className="text-[#0B1F33] underline decoration-[#F4B400] decoration-2 underline-offset-4">
                تسجيل الدخول
              </Link>
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}

function Feature({ icon: Icon, title, text }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#F4B400] text-[#0B1F33]">
          <Icon size={21} />
        </div>
        <div>
          <h3 className="font-black">{title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-200">{text}</p>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div>
      <h3 className="text-xl font-black text-[#0B1F33]">{title}</h3>
      <p className="mt-1 text-sm font-bold text-slate-500">{subtitle}</p>
    </div>
  );
}

function StepHeader({ title, onBack }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h3 className="text-xl font-black text-[#0B1F33]">{title}</h3>
      <button type="button" onClick={onBack} className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-black text-[#0B1F33] hover:bg-amber-100">
        رجوع
      </button>
    </div>
  );
}

function RoleButton({ active, icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-3 py-3 text-sm font-black transition ${active ? 'bg-[#F4B400] text-[#0B1F33] shadow' : 'bg-white text-slate-500 hover:bg-amber-50'}`}
    >
      <span className="flex items-center justify-center gap-2">
        <Icon size={18} />
        {label}
      </span>
    </button>
  );
}

function PasswordCheck({ ok, text }) {
  return (
    <p className={`mt-1 flex items-center gap-2 text-xs font-bold ${ok ? 'text-green-600' : 'text-slate-400'}`}>
      {ok ? <Check size={13} /> : <X size={13} />}
      {text}
    </p>
  );
}

function ChipGroup({ title, hint, items, selected, onToggle }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <label className="text-sm font-black text-slate-700">{title}</label>
        <span className="text-xs font-bold text-[#F59E0B]">{hint}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((item) => {
          const active = selected.includes(item);

          return (
            <button
              key={item}
              type="button"
              onClick={() => onToggle(item)}
              className={`rounded-full border px-3 py-2 text-sm font-bold transition ${active ? 'border-[#F4B400] bg-[#F4B400] text-[#0B1F33]' : 'border-slate-200 bg-white text-slate-600 hover:border-[#F4B400] hover:bg-amber-50'}`}
            >
              {item}
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-xs font-bold text-slate-400">تم اختيار {selected.length} من 3</p>
    </div>
  );
}

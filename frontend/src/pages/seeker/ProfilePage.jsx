import { useEffect, useState } from 'react';
import {
  LogOut,
  MapPin,
  ShieldCheck,
  Star,
  Sparkles,
  Briefcase,
  Settings,
  Camera,
  Mail,
  Lock,
  User,
  X,
  Pencil,
  Save,
  Plus,
  Trash2,
} from 'lucide-react';

import { profileAPI, aiAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageShell } from '../../components/marketplace/MarketplaceLayout';
import {
  Badge,
  Button,
  LoadingSpinner,
  Modal,
  Input,
  StatsCard,
} from '../../components/ui';

const emojiOptions = ['😀', '😎', '🔥', '🚀', '💼', '🧑‍💻', '🎯', '⭐'];
const presetImages = Array.from({ length: 8 }, (_, i) => `/avatars/img${i + 1}.png`);

const availabilityOptions = ['صباح', 'ظهر', 'مساء', 'ليل', 'عطل نهاية الأسبوع', 'متاح دائماً'];
const preferredJobOptions = ['توصيل', 'فعاليات', 'إدخال بيانات', 'تصميم', 'خدمة عملاء', 'تصوير', 'مبيعات', 'مساعدة في متجر'];

export default function ProfilePage() {
  const { user, logout, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAI, setShowAI] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [aiText, setAiText] = useState('');
  const [suggest, setSuggest] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState('');
  const [experiences, setExperiences] = useState([]);
  const [newExperience, setNewExperience] = useState('');
  const [editingAvailability, setEditingAvailability] = useState(false);
  const [editingPreferredJobs, setEditingPreferredJobs] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    city: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    avatar: '',
  });

  useEffect(() => {
    profileAPI
      .getMe()
      .then((res) => {
        setProfile(res.data);
        setBioText(res.data?.jobSeekerProfile?.bio || '');
        try {
          setExperiences(JSON.parse(res.data?.jobSeekerProfile?.experiences || '[]'));
        } catch {
          setExperiences([]);
        }

        setFormData({
          fullName: res.data?.fullName || '',
          city: res.data?.city || '',
          email: res.data?.email || '',
          currentPassword: '',
          newPassword: '',
          avatar: res.data?.avatar || res.data?.avatarImage || '',
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function askAI() {
    if (!aiText.trim()) return;

    setAiLoading(true);

    try {
      const res = await aiAPI.getProfileSuggestions(aiText);
      setSuggest(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(false);
    }
  }

  async function saveProfile() {
    try {
      setSaving(true);

      const payload = {
        fullName: formData.fullName,
        city: formData.city,
        avatar: formData.avatar,
      };

      if (formData.newPassword.trim()) {
        payload.currentPassword = formData.currentPassword;
        payload.newPassword = formData.newPassword;
      }

      await profileAPI.update(payload);

      const updatedProfile = {
        ...profile,
        ...payload,
      };

      setProfile(updatedProfile);
      setUser(updatedProfile);
      localStorage.setItem('forsati_user', JSON.stringify(updatedProfile));
      setShowSettings(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  }



  async function saveBio() {
    try {
      await profileAPI.update({ bio: bioText, experiences });
      setProfile((prev) => ({
        ...prev,
        jobSeekerProfile: {
          ...prev.jobSeekerProfile,
          bio: bioText,
          experiences: JSON.stringify(experiences),
        },
      }));
      setEditingBio(false);
    } catch (e) {
      console.error(e);
    }
  }

  async function saveExperiences(updatedExperiences) {
    try {
      await profileAPI.update({ bio: bioText, experiences: updatedExperiences });
    } catch (e) {
      console.error(e);
    }
  }

  function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        avatar: reader.result,
      }));
    };

    reader.readAsDataURL(file);
  }

  if (loading) {
    return (
      <PageShell>
        <LoadingSpinner className="min-h-[60vh]" size="lg" />
      </PageShell>
    );
  }

  const currentUser = profile || user || {};
  const sp = currentUser?.jobSeekerProfile || {};
  const avatarSrc = currentUser?.avatar || currentUser?.avatarImage || user?.avatar;
  const isImageAvatar = avatarSrc && (String(avatarSrc).startsWith('data:image') || String(avatarSrc).startsWith('/') || String(avatarSrc).startsWith('http'));
  const isEmojiAvatar = avatarSrc && !isImageAvatar;

  let skills = [];
  try {
    skills = sp.skills ? JSON.parse(sp.skills) : [];
  } catch {
    skills = [];
  }

  let avail = [];
  try {
    avail = sp.availability ? JSON.parse(sp.availability) : [];
  } catch {
    avail = [];
  }

  let preferredJobs = [];
  try {
    preferredJobs = sp.preferredJobTypes ? JSON.parse(sp.preferredJobTypes) : [];
  } catch {
    preferredJobs = [];
  }

  async function saveAvailability(updatedAvailability) {
    try {
      await profileAPI.update({ availability: updatedAvailability });
      setProfile((prev) => ({
        ...prev,
        jobSeekerProfile: {
          ...prev.jobSeekerProfile,
          availability: JSON.stringify(updatedAvailability),
        },
      }));
    } catch (e) {
      console.error(e);
    }
  }

  async function savePreferredJobs(updatedJobs) {
    try {
      await profileAPI.update({ preferredJobTypes: updatedJobs });
      setProfile((prev) => ({
        ...prev,
        jobSeekerProfile: {
          ...prev.jobSeekerProfile,
          preferredJobTypes: JSON.stringify(updatedJobs),
        },
      }));
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <PageShell>
      <main className="mx-auto max-w-6xl page-pad py-6">
        <section className="market-card overflow-hidden">
          <div className="h-20 bg-gradient-to-l from-[#0B1F33] to-[#102A43]" />

          <div className="p-5 pt-0">
            <div className="-mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="grid h-24 w-24 overflow-hidden rounded-3xl border-4 border-white bg-[#F4B400] text-4xl font-black text-[#0B1F33] shadow">
                  {isImageAvatar && !avatarError ? (
                    <img
                      src={avatarSrc}
                      alt={currentUser?.fullName || 'صورة المستخدم'}
                      className="h-full w-full object-cover"
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center">
                      {isEmojiAvatar ? avatarSrc : currentUser?.fullName?.[0] || 'م'}
                    </span>
                  )}
                </div>

                <div className="pb-2">
                  <h1 className="text-3xl font-black text-[#F4B400] drop-shadow-sm">
                    {currentUser?.fullName || 'مستخدم'}
                  </h1>

                  <p className="mt-1 flex items-center gap-1 font-bold text-slate-500">
                    <MapPin size={16} />
                    {currentUser?.city || 'الأردن'} · باحث عن عمل
                  </p>

                  <div className="mt-2 flex gap-2">
                    <Badge variant="verified">
                      <ShieldCheck size={12} /> موثق
                    </Badge>

                    <Badge variant="primary">
                      <Star size={12} /> {currentUser?.rating || 4.6}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button onClick={() => setShowSettings(true)}>
                  <Settings size={16} /> الإعدادات
                </Button>

                <Button onClick={() => setShowAI(true)}>
                  <Sparkles size={16} /> مساعد الملف
                </Button>

                <Button variant="secondary" onClick={logout}>
                  <LogOut size={16} /> خروج
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-5 grid gap-4 sm:grid-cols-3">
          <StatsCard
            label="نقاط السمعة"
            value={`${currentUser?.trustScore || 85}/100`}
            icon={ShieldCheck}
            tone="green"
          />

          <StatsCard
            label="وظائف مكتملة"
            value={sp.completedJobs || 0}
            icon={Briefcase}
            tone="amber"
          />

          <StatsCard
            label="سرعة الاستجابة"
            value="98%"
            icon={Star}
            tone="blue"
          />
        </section>

        <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            <Info title="نبذة عني">
              <div className="space-y-3">
                {editingBio ? (
                  <>
                    <textarea
                      value={bioText}
                      onChange={(e) => setBioText(e.target.value)}
                      className="w-full rounded-2xl border p-3"
                      rows={4}
                    />
                    <Button onClick={saveBio}>
                      <Save size={16} /> حفظ
                    </Button>
                  </>
                ) : (
                  <>
                    <p>
                      {sp.bio || 'باحث عن فرص يومية موثوقة، ملتزم بالوقت ومهتم بتقديم عمل بجودة عالية.'}
                    </p>
                    <Button onClick={() => setEditingBio(true)}>
                      <Pencil size={16} /> تعديل النبذة
                    </Button>
                  </>
                )}
              </div>
            </Info>

            <Info title="المهارات">
              <div className="flex flex-wrap gap-2">
                {(skills.length
                  ? skills
                  : ['البناء', 'التوصيل', 'المساعدة العامة', 'تنظيف']
                ).map((skill) => (
                  <Badge key={skill} variant="muted">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Info>

            <Info title="الخبرات السابقة">
              <div className="space-y-3">
                {experiences.length ? experiences.map((exp, index) => (
                  <div key={index} className="flex items-center justify-between rounded-2xl border p-3">
                    <span>{exp}</span>
                    <button
                      onClick={() => {
                        const updated = experiences.filter((_, i) => i !== index);
                        setExperiences(updated);
                        saveExperiences(updated);
                      }}
                      className="text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                )) : (
                  <p>لا توجد خبرات مسجلة بعد.</p>
                )}

                <div className="flex gap-2">
                  <Input
                    value={newExperience}
                    onChange={(e) => setNewExperience(e.target.value)}
                    placeholder="أضف خبرة سابقة"
                  />
                  <Button
                    onClick={() => {
                      if (!newExperience.trim()) return;
                      const updated = [...experiences, newExperience];
                      setExperiences(updated);
                      setNewExperience('');
                      saveExperiences(updated);
                    }}
                  >
                    <Plus size={16} /> إضافة
                  </Button>
                </div>
              </div>
            </Info>
          </div>

          <aside className="space-y-5">
            <Info title="التوفر والمدن">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(avail.length ? avail : ['صباح', 'مساء']).map((item) => (
                    <Badge key={item} variant="primary">
                      {item}
                    </Badge>
                  ))}
                </div>

                {editingAvailability ? (
                  <div className="space-y-3 rounded-2xl border border-dashed p-3">
                    <p className="text-sm font-bold text-[#0B1F33]">اختر من 1 إلى 3 أوقات</p>

                    <div className="grid grid-cols-2 gap-2">
                      {availabilityOptions.map((option) => {
                        const selected = avail.includes(option);

                        return (
                          <button
                            key={option}
                            onClick={() => {
                              let updated = [];

                              if (selected) {
                                updated = avail.filter((item) => item !== option);
                              } else if (avail.length < 3) {
                                updated = [...avail, option];
                              } else {
                                return;
                              }

                              saveAvailability(updated);
                            }}
                            className={`rounded-2xl border p-2 text-sm font-bold transition ${selected ? 'border-[#F4B400] bg-[#FFF8E1] text-[#0B1F33]' : 'border-slate-200 text-slate-600 hover:border-[#F4B400]'}`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>

                    <Button onClick={() => setEditingAvailability(false)}>تم</Button>
                  </div>
                ) : (
                  <Button onClick={() => setEditingAvailability(true)}>
                    <Pencil size={16} /> تعديل التوفر
                  </Button>
                )}
              </div>
            </Info>

            <Info title="أنواع العمل المفضلة">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(preferredJobs.length ? preferredJobs : ['توصيل', 'تصميم']).map((item) => (
                    <Badge key={item}>
                      {item}
                    </Badge>
                  ))}
                </div>

                {editingPreferredJobs ? (
                  <div className="space-y-3 rounded-2xl border border-dashed p-3">
                    <div className="grid grid-cols-2 gap-2">
                      {preferredJobOptions.map((option) => {
                        const selected = preferredJobs.includes(option);

                        return (
                          <button
                            key={option}
                            onClick={() => {
                              const updated = selected
                                ? preferredJobs.filter((item) => item !== option)
                                : [...preferredJobs, option];

                              savePreferredJobs(updated);
                            }}
                            className={`rounded-2xl border p-2 text-sm font-bold transition ${selected ? 'border-[#F4B400] bg-[#FFF8E1] text-[#0B1F33]' : 'border-slate-200 text-slate-600 hover:border-[#F4B400]'}`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>

                    <Button onClick={() => setEditingPreferredJobs(false)}>تم</Button>
                  </div>
                ) : (
                  <Button onClick={() => setEditingPreferredJobs(true)}>
                    <Pencil size={16} /> تعديل أنواع العمل
                  </Button>
                )}
              </div>
            </Info>
          </aside>
        </section>

        {/* Modal إعدادات الحساب - مع زر إغلاق في الأعلى اليسار */}
        {showSettings && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setShowSettings(false)}
          >
            <div 
              className="relative max-h-[90vh] w-full max-w-md overflow-auto rounded-2xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* زر الإغلاق في الأعلى اليسار */}
              <button
                onClick={() => setShowSettings(false)}
                className="absolute left-4 top-4 z-10 rounded-full bg-gray-100 p-2 text-gray-500 transition hover:bg-gray-200 hover:text-gray-700"
              >
                <X size={20} />
              </button>

              <div className="p-6">
                <div className="mb-4 text-center">
                  <h2 className="text-2xl font-black text-[#0B1F33]">إعدادات الحساب</h2>
                  <p className="text-sm text-slate-500">تعديل الملف الشخصي بشكل مباشر</p>
                </div>

                <div className="flex justify-center">
                  <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-3xl bg-[#F4B400] text-4xl font-black text-[#0B1F33]">
                    {(formData.avatar?.startsWith('data:image') || formData.avatar?.startsWith('/avatars')) ? (
                      <img
                        src={formData.avatar}
                        alt="avatar"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      formData.avatar || '😀'
                    )}
                  </div>
                </div>

                <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[#F4B400] p-3 text-sm font-bold text-[#0B1F33]">
                  <Camera size={18} />
                  تغيير الصورة
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>

                

                <div className="mt-4">
                  <p className="mb-2 text-center text-sm font-bold text-[#0B1F33]">اختر صورة جاهزة</p>
                  <div className="grid grid-cols-4 gap-2">
                    {presetImages.map((image) => (
                      <button
                        key={image}
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            avatar: image,
                          }))
                        }
                        className="overflow-hidden rounded-2xl border-2 border-transparent transition hover:scale-105 hover:border-[#F4B400]"
                      >
                        <img src={image} alt="avatar" className="h-16 w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {emojiOptions.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          avatar: emoji,
                        }))
                      }
                      className="rounded-2xl border p-2 text-2xl transition hover:scale-105"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="mb-2 flex items-center gap-2 font-bold text-[#0B1F33]">
                      <User size={16} />
                      الاسم
                    </label>

                    <Input
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          fullName: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 font-bold text-[#0B1F33]">
                      <Mail size={16} />
                      البريد الإلكتروني
                    </label>

                    <Input value={formData.email} disabled />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 font-bold text-[#0B1F33]">
                      <Lock size={16} />
                      كلمة المرور الحالية
                    </label>

                    <Input
                      type="password"
                      placeholder="أدخل كلمة المرور الحالية"
                      value={formData.currentPassword}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          currentPassword: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 font-bold text-[#0B1F33]">
                      <Lock size={16} />
                      كلمة المرور الجديدة
                    </label>

                    <Input
                      type="password"
                      placeholder="8 أحرف على الأقل مع حرف كبير وصغير ورقم"
                      value={formData.newPassword}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          newPassword: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={saveProfile}
                    loading={saving}
                  >
                    حفظ التعديلات
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <Modal isOpen={showAI} onClose={() => setShowAI(false)}>
          <h2 className="mb-3 text-xl font-black">مساعد تحسين الملف</h2>

          <Input
            value={aiText}
            onChange={(e) => setAiText(e.target.value)}
            placeholder="اكتب خبراتك ومهاراتك..."
          />

          <Button
            className="mt-3 w-full"
            onClick={askAI}
            loading={aiLoading}
          >
            اقترح تحسينات
          </Button>

          {suggest && (
            <pre className="mt-4 max-h-60 overflow-auto rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 whitespace-pre-wrap">
              {typeof suggest === 'string'
                ? suggest
                : JSON.stringify(suggest, null, 2)}
            </pre>
          )}
        </Modal>
      </main>
    </PageShell>
  );
}

function Info({ title, children }) {
  return (
    <section className="market-card p-5">
      <h2 className="mb-3 text-lg font-black text-[#0B1F33]">
        {title}
      </h2>

      <div className="leading-8 text-slate-600">
        {children}
      </div>
    </section>
  );
}
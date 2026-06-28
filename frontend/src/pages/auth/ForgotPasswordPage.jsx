import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { Brand } from '../../components/marketplace/MarketplaceLayout';
import { Alert, Button, Input } from '../../components/ui';
export default function ForgotPasswordPage(){const [email,setEmail]=useState(''),[sent,setSent]=useState(false);return <main className="grid min-h-screen place-items-center bg-[#F5F7FA] p-4"><div className="market-card w-full max-w-md p-6"><Brand/><h1 className="mt-8 text-3xl font-black text-[#0B1F33]">استعادة كلمة المرور</h1><p className="mt-2 text-slate-500">أدخل بريدك وسنرسل لك تعليمات الاستعادة.</p><form onSubmit={(e)=>{e.preventDefault();setSent(true)}} className="mt-6 space-y-4"><Input label="البريد الإلكتروني" icon={Mail} type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>{sent&&<Alert type="success">تم إرسال التعليمات إن كان البريد مسجلًا لدينا.</Alert>}<Button className="w-full" size="lg">إرسال التعليمات</Button><Link to="/login" className="block text-center text-sm font-bold text-amber-600">الرجوع لتسجيل الدخول</Link></form></div></main>}

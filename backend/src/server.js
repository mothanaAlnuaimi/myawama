require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? true 
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));

// مهم لرفع الصورة الشخصية بصيغة Base64 بعد تصغيرها من الفرونت
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'مياومه API is running 🚀' });
});

app.get('/api/auth/check-email', async (req, res) => {
  try {
    const email = String(req.query.email || '').trim().toLowerCase();

    if (!email) {
      return res.status(400).json({ error: 'البريد الإلكتروني مطلوب' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    return res.json({ exists: !!user });
  } catch (error) {
    console.error('Check email error:', error);
    return res.status(500).json({ error: 'حدث خطأ في التحقق من البريد الإلكتروني' });
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/profile', require('./routes/profiles'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/reviews', require('./routes/reviews'));

app.use((req, res) => {
  res.status(404).json({ error: 'المسار غير موجود' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Myaouma server running on http://localhost:${PORT}`);
});

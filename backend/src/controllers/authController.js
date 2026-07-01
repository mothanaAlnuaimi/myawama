const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const isSequential = (password) => {
  if (!password || password.length < 3) return false;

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

  const isAllSame = password.split('').every((char) => char === password[0]);
  const forbiddenPatterns = ['123456', '12345678', '123456789', '012345', '111111', '222222', '333333', '444444', '555555', '654321', '987654'];
  const containsForbidden = forbiddenPatterns.some((pattern) => password.includes(pattern));

  return isSequentialUp || isSequentialDown || isAllSame || containsForbidden;
};

const register = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
      city,
      role,
      avatar,
      avatarImage,
      skills,
      availability,
      preferredJobTypes,
      businessName,
      businessType,
      location,
    } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ error: 'يرجى ملء جميع الحقول المطلوبة' });
    }

    if (!['JOB_SEEKER', 'EMPLOYER'].includes(role)) {
      return res.status(400).json({ error: 'نوع الحساب غير صالح' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ error: 'البريد الإلكتروني غير صالح' });
    }

    if (!phone || !String(phone).startsWith('07') || String(phone).length !== 10) {
      return res.status(400).json({ error: 'رقم الهاتف يجب أن يبدأ بـ 07 ويتكون من 10 أرقام' });
    }

    if (password.length < 8 || !/\d/.test(password) || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على رقم وحرف كبير وحرف صغير' });
    }

    if (isSequential(password)) {
      return res.status(400).json({ error: 'كلمة المرور غير مقبولة. لا يمكن استخدام أرقام متتابعة أو مكررة' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({ error: 'البريد الإلكتروني مستخدم بالفعل' });
    }

    if (role === 'JOB_SEEKER') {
      if (!Array.isArray(skills) || skills.length < 1) {
        return res.status(400).json({ error: 'يجب اختيار مهارة واحدة على الأقل' });
      }

      if (!Array.isArray(availability) || availability.length < 1) {
        return res.status(400).json({ error: 'يجب اختيار وقت تفرغ واحد على الأقل' });
      }

      if (!Array.isArray(preferredJobTypes) || preferredJobTypes.length < 1) {
        return res.status(400).json({ error: 'يجب اختيار نوع عمل مفضل واحد على الأقل' });
      }
    }

    if (role === 'EMPLOYER') {
      if (!businessName || !businessType || !location) {
        return res.status(400).json({ error: 'يرجى تعبئة معلومات النشاط التجاري' });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        fullName: String(fullName).trim(),
        email: normalizedEmail,
        phone,
        passwordHash,
        role,
        city,
        trustScore: 50,
        avatar: avatarImage || avatar || null,
        ...(role === 'JOB_SEEKER' && {
          jobSeekerProfile: {
            create: {
              skills: JSON.stringify(skills || []),
              availability: JSON.stringify(availability || []),
              preferredJobTypes: JSON.stringify(preferredJobTypes || []),
            },
          },
        }),
        ...(role === 'EMPLOYER' && {
          employerProfile: {
            create: {
              businessName: businessName || fullName,
              businessType,
              location,
            },
          },
        }),
      },
      include: {
        jobSeekerProfile: true,
        employerProfile: true,
      },
    });

    try {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'مرحباً بك في مياومه! 🎉',
          message: 'تم إنشاء حسابك بنجاح. ابدأ بتصفح الفرص المتاحة في منطقتك.',
          type: 'WELCOME',
        },
      });
    } catch (error) {
      console.warn('Welcome notification skipped:', error.message);
    }

    const token = generateToken(user.id);
    const { passwordHash: _, ...userWithoutPassword } = user;

    return res.status(201).json({
      message: 'تم إنشاء الحساب بنجاح',
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'حدث خطأ أثناء إنشاء الحساب' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور' });
    }

    const user = await prisma.user.findUnique({
      where: { email: String(email).trim().toLowerCase() },
      include: {
        jobSeekerProfile: true,
        employerProfile: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ error: 'تم حظر هذا الحساب. يرجى التواصل مع الدعم.' });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }

    const token = generateToken(user.id);
    const { passwordHash: _, ...userWithoutPassword } = user;

    return res.json({
      message: 'تم تسجيل الدخول بنجاح',
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'حدث خطأ أثناء تسجيل الدخول' });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        jobSeekerProfile: true,
        employerProfile: true,
      },
    });

    const { passwordHash: _, ...userWithoutPassword } = user;
    return res.json(userWithoutPassword);
  } catch (error) {
    return res.status(500).json({ error: 'حدث خطأ' });
  }
};

const { OAuth2Client } = require('google-auth-library');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const googleAuth = async (req, res) => {
  try {
    const { credential, role } = req.body;

    if (!credential) {
      return res.status(400).json({ error: 'Google credential مطلوب' });
    }

    // تحقق من الـ token مع Google
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, picture } = payload;

    // شوف إذا المستخدم موجود
    let user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        jobSeekerProfile: true,
        employerProfile: true,
      },
    });

    if (user) {
      // موجود — سجّل دخوله
      if (user.isBlocked) {
        return res.status(403).json({ error: 'تم حظر هذا الحساب.' });
      }

      const token = generateToken(user.id);
      const { passwordHash: _, ...userWithoutPassword } = user;

      return res.json({
        message: 'تم تسجيل الدخول بنجاح',
        token,
        user: userWithoutPassword,
      });
    }

    // مش موجود — اعمله حساب جديد
    const userRole = role || 'JOB_SEEKER';

    user = await prisma.user.create({
      data: {
        fullName: name,
        email: email.toLowerCase(),
        passwordHash: await bcrypt.hash(Math.random().toString(36), 10),
        role: userRole,
        avatar: picture || null,
        trustScore: 50,
        googleId: email,
        ...(userRole === 'JOB_SEEKER' && {
          jobSeekerProfile: {
            create: {
              skills: JSON.stringify([]),
              availability: JSON.stringify([]),
              preferredJobTypes: JSON.stringify([]),
            },
          },
        }),
        ...(userRole === 'EMPLOYER' && {
          employerProfile: {
            create: {
              businessName: name,
              businessType: 'غير محدد',
              location: '',
            },
          },
        }),
      },
      include: {
        jobSeekerProfile: true,
        employerProfile: true,
      },
    });

    try {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'مرحباً بك في مياومه! 🎉',
          message: 'تم إنشاء حسابك بنجاح عبر Google.',
          type: 'WELCOME',
        },
      });
    } catch (e) {}

    const token = generateToken(user.id);
    const { passwordHash: _, ...userWithoutPassword } = user;

    return res.status(201).json({
      message: 'تم إنشاء الحساب بنجاح',
      token,
      user: userWithoutPassword,
      isNewUser: true,
    });
  } catch (error) {
    console.error('Google auth error:', error);
    return res.status(500).json({ error: 'حدث خطأ في تسجيل الدخول بـ Google' });
  }
};

module.exports = { register, login, getMe, googleAuth };
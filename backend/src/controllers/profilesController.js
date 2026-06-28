const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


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
  return isSequentialUp || isSequentialDown || isAllSame;
};


// GET /api/profile/me
const getMyProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        jobSeekerProfile: true,
        employerProfile: true,
        reviewsReceived: {
          include: { reviewer: { select: { fullName: true } } },
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    const { passwordHash, ...userClean } = user;
    res.json(userClean);
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
};

// PUT /api/profile/me
const updateMyProfile = async (req, res) => {
  try {
    const { fullName, phone, city, avatar, currentPassword, newPassword,
      // Seeker fields
      skills, availability, preferredJobTypes, bio, experiences,
      // Employer fields
      businessName, businessType, location } = req.body;

    const currentUser = await prisma.user.findUnique({ where: { id: req.user.id } });

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'يجب إدخال كلمة المرور الحالية' });
      }

      const isValidPassword = await bcrypt.compare(currentPassword, currentUser.passwordHash);

      if (!isValidPassword) {
        return res.status(400).json({ error: 'كلمة المرور الحالية غير صحيحة' });
      }

      if (newPassword.length < 8 || !/\d/.test(newPassword) || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword)) {
        return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على رقم وحرف كبير وحرف صغير' });
      }

      if (isSequential(newPassword)) {
        return res.status(400).json({ error: 'كلمة المرور غير مقبولة. لا يمكن استخدام أرقام متتابعة أو مكررة' });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(fullName && { fullName }),
        ...(phone && { phone }),
        ...(city && { city }),
        ...(avatar && { avatar }),
        ...(newPassword && { passwordHash: await bcrypt.hash(newPassword, 10) }),
      },
    });

    // Update profile based on role
    if (req.user.role === 'JOB_SEEKER') {
      await prisma.jobSeekerProfile.upsert({
        where: { userId: req.user.id },
        update: {
          ...(skills && { skills: JSON.stringify(skills) }),
          ...(availability && { availability: JSON.stringify(availability) }),
          ...(preferredJobTypes && { preferredJobTypes: JSON.stringify(preferredJobTypes) }),
          ...(bio !== undefined && { bio }),
          ...(experiences && { experiences: JSON.stringify(experiences) }),
        },
        create: {
          userId: req.user.id,
          skills: JSON.stringify(skills || []),
          availability: JSON.stringify(availability || []),
          preferredJobTypes: JSON.stringify(preferredJobTypes || []),
          bio: bio || '',
          experiences: JSON.stringify(experiences || []),
        },
      });
    } else if (req.user.role === 'EMPLOYER') {
      await prisma.employerProfile.upsert({
        where: { userId: req.user.id },
        update: {
          ...(businessName && { businessName }),
          ...(businessType && { businessType }),
          ...(location && { location }),
        },
        create: {
          userId: req.user.id,
          businessName: businessName || updatedUser.fullName,
          businessType: businessType || '',
          location: location || '',
        },
      });
    }

    res.json({ message: 'تم تحديث الملف الشخصي' });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
};

// GET /api/users/:id/profile - Public profile
const getUserProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(req.params.id) },
      select: {
        id: true, fullName: true, city: true, rating: true, trustScore: true,
        isVerified: true, createdAt: true,
        jobSeekerProfile: { select: { skills: true, completedJobs: true, bio: true, experiences: true } },
        employerProfile: { select: { businessName: true, businessType: true } },
        reviewsReceived: {
          include: { reviewer: { select: { fullName: true } } },
          take: 3,
        },
      },
    });
    if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
};

module.exports = { getMyProfile, updateMyProfile, getUserProfile };

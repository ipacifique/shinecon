import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';
import { sendVerificationEmail } from '@/lib/email';

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const skip = (page - 1) * limit;
    
    const where = { role: 'MEMBER' };
    
    if (status && status !== 'all') {
      where.profile = { ...where.profile, approvalStatus: status.toUpperCase() };
    }
    
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { profile: { fullName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [users, totalCount] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          role: true,
          createdAt: true,
          profile: {
            select: {
              fullName: true,
              phone: true,
              photoUrl: true,
              memberType: true,
              employment: true,
              approvalStatus: true,
              joinedDate: true,
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    const members = users.map((u) => ({
      id: u.id,
      name: u.profile?.fullName || '',
      email: u.email,
      phone: u.profile?.phone || '',
      photo: u.profile?.photoUrl || null,
      type: u.profile?.memberType?.toLowerCase() || 'local',
      employment:
        u.profile?.employment === 'STUDENT' ||
        u.profile?.employment?.toLowerCase() === 'student' ||
        u.profile?.employment?.toLowerCase() === 'member'
          ? 'member'
          : 'committee',
      status: u.profile?.approvalStatus?.toLowerCase() || 'pending',
      joinedDate: u.profile?.joinedDate
        ? new Date(u.profile.joinedDate).toISOString().split('T')[0]
        : '',
      lastLogin: u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : '',
    }));

    return NextResponse.json({
      members,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error('Failed to fetch members:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const email = data.email?.toLowerCase();

    if (!email || !email.endsWith('@gmail.com')) {
      return NextResponse.json(
        { error: 'Only official @gmail.com accounts are allowed' },
        { status: 400 },
      );
    }

    // Check if email already exists
    const existing = await prisma.user.findUnique({
      where: { email },
    });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const user = await prisma.user.create({
      data: {
        email: email,
        passwordHash: hashPassword(data.password || 'changeme123'),
        role: 'MEMBER',
        emailVerified: false,
        profile: {
          create: {
            fullName: data.name,
            phone: data.phone,
            memberType: (data.type || 'local').toUpperCase(),
            employment: ['student', 'member'].includes(data.employment?.toLowerCase())
              ? 'STUDENT'
              : 'EMPLOYED',
            approvalStatus: 'PENDING',
          },
        },
        emailVerifications: {
          create: {
            token: crypto.randomBytes(32).toString('hex'),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
          },
        },
      },
      include: { profile: true, emailVerifications: true },
    });

    const verification = user.emailVerifications[0];
    await sendVerificationEmail(user.email, verification.token);

    return NextResponse.json({
      id: user.id,
      name: user.profile.fullName,
      email: user.email,
      phone: user.profile.phone,
      type: user.profile.memberType.toLowerCase(),
      employment:
        user.profile.employment === 'STUDENT' ||
        user.profile.employment?.toLowerCase() === 'student' ||
        user.profile.employment?.toLowerCase() === 'member'
          ? 'member'
          : 'committee',
      status: user.profile.approvalStatus.toLowerCase(),
      joinedDate: new Date().toISOString().split('T')[0],
    });
  } catch (error) {
    console.error('Failed to create member:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { id, ...data } = await request.json();

    const updateData = {};
    if (data.name) updateData.fullName = data.name;
    if (data.phone) updateData.phone = data.phone;
    if (data.type) updateData.memberType = data.type.toUpperCase();
    if (data.employment)
      updateData.employment = ['student', 'member'].includes(data.employment?.toLowerCase())
        ? 'STUDENT'
        : 'EMPLOYED';
    if (data.status) updateData.approvalStatus = data.status.toUpperCase();

    const profile = await prisma.memberProfile.update({
      where: { userId: id },
      data: updateData,
      include: { user: true },
    });

    return NextResponse.json({
      id: profile.userId,
      name: profile.fullName,
      email: profile.user.email,
      phone: profile.phone,
      type: profile.memberType.toLowerCase(),
      employment:
        profile.employment === 'STUDENT' ||
        profile.employment?.toLowerCase() === 'student' ||
        profile.employment?.toLowerCase() === 'member'
          ? 'member'
          : 'committee',
      status: profile.approvalStatus.toLowerCase(),
    });
  } catch (error) {
    console.error('Failed to update member:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
    }

    const contributions = await prisma.contribution.findMany({
      where: { userId: id },
      select: { id: true },
    });
    const contributionIds = contributions.map((c) => c.id);

    const aiConversations = await prisma.aIConversation.findMany({
      where: { userId: id },
      select: { id: true },
    });
    const aiConversationIds = aiConversations.map((c) => c.id);

    await prisma.$transaction([
      prisma.payment.deleteMany({ where: { contributionId: { in: contributionIds } } }),
      prisma.aIMessage.deleteMany({ where: { conversationId: { in: aiConversationIds } } }),
      prisma.contribution.deleteMany({ where: { userId: id } }),
      prisma.campaignDonation.deleteMany({ where: { userId: id } }),
      prisma.attendanceRecord.deleteMany({ where: { userId: id } }),
      prisma.message.deleteMany({ where: { senderId: id } }),
      prisma.aIConversation.deleteMany({ where: { userId: id } }),
      prisma.notification.deleteMany({ where: { userId: id } }),
      prisma.session.deleteMany({ where: { userId: id } }),
      prisma.passwordReset.deleteMany({ where: { userId: id } }),
      prisma.auditLog.deleteMany({ where: { userId: id } }),
      prisma.memberProfile.deleteMany({ where: { userId: id } }),
      prisma.user.delete({ where: { id } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete member:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

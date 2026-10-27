import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request) {
  try {
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    // Verify token
    const payload = await verifyToken(token);

    if (!payload) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    // Refresh user data from DB
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      role: user.role === 'SUPER_ADMIN' ? 'admin' : 'member',
      user: {
        id: user.id,
        role: user.role === 'SUPER_ADMIN' ? 'admin' : 'member',
        name: user.profile?.fullName || 'System Admin',
        email: user.email,
        phone: user.profile?.phone || '',
        photo: user.profile?.photoUrl || null,
        type: user.profile?.memberType?.toLowerCase() || 'local',
        employment:
          user.profile?.employment === 'STUDENT' ||
          user.profile?.employment?.toLowerCase() === 'student' ||
          user.profile?.employment?.toLowerCase() === 'member'
            ? 'member'
            : 'committee',
        status: user.profile?.approvalStatus?.toLowerCase() || 'approved',
        joinedDate: user.profile?.joinedDate
          ? new Date(user.profile.joinedDate).toISOString().split('T')[0]
          : '',
      },
    });
  } catch (error) {
    console.error('Get me error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

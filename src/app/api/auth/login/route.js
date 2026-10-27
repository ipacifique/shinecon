import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { signToken, generateAuthCookie } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const { password } = body;
    const email = body.email?.toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 },
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      // Fallback: Check if it's the old sha256 hash (only during migration)
      const crypto = require('crypto');
      const oldHash = crypto.createHash('sha256').update(password).digest('hex');
      
      if (user.passwordHash === oldHash) {
        // Automatically migrate to bcrypt
        const newHash = await bcrypt.hash(password, 10);
        await prisma.user.update({
          where: { id: user.id },
          data: { passwordHash: newHash }
        });
      } else {
        return NextResponse.json({ success: false, error: 'Invalid email or password' }, { status: 401 });
      }
    }

    if (user.role !== 'SUPER_ADMIN' && user.profile?.approvalStatus !== 'APPROVED') {
      return NextResponse.json(
        { success: false, error: 'Account is pending approval or suspended' },
        { status: 403 },
      );
    }

    const role = user.role === 'SUPER_ADMIN' ? 'admin' : 'member';
    
    // Generate JWT
    const token = await signToken({
      id: user.id,
      email: user.email,
      role: role
    });

    const response = NextResponse.json({
      success: true,
      role,
      user: {
        id: user.id,
        role,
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

    // Set HTTP-Only Cookie
    response.headers.set('Set-Cookie', generateAuthCookie(token));

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

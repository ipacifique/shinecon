import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

export async function GET(request) {
  try {
    const session = await getServerSession();
    
    // Minimal auth check to ensure only authenticated users can search
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim() === '') {
      return NextResponse.json({ results: [] });
    }

    const searchStr = query.trim();

    // Run searches in parallel
    const [members, campaigns, events, announcements] = await Promise.all([
      // Members search
      prisma.memberProfile.findMany({
        where: {
          OR: [
            { fullName: { contains: searchStr, mode: 'insensitive' } },
            { phone: { contains: searchStr, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, fullName: true, phone: true },
      }),

      // Campaigns search
      prisma.campaign.findMany({
        where: {
          OR: [
            { title: { contains: searchStr, mode: 'insensitive' } },
            { description: { contains: searchStr, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, title: true, status: true },
      }),

      // Events search
      prisma.calendarEvent.findMany({
        where: {
          OR: [
            { title: { contains: searchStr, mode: 'insensitive' } },
            { location: { contains: searchStr, mode: 'insensitive' } },
            { description: { contains: searchStr, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, title: true, location: true },
      }),

      // Announcements search
      prisma.announcement.findMany({
        where: {
          OR: [
            { title: { contains: searchStr, mode: 'insensitive' } },
            { description: { contains: searchStr, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, title: true, category: true },
      }),
    ]);

    // Format results
    const results = [
      ...members.map(m => ({
        id: m.id,
        type: 'Member',
        title: m.fullName,
        subtitle: m.phone || 'No phone',
        url: '/admin/members',
      })),
      ...campaigns.map(c => ({
        id: c.id,
        type: 'Campaign',
        title: c.title,
        subtitle: `Status: ${c.status}`,
        url: '/admin/campaigns',
      })),
      ...events.map(e => ({
        id: e.id,
        type: 'Event',
        title: e.title,
        subtitle: e.location || 'No location',
        url: '/admin/events',
      })),
      ...announcements.map(a => ({
        id: a.id,
        type: 'Announcement',
        title: a.title,
        subtitle: `Category: ${a.category}`,
        url: '/admin/announcements',
      })),
    ];

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Search API Error:', error);
    return NextResponse.json({ error: 'Failed to perform search', results: [] }, { status: 500 });
  }
}

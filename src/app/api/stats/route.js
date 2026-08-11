import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getMonthlyContributionData, getMemberGrowth } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [
      totalMembers,
      approvedMembers,
      pendingMembers,
      totalContributions,
      pendingContributions,
      monthlyRWFAgg,
      activeCampaigns,
      localMembers,
      diasporaMembers,
      studentMembers,
      employedMembers,
      allContributionsForCharts,
      allMembersForCharts,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'MEMBER' } }),
      prisma.memberProfile.count({ where: { approvalStatus: 'APPROVED' } }),
      prisma.memberProfile.count({ where: { approvalStatus: 'PENDING' } }),
      prisma.contribution.count({ where: { status: 'APPROVED' } }),
      prisma.contribution.count({ where: { status: 'PENDING' } }),
      prisma.contribution.aggregate({
        where: { status: 'APPROVED', currency: 'RWF' },
        _sum: { amount: true }
      }),
      prisma.campaign.count({ where: { status: 'ACTIVE' } }),
      prisma.memberProfile.count({ where: { memberType: 'LOCAL' } }),
      prisma.memberProfile.count({ where: { memberType: 'DIASPORA' } }),
      prisma.memberProfile.count({ where: { employment: 'STUDENT' } }),
      prisma.memberProfile.count({ where: { employment: 'EMPLOYED' } }),
      prisma.contribution.findMany({
        select: { amount: true, currency: true, status: true, createdAt: true }
      }),
      prisma.user.findMany({
        where: { role: 'MEMBER' },
        select: { createdAt: true }
      }),
    ]);

    const chartContributions = allContributionsForCharts.map(c => ({
      ...c,
      date: c.createdAt.toISOString()
    }));

    const chartMembers = allMembersForCharts.map(m => ({
      joinedDate: m.createdAt.toISOString()
    }));

    return NextResponse.json({
      totalMembers,
      approvedMembers,
      pendingMembers,
      totalContributions,
      pendingContributions,
      monthlyRWF: Number(monthlyRWFAgg._sum.amount || 0),
      activeCampaigns,
      localMembers,
      diasporaMembers,
      studentMembers,
      employedMembers,
      chartData: {
        monthlyContributions: getMonthlyContributionData(chartContributions),
        memberGrowth: getMemberGrowth(chartMembers)
      }
    });
  } catch (error) {
    console.error('Failed to fetch stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

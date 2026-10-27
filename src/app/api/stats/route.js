import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getMonthlyContributionData, getMemberGrowth, getContributionByCategory } from '@/lib/utils';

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
      contributionTypes,
      campaignAgg,
      attendanceRecords,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'MEMBER' } }),
      prisma.memberProfile.count({ where: { approvalStatus: 'APPROVED' } }),
      prisma.memberProfile.count({ where: { approvalStatus: 'PENDING' } }),
      prisma.contribution.count({ where: { status: 'APPROVED' } }),
      prisma.contribution.count({ where: { status: 'PENDING' } }),
      prisma.contribution.aggregate({
        where: { status: 'APPROVED', currency: 'RWF' },
        _sum: { amount: true },
        _avg: { amount: true },
      }),
      prisma.campaign.count({ where: { status: 'ACTIVE' } }),
      prisma.memberProfile.count({ where: { memberType: 'LOCAL' } }),
      prisma.memberProfile.count({ where: { memberType: 'DIASPORA' } }),
      prisma.memberProfile.count({ where: { employment: 'STUDENT' } }),
      prisma.memberProfile.count({ where: { employment: 'EMPLOYED' } }),
      prisma.contribution.findMany({
        select: { amount: true, currency: true, status: true, createdAt: true, contributionTypeId: true }
      }),
      prisma.user.findMany({
        where: { role: 'MEMBER' },
        select: { createdAt: true }
      }),
      prisma.contributionType.findMany(),
      prisma.campaign.aggregate({
        _sum: { goal: true, raised: true }
      }),
      prisma.attendanceRecord.count()
    ]);

    const chartContributions = allContributionsForCharts.map(c => ({
      ...c,
      date: c.createdAt.toISOString(),
      amount: Number(c.amount)
    }));

    const chartMembers = allMembersForCharts.map(m => ({
      joinedDate: m.createdAt.toISOString()
    }));

    // Calculate Summary Stats
    const avgContribution = monthlyRWFAgg._avg.amount ? Number(monthlyRWFAgg._avg.amount) : 0;
    
    const totalGoal = Number(campaignAgg._sum.goal || 0);
    const totalRaised = Number(campaignAgg._sum.raised || 0);
    const campaignSuccess = totalGoal > 0 ? (totalRaised / totalGoal) * 100 : 0;
    
    // Simplistic attendance rate (total scans vs total members * active events, or just a dummy calc for now)
    // Here we just use a baseline metric since status doesn't exist on AttendanceRecord
    const attendanceRate = totalMembers > 0 ? Math.min((attendanceRecords / totalMembers) * 100, 100) : 0;
    
    const memberRetention = totalMembers > 0 ? (approvedMembers / totalMembers) * 100 : 0;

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
      memberMembers: studentMembers,
      committeeMembers: employedMembers,
      summaryStats: {
        avgContribution,
        attendanceRate,
        campaignSuccess,
        memberRetention
      },
      chartData: {
        monthlyContributions: getMonthlyContributionData(chartContributions),
        memberGrowth: getMemberGrowth(chartMembers),
        contributionByCategory: getContributionByCategory(chartContributions, contributionTypes)
      }
    });
  } catch (error) {
    console.error('Failed to fetch stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

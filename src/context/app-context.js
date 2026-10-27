'use client';
import { createContext, useContext, useMemo, useEffect, useCallback } from 'react';
import useSWR from 'swr';

import { useAuth } from '@/hooks/useAuth';
import { useUI } from '@/hooks/useUI';
import { useMembers } from '@/hooks/useMembers';
import { useFinance } from '@/hooks/useFinance';
import { useCommunications } from '@/hooks/useCommunications';

const AppContext = createContext(null);
const fetcher = async (...args) => {
  try {
    const res = await fetch(...args);
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return null;
      }
      const error = new Error(`Request failed with status ${res.status}`);
      error.status = res.status;
      throw error;
    }
    const contentType = res.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await res.json();
    }
    return null;
  } catch (error) {
    if (error?.status !== 401 && error?.status !== 403) {
      console.warn('Fetcher network error:', error.message);
    }
    throw error;
  }
};

export function AppProvider({ children }) {
  const ui = useUI();
  const auth = useAuth(ui.addToast);

  // Domains
  const membersData = useMembers(ui.addToast);
  const financeData = useFinance(ui.addToast);
  const commsData = useCommunications(ui.addToast);

  // ── Bootstrap (Load non-refactored arrays) via SWR ─────────────────
  const { data: bootstrapData, error: bootstrapError } = useSWR(
    auth.user ? '/api/bootstrap' : null,
    fetcher,
    { refreshInterval: 60000 }
  );

  useEffect(() => {
    if (bootstrapData) {
      if (bootstrapData.campaigns) financeData.setCampaigns(bootstrapData.campaigns);
      if (bootstrapData.contributionTypes) financeData.setContributionTypes(bootstrapData.contributionTypes);
      if (bootstrapData.events) commsData.setEvents(bootstrapData.events);
      if (bootstrapData.announcements) commsData.setAnnouncements(bootstrapData.announcements);
      if (bootstrapData.messages) commsData.setMessages(bootstrapData.messages);
      if (bootstrapData.attendance) commsData.setAttendance(bootstrapData.attendance);
      if (bootstrapData.notifications) commsData.setNotifications(bootstrapData.notifications);
    }
    if (bootstrapError && auth.user) {
      ui.addToast('Failed to connect to database. Running in offline/fallback mode.', 'warning');
      console.error('Failed to load database entries:', bootstrapError);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bootstrapData, bootstrapError, auth.user]); // financeData and commsData intentionally omitted from deps to avoid infinite loops

  // Fetch settings globally using SWR
  const { data: settingsData } = useSWR('/api/settings', fetcher, {
    refreshInterval: 60000,
  });

  useEffect(() => {
    if (settingsData && !settingsData.error) {
      ui.setSettings(settingsData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsData]);

  // Fetch Dashboard Stats globally using SWR (cached & revalidated)
  const { data: statsData } = useSWR(
    auth.user ? '/api/stats' : null,
    fetcher,
    { refreshInterval: 60000 }
  );

  const stats = useMemo(
    () => ({
      totalMembers: statsData?.totalMembers || 0,
      approvedMembers: statsData?.approvedMembers || 0,
      pendingMembers: statsData?.pendingMembers || 0,
      totalContributions: statsData?.totalContributions || 0,
      pendingContributions: statsData?.pendingContributions || 0,
      monthlyRWF: statsData?.monthlyRWF || 0,
      activeCampaigns: statsData?.activeCampaigns || 0,
      localMembers: statsData?.localMembers || 0,
      diasporaMembers: statsData?.diasporaMembers || 0,
      studentMembers: statsData?.studentMembers || statsData?.memberMembers || 0,
      employedMembers: statsData?.employedMembers || statsData?.committeeMembers || 0,
      memberMembers: statsData?.memberMembers || statsData?.studentMembers || 0,
      committeeMembers: statsData?.committeeMembers || statsData?.employedMembers || 0,
      chartData: statsData?.chartData || null,
      summaryStats: statsData?.summaryStats || null,
    }),
    [statsData]
  );

  const contextValue = useMemo(
    () => ({
      ...auth,
      ...ui,
      ...membersData,
      ...financeData,
      ...commsData,
      stats,
    }),
    [
      auth,
      ui,
      membersData,
      financeData,
      commsData,
      stats,
    ]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

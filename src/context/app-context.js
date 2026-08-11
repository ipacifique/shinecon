'use client';
import { createContext, useContext, useMemo, useEffect, useCallback } from 'react';
import useSWR from 'swr';

import { useAuth } from '@/hooks/useAuth';
import { useUI } from '@/hooks/useUI';
import { useMembers } from '@/hooks/useMembers';
import { useFinance } from '@/hooks/useFinance';
import { useCommunications } from '@/hooks/useCommunications';

const AppContext = createContext(null);
const fetcher = (...args) => fetch(...args).then((res) => res.json());

export function AppProvider({ children }) {
  const ui = useUI();
  const auth = useAuth(ui.addToast);

  // Domains
  const membersData = useMembers(ui.addToast);
  const financeData = useFinance(ui.addToast);
  const commsData = useCommunications(ui.addToast);

  // ── Bootstrap (Load non-refactored arrays) ─────────────────
  const bootstrap = useCallback(
    async (silent = false) => {
      try {
        const res = await fetch('/api/bootstrap?_t=' + Date.now(), { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          // Members and Contributions are now paginated via SWR on their respective pages
          if (data.campaigns) financeData.setCampaigns(data.campaigns);
          if (data.contributionTypes) financeData.setContributionTypes(data.contributionTypes);
          if (data.events) commsData.setEvents(data.events);
          if (data.announcements) commsData.setAnnouncements(data.announcements);
          if (data.messages) commsData.setMessages(data.messages);
          if (data.attendance) commsData.setAttendance(data.attendance);
          if (data.notifications) commsData.setNotifications(data.notifications);

          // Fetch settings explicitly for global config
          fetch('/api/settings?_t=' + Date.now(), { cache: 'no-store' })
            .then((res) => res.json())
            .then((settingData) => {
              if (!settingData.error) {
                ui.setSettings(settingData);
              }
            })
            .catch(() => {});
        } else if (!silent) {
          ui.addToast('Failed to connect to database. Running in offline/fallback mode.', 'warning');
        }
      } catch (error) {
        if (!silent) console.error('Failed to load database entries:', error);
      }
    },
    [] // Removing unstable object dependencies to prevent infinite loops
  );

  useEffect(() => {
    bootstrap(false);
    const interval = setInterval(() => {
      bootstrap(true);
    }, 60000); // Poll every 60 seconds
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch Dashboard Stats globally using SWR (cached & revalidated)
  const { data: statsData } = useSWR('/api/stats', fetcher, { 
    refreshInterval: 60000 
  });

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
      studentMembers: statsData?.studentMembers || 0,
      employedMembers: statsData?.employedMembers || 0,
      chartData: statsData?.chartData || null,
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

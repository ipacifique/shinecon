'use client';
import { useCallback } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';

const fetcher = (...args) => fetch(...args).then((res) => res.json());

export function useMembersList(page = 1, limit = 20, status = 'all', search = '') {
  const query = new URLSearchParams({
    page,
    limit,
    ...(status && status !== 'all' && { status }),
    ...(search && { search })
  }).toString();

  const { data, error, isLoading, mutate } = useSWR(
    `/api/members?${query}`,
    fetcher,
    { keepPreviousData: true }
  );

  return {
    members: data?.members || [],
    pagination: data?.pagination || null,
    isLoading,
    isError: error,
    mutate,
  };
}

export function useMembers(addToast) {
  const triggerRevalidate = () => {
    globalMutate((key) => typeof key === 'string' && key.startsWith('/api/members'));
  };

  const addMember = useCallback(
    async (data) => {
      try {
        const res = await fetch('/api/members', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          const newMember = await res.json();
          triggerRevalidate();
          addToast(`Member "${data.name}" registered successfully`, 'success');
          return newMember;
        } else {
          const err = await res.json();
          addToast(err.error || 'Failed to add member', 'error');
        }
      } catch (error) {
        console.error('Member add error:', error);
        addToast('Database connection error', 'error');
      }
    },
    [addToast]
  );

  const updateMember = useCallback(
    async (id, data) => {
      try {
        const res = await fetch('/api/members', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, ...data }),
        });
        if (res.ok) {
          const updated = await res.json();
          triggerRevalidate();
          addToast('Member updated successfully', 'success');
        } else {
          addToast('Failed to update member', 'error');
        }
      } catch (error) {
        console.error('Member update error:', error);
        addToast('Database connection error', 'error');
      }
    },
    [addToast]
  );

  const deleteMember = useCallback(
    async (id) => {
      try {
        const res = await fetch(`/api/members?id=${id}`, { method: 'DELETE' });
        if (res.ok) {
          triggerRevalidate();
          addToast('Member removed', 'warning');
        } else {
          addToast('Failed to delete member', 'error');
        }
      } catch (error) {
        console.error('Member delete error:', error);
        addToast('Database connection error', 'error');
      }
    },
    [addToast]
  );

  const approveMember = useCallback(
    (id) => {
      updateMember(id, { status: 'approved' });
    },
    [updateMember]
  );

  const rejectMember = useCallback(
    (id) => {
      updateMember(id, { status: 'rejected' });
    },
    [updateMember]
  );

  return {
    addMember,
    updateMember,
    deleteMember,
    approveMember,
    rejectMember,
  };
}

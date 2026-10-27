'use client';
import { useState } from 'react';
import { useApp } from '@/context/app-context';
import { useMembersList } from '@/hooks/useMembers';
import { getInitials, formatDate } from '@/lib/utils';
import { OnlineLogoIcon } from '@/components/icons';
import { MemberModal } from '@/components/modals/MemberModal';

const EMPTY_MEMBER = {
  name: '',
  email: '',
  phone: '',
  type: 'local',
  employment: 'member',
};

export default function AdminMembersPage() {
  const { addMember, updateMember, deleteMember, approveMember, rejectMember, addToast } = useApp();
  
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // 'create' | 'edit' | 'delete' | null
  const [editData, setEditData] = useState(EMPTY_MEMBER);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { members, pagination, isLoading } = useMembersList(page, 20, filter, search);

  const openCreate = () => {
    setEditData({ ...EMPTY_MEMBER });
    setModal('create');
  };
  const openEdit = (m) => {
    setEditData({ ...m });
    setModal('edit');
  };
  const openDelete = (m) => {
    setDeleteTarget(m);
    setModal('delete');
  };

  const handleSave = () => {
    if (!editData.name || !editData.email) {
      addToast('Name and email are required', 'error');
      return;
    }
    if (modal === 'create') addMember(editData);
    else updateMember(editData.id, editData);
    setModal(null);
  };

  const handleDelete = () => {
    deleteMember(deleteTarget.id);
    setModal(null);
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="page-header animate-fade-in-up">
        <div className="flex-between">
          <div>
            <h1>Member Management</h1>
            <p>
              {pagination?.total || 0} total members
            </p>
          </div>
          <button className="btn btn-gold" onClick={openCreate}>
            + Add Member
          </button>
        </div>
      </div>

      {/* Filters */}
      <div
        className="flex-between animate-fade-in-up stagger-1"
        style={{ marginBottom: 'var(--space-lg)', flexWrap: 'wrap', gap: 'var(--space-sm)' }}
      >
        <div className="tab-container" style={{ border: 'none' }}>
          {['all', 'approved', 'pending', 'rejected'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`tab-btn ${filter === f ? 'active' : ''}`}
            >
              {f}
            </button>
          ))}
        </div>
        <input
          className="input"
          placeholder="Search members..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); // Reset page on search
          }}
          style={{ maxWidth: 300 }}
        />
      </div>

      {isLoading ? (
        <div style={{ padding: '2rem', textAlign: 'center' }}>Loading members...</div>
      ) : (
        <div className="table-container animate-fade-in-up stagger-2">
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
            <tr>
              <th>Member</th>
              <th>Contact</th>
              <th className="hide-on-mobile">Type</th>
              <th>Status</th>
              <th className="hide-on-mobile">Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      No members found matching your filters.
                    </div>
                  </td>
                </tr>
            ) : (
                members.map((m) => (
              <tr key={m.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--gold), var(--gold-dark))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {getInitials(m.name)}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{m.name}</p>
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                        {(m.employment?.toLowerCase() === 'student' || m.employment?.toLowerCase() === 'member')
                          ? 'Member'
                          : 'Committee'}
                      </p>
                    </div>
                  </div>
                </td>
                <td>
                  <p style={{ fontSize: 'var(--text-sm)' }}>{m.email}</p>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                    {m.phone}
                  </p>
                </td>
                <td className="hide-on-mobile">
                  <span className={`badge ${m.type === 'local' ? 'badge-gold' : 'badge-blue'}`}>
                    {m.type}
                  </span>
                </td>
                <td>
                  <span
                    className={`badge ${m.status === 'approved' ? 'badge-green' : m.status === 'pending' ? 'badge-amber' : 'badge-red'}`}
                  >
                    {m.status}
                  </span>
                </td>
                <td className="hide-on-mobile" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  {formatDate(m.joinedDate)}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {m.status === 'pending' && (
                      <>
                        <button
                          className="btn-action-glass approve"
                          onClick={() => approveMember(m.id)}
                          title="Approve"
                        >
                          <OnlineLogoIcon name="check" size={14} />
                        </button>
                        <button
                          className="btn-action-glass reject"
                          onClick={() => rejectMember(m.id)}
                          title="Reject"
                        >
                          <OnlineLogoIcon name="x" size={14} />
                        </button>
                      </>
                    )}
                    <button
                      className="btn-action-glass edit"
                      onClick={() => openEdit(m)}
                      title="Edit"
                    >
                      <OnlineLogoIcon name="pencil" size={14} />
                    </button>
                    <button
                      className="btn-action-glass reject"
                      onClick={() => openDelete(m)}
                      title="Delete"
                    >
                      <OnlineLogoIcon name="trash-2" size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            )))}
          </tbody>
        </table>
        
        {pagination && pagination.totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', padding: '1rem' }}>
            <button 
              className="btn-secondary" 
              disabled={page === 1} 
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span>Page {page} of {pagination.totalPages}</span>
            <button 
              className="btn-secondary" 
              disabled={page === pagination.totalPages} 
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        )}
      </div>
    )}

      <MemberModal
        modal={modal}
        setModal={setModal}
        editData={editData}
        setEditData={setEditData}
        handleSave={handleSave}
        deleteTarget={deleteTarget}
        handleDelete={handleDelete}
      />
    </div>
  );
}

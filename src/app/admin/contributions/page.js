'use client';
import { useState } from 'react';
import { useApp } from '@/context/app-context';
import { useContributionsList } from '@/hooks/useFinance';
import { formatCurrency, formatDate } from '@/lib/utils';
import { OnlineLogoIcon } from '@/components/icons';
import { ContributionModal } from '@/components/modals/ContributionModal';

export default function AdminContributionsPage() {
  const {
    approveContribution,
    rejectContribution,
    deleteContribution,
    contributionTypes,
    addContributionType,
    updateContributionType,
    deleteContributionType,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('transactions'); // 'transactions' | 'types'

  // Transactions state
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedContrib, setSelectedContrib] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { contributions, pagination, isLoading } = useContributionsList(page, 20, filter);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Types state
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [editTypeId, setEditTypeId] = useState(null);
  const [typeFormData, setTypeFormData] = useState({
    name: '',
    description: '',
    category: 'Regular',
    localStudent: 0,
    localEmployed: 0,
    diasporaStudent: 0,
    diasporaEmployed: 0,
    currency: 'RWF',
    recurring: false,
    active: true,
    icon: 'wallet',
    color: '#D4A843',
  });
  const [deleteTypeTarget, setDeleteTypeTarget] = useState(null);


  const handleDelete = () => {
    deleteContribution(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleDeleteType = () => {
    deleteContributionType(deleteTypeTarget.id);
    setDeleteTypeTarget(null);
  };

  const handleOpenTypeModal = (type = null) => {
    if (type) {
      setEditTypeId(type.id);
      setTypeFormData({
        name: type.name,
        description: type.description,
        category: type.category,
        localStudent: type.localStudent,
        localEmployed: type.localEmployed,
        diasporaStudent: type.diasporaStudent,
        diasporaEmployed: type.diasporaEmployed,
        currency: type.currency,
        recurring: type.recurring,
        active: type.active,
        icon: type.icon,
        color: type.color,
      });
    } else {
      setEditTypeId(null);
      setTypeFormData({
        name: '',
        description: '',
        category: 'Regular',
        localStudent: 0,
        localEmployed: 0,
        diasporaStudent: 0,
        diasporaEmployed: 0,
        currency: 'RWF',
        recurring: false,
        active: true,
        icon: 'wallet',
        color: '#D4A843',
      });
    }
    setShowTypeModal(true);
  };

  const handleSaveType = async (e) => {
    e.preventDefault();
    if (editTypeId) {
      await updateContributionType(editTypeId, typeFormData);
    } else {
      await addContributionType(typeFormData);
    }
    setShowTypeModal(false);
  };

  return (
    <div>
      <div className="page-header animate-fade-in-up">
        <h1>Contribution Management</h1>
        <p>Manage member contributions and configure contribution types.</p>
      </div>

      {/* Main Tabs */}
      <div
        className="tab-container animate-fade-in-up stagger-1"
        style={{ marginBottom: 'var(--space-xl)' }}
      >
        <button
          className={`tab-btn ${activeTab === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transactions')}
        >
          Transactions
        </button>
        <button
          className={`tab-btn ${activeTab === 'types' ? 'active' : ''}`}
          onClick={() => setActiveTab('types')}
        >
          Contribution Types
        </button>
      </div>

      {/* Main Content */}
      {activeTab === 'transactions' ? (
        <div>
          <div
            className="flex-between animate-fade-in-up stagger-1"
            style={{ marginBottom: 'var(--space-lg)', flexWrap: 'wrap', gap: 'var(--space-sm)' }}
          >
            <div className="tab-container">
              {['all', 'approved', 'pending', 'failed'].map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    setFilter(f);
                    setPage(1);
                  }}
                  className={`tab-btn ${filter === f ? 'active' : ''}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>Loading contributions...</div>
          ) : (
            <div
              className="card animate-fade-in-up stagger-2"
              style={{ overflowX: 'auto', padding: 0 }}
            >
              <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                <tr>
                  <th>Member</th>
                  <th className="hide-on-mobile">Type</th>
                  <th>Amount</th>
                  <th className="hide-on-mobile">Reference</th>
                  <th className="hide-on-mobile">Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contributions.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                      <div style={{ color: 'var(--text-secondary)' }}>
                        No contributions found matching your filters.
                      </div>
                    </td>
                  </tr>
                ) : (
                  contributions.map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>{c.memberName}</td>
                      <td className="hide-on-mobile" style={{ fontSize: 'var(--text-sm)' }}>{c.type}</td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                          {formatCurrency(c.amount, c.currency)}
                        </span>
                      </td>
                      <td className="hide-on-mobile">
                        <code
                          style={{
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-tertiary)',
                            fontSize: 'var(--text-xs)',
                          }}
                        >
                          {c.reference}
                        </code>
                      </td>
                      <td className="hide-on-mobile" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                        {formatDate(c.date)}
                      </td>
                      <td>
                        <span
                          className={`badge ${c.status === 'approved' ? 'badge-green' : c.status === 'pending' ? 'badge-amber' : 'badge-red'}`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {c.status === 'pending' && (
                          <>
                            <button
                              className="btn btn-gold btn-sm"
                              onClick={() => approveContribution(c.id)}
                            >
                              ✓
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => rejectContribution(c.id)}
                            >
                              ✗
                            </button>
                          </>
                        )}
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setSelectedContrib(c)}
                        >
                          Details
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setDeleteTarget(c)}
                          style={{ color: 'var(--soft-red)' }}
                        >
                          <OnlineLogoIcon name="trash-2" size={16} color="var(--soft-red)" />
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
        </div>
      ) : (
        <div className="animate-fade-in">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 'var(--space-lg)',
            }}
          >
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
              Contribution Types
            </h2>
            <button className="btn btn-gold" onClick={() => handleOpenTypeModal()}>
              + New Type
            </button>
          </div>

          <div className="grid grid-3">
            {contributionTypes.map((ct) => (
              <div
                key={ct.id}
                className="glass-card-static"
                style={{ padding: 'var(--space-lg)', position: 'relative' }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 'var(--space-md)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 'var(--radius-lg)',
                      background: `${ct.color}22`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: ct.color,
                    }}
                  >
                    <OnlineLogoIcon name={ct.icon || 'wallet'} size={24} />
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleOpenTypeModal(ct)}
                    >
                      <OnlineLogoIcon name="edit" size={16} />
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setDeleteTypeTarget(ct)}
                      style={{ color: 'var(--soft-red)' }}
                    >
                      <OnlineLogoIcon name="trash-2" size={16} />
                    </button>
                  </div>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 4 }}>
                  {ct.name}
                </h3>
                <p
                  style={{
                    fontSize: 'var(--text-sm)',
                    color: 'var(--text-secondary)',
                    marginBottom: 'var(--space-md)',
                  }}
                >
                  {ct.description}
                </p>

                <div
                  style={{
                    display: 'flex',
                    gap: 8,
                    marginBottom: 'var(--space-md)',
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="badge badge-gold">{ct.category}</span>
                  {ct.recurring && <span className="badge badge-green">Recurring</span>}
                  {!ct.active && <span className="badge badge-red">Inactive</span>}
                </div>

                <div
                  style={{
                    fontSize: 'var(--text-xs)',
                    background: 'var(--bg-tertiary)',
                    padding: '8px',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div
                    style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}
                  >
                    <span style={{ color: 'var(--text-tertiary)' }}>Local (Student/Emp)</span>
                    <span style={{ fontWeight: 600 }}>
                      {ct.localStudent} / {ct.localEmployed} {ct.currency}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-tertiary)' }}>Diaspora (Student/Emp)</span>
                    <span style={{ fontWeight: 600 }}>
                      {ct.diasporaStudent} / {ct.diasporaEmployed} {ct.currency}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {contributionTypes.length === 0 && (
              <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                <p>No contribution types created yet.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <ContributionModal
        selectedContrib={selectedContrib}
        setSelectedContrib={setSelectedContrib}
        approveContribution={approveContribution}
        rejectContribution={rejectContribution}
        deleteTarget={deleteTarget}
        setDeleteTarget={setDeleteTarget}
        handleDelete={handleDelete}
        showTypeModal={showTypeModal}
        setShowTypeModal={setShowTypeModal}
        editTypeId={editTypeId}
        typeFormData={typeFormData}
        setTypeFormData={setTypeFormData}
        handleSaveType={handleSaveType}
        deleteTypeTarget={deleteTypeTarget}
        setDeleteTypeTarget={setDeleteTypeTarget}
        handleDeleteType={handleDeleteType}
      />
    </div>
  );
}

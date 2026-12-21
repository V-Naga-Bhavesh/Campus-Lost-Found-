import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle,
  XCircle,
  Trash2,
  RotateCcw,
  ShieldCheck,
  Clock,
  FileText,
} from 'lucide-react';
import {
  getItems,
  updateItem,
  deleteItem,
  reviewClaimRequest,
  resetStorage,
} from '../services/storage';

export default function AdminDashboard({ currentUser }) {
  const [activeTab, setActiveTab] = useState('claims'); // 'claims' | 'items'
  const [items, setItems] = useState([]);

  const loadData = useCallback(() => {
    setItems(getItems());
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const pendingClaims = items.flatMap((item) =>
    (item.claimRequests || [])
      .filter((req) => req.status === 'pending')
      .map((req) => ({ item, request: req }))
  );

  const totalCount = items.length;
  const resolvedCount = items.filter((i) => i.claimed).length;
  const resolvedRate =
    totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

  const categoryCounts = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});

  const handleReviewClaim = (itemId, requestId, decision) => {
    reviewClaimRequest(itemId, requestId, decision);
    loadData();
  };

  const handleToggleClaimed = (item) => {
    updateItem(item.id, { claimed: !item.claimed });
    loadData();
  };

  const handleDelete = (item) => {
    if (!window.confirm(`Permanently delete "${item.name}"?`)) return;
    deleteItem(item.id);
    loadData();
  };

  const handleResetDemo = () => {
    if (!window.confirm('Reset all items back to the original sample dataset?')) return;
    resetStorage();
    loadData();
  };

  return (
    <section className="page-container">
      <div className="dashboard-banner admin-banner">
        <div>
          <span className="role-pill pill-admin">
            <ShieldCheck size={14} /> Admin Console
          </span>
          <h1>{currentUser.name}</h1>
          <p>{currentUser.email}</p>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleResetDemo}
          >
            <RotateCcw size={15} />
            Reset Demo Data
          </button>
        </div>
      </div>

      <div className="stats-grid stats-grid-4">
        <div className="stat-card">
          <span className="stat-label">Total Reports</span>
          <strong className="stat-value">{totalCount}</strong>
        </div>
        <div className="stat-card stat-pending">
          <span className="stat-label">Pending Claims</span>
          <strong className="stat-value">{pendingClaims.length}</strong>
        </div>
        <div className="stat-card stat-found">
          <span className="stat-label">Resolved Items</span>
          <strong className="stat-value">{resolvedCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Resolved Rate</span>
          <strong className="stat-value">{resolvedRate}%</strong>
        </div>
      </div>

      <div className="analytics-strip">
        <strong>Reports by Category:</strong>
        <div className="category-pills">
          {Object.entries(categoryCounts).map(([cat, count]) => (
            <span key={cat} className="cat-pill">
              {cat}: <strong>{count}</strong>
            </span>
          ))}
        </div>
      </div>

      <div className="panel-tabs">
        <button
          type="button"
          className={`panel-tab ${activeTab === 'claims' ? 'active' : ''}`}
          onClick={() => setActiveTab('claims')}
        >
          <Clock size={16} />
          Pending Claims ({pendingClaims.length})
        </button>
        <button
          type="button"
          className={`panel-tab ${activeTab === 'items' ? 'active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          <FileText size={16} />
          Manage All Items ({totalCount})
        </button>
      </div>

      {activeTab === 'claims' ? (
        pendingClaims.length === 0 ? (
          <div className="empty-state">
            <CheckCircle size={42} />
            <h2>All caught up!</h2>
            <p>There are no pending student claim requests waiting for review.</p>
          </div>
        ) : (
          <div className="manage-list">
            {pendingClaims.map(({ item, request }) => (
              <div key={request.id} className="manage-card">
                <div className="manage-card-main">
                  <div className="badge-group">
                    <span className="badge badge-status-pending">Pending Claim</span>
                    <span className="item-category">{item.category}</span>
                  </div>
                  <h3>{item.name}</h3>
                  <p className="manage-meta">
                    Claimant: <strong>{request.studentName}</strong> ({request.studentEmail}) ·{' '}
                    {new Date(request.createdAt).toLocaleString()}
                  </p>
                  <p className="proof-box">
                    <strong>Proof submitted:</strong> {request.proof}
                  </p>
                </div>
                <div className="manage-card-actions">
                  <Link to={`/items/${item.id}`} className="btn btn-outline btn-sm">
                    View Item
                  </Link>
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() => handleReviewClaim(item.id, request.id, 'approved')}
                  >
                    <CheckCircle size={14} />
                    Approve &amp; Close
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleReviewClaim(item.id, request.id, 'rejected')}
                  >
                    <XCircle size={14} />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="manage-list">
          {items.map((item) => (
            <div key={item.id} className="manage-card">
              <div className="manage-card-main">
                <div className="badge-group">
                  <span className={`badge ${item.status === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                    {item.status}
                  </span>
                  {item.claimed && <span className="badge badge-claimed">Resolved</span>}
                  <span className="item-category">{item.category}</span>
                </div>
                <h3>{item.name}</h3>
                <p className="manage-meta">
                  {item.location} · {item.date} · By: {item.reportedBy || item.contact}
                </p>
              </div>
              <div className="manage-card-actions">
                <Link to={`/items/${item.id}`} className="btn btn-outline btn-sm">
                  View
                </Link>
                <button
                  type="button"
                  className={`btn btn-sm ${item.claimed ? 'btn-secondary' : 'btn-success'}`}
                  onClick={() => handleToggleClaimed(item)}
                >
                  <CheckCircle size={14} />
                  {item.claimed ? 'Reopen' : 'Mark Resolved'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
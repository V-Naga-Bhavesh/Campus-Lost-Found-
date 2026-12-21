import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  Pencil,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  FileText,
  X,
  Save,
} from 'lucide-react';
import { CATEGORIES } from '../data/sampleItems';
import {
  getItems,
  updateItem,
  deleteItem,
  getClaimRequestsByStudent,
} from '../services/storage';
import { validateItemForm } from '../utils/validation';

export default function StudentDashboard({ currentUser }) {
  const [activeTab, setActiveTab] = useState('reports'); // 'reports' | 'claims'
  const [myItems, setMyItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editErrors, setEditErrors] = useState({});

  const loadData = useCallback(() => {
    const email = currentUser.email.toLowerCase();
    const allItems = getItems();
    setMyItems(
      allItems.filter((item) => (item.reportedBy || '').toLowerCase() === email)
    );
    setMyClaims(getClaimRequestsByStudent(email));
  }, [currentUser.email]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditForm({
      name: item.name,
      category: item.category,
      description: item.description,
      location: item.location,
      date: item.date,
      contact: item.contact,
    });
    setEditErrors({});
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm(null);
    setEditErrors({});
  };

  const handleEditSave = (id) => {
    const validationErrors = validateItemForm(editForm);
    if (Object.keys(validationErrors).length > 0) {
      setEditErrors(validationErrors);
      return;
    }

    updateItem(id, {
      name: editForm.name.trim(),
      category: editForm.category,
      description: editForm.description.trim(),
      location: editForm.location.trim(),
      date: editForm.date,
      contact: editForm.contact.trim(),
    });
    cancelEditing();
    loadData();
  };

  const handleDelete = (item) => {
    if (!window.confirm(`Delete your report "${item.name}"?`)) return;
    deleteItem(item.id);
    loadData();
  };

  const handleToggleRecovered = (item) => {
    updateItem(item.id, { claimed: !item.claimed });
    loadData();
  };

  const pendingClaimsCount = myClaims.filter((c) => c.request.status === 'pending').length;
  const approvedClaimsCount = myClaims.filter((c) => c.request.status === 'approved').length;

  return (
    <section className="page-container">
      <div className="dashboard-banner">
        <div>
          <span className="role-pill pill-student">Student Portal</span>
          <h1>Welcome, {currentUser.name}</h1>
          <p>
            {currentUser.rollNumber ? `${currentUser.rollNumber} · ` : ''}
            {currentUser.email}
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/report-lost" className="btn btn-primary btn-sm">
            <PlusCircle size={16} />
            Report Lost
          </Link>
          <Link to="/report-found" className="btn btn-success btn-sm">
            <PlusCircle size={16} />
            Report Found
          </Link>
          <Link to="/browse" className="btn btn-secondary btn-sm">
            <Search size={16} />
            Browse Items
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">My Reports</span>
          <strong className="stat-value">{myItems.length}</strong>
        </div>
        <div className="stat-card stat-pending">
          <span className="stat-label">Pending Claims</span>
          <strong className="stat-value">{pendingClaimsCount}</strong>
        </div>
        <div className="stat-card stat-found">
          <span className="stat-label">Approved Claims</span>
          <strong className="stat-value">{approvedClaimsCount}</strong>
        </div>
      </div>

      <div className="panel-tabs">
        <button
          type="button"
          className={`panel-tab ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <FileText size={16} />
          My Reports ({myItems.length})
        </button>
        <button
          type="button"
          className={`panel-tab ${activeTab === 'claims' ? 'active' : ''}`}
          onClick={() => setActiveTab('claims')}
        >
          <Clock size={16} />
          My Claim Requests ({myClaims.length})
        </button>
      </div>

      {activeTab === 'reports' ? (
        myItems.length === 0 ? (
          <div className="empty-state">
            <FileText size={42} />
            <h2>No reports submitted yet</h2>
            <p>Items you report while logged in will appear here so you can edit or delete them anytime.</p>
            <div className="hero-actions">
              <Link to="/report-lost" className="btn btn-primary btn-sm">Report Lost Item</Link>
              <Link to="/report-found" className="btn btn-success btn-sm">Report Found Item</Link>
            </div>
          </div>
        ) : (
          <div className="manage-list">
            {myItems.map((item) => (
              <div key={item.id} className="manage-card">
                {editingId === item.id && editForm ? (
                  <div className="inline-edit-form">
                    <h3>Editing Report</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Item Name</label>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                          className={editErrors.name ? 'input-error' : ''}
                        />
                        {editErrors.name && <span className="error-text">{editErrors.name}</span>}
                      </div>
                      <div className="form-group">
                        <label>Category</label>
                        <select
                          value={editForm.category}
                          onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Location</label>
                        <input
                          type="text"
                          value={editForm.location}
                          onChange={(e) => setEditForm((p) => ({ ...p, location: e.target.value }))}
                          className={editErrors.location ? 'input-error' : ''}
                        />
                        {editErrors.location && <span className="error-text">{editErrors.location}</span>}
                      </div>
                      <div className="form-group">
                        <label>Date</label>
                        <input
                          type="date"
                          value={editForm.date}
                          onChange={(e) => setEditForm((p) => ({ ...p, date: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        rows="2"
                        value={editForm.description}
                        onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                        className={editErrors.description ? 'input-error' : ''}
                      />
                      {editErrors.description && (
                        <span className="error-text">{editErrors.description}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label>Contact Info</label>
                      <input
                        type="text"
                        value={editForm.contact}
                        onChange={(e) => setEditForm((p) => ({ ...p, contact: e.target.value }))}
                        className={editErrors.contact ? 'input-error' : ''}
                      />
                      {editErrors.contact && <span className="error-text">{editErrors.contact}</span>}
                    </div>

                    <div className="form-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleEditSave(item.id)}
                      >
                        <Save size={15} />
                        Save Changes
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={cancelEditing}
                      >
                        <X size={15} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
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
                        {item.location} · {item.date}
                      </p>
                      <p className="manage-desc">{item.description}</p>
                    </div>
                    <div className="manage-card-actions">
                      <Link to={`/items/${item.id}`} className="btn btn-outline btn-sm">
                        View
                      </Link>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEditing(item)}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      {item.status === 'lost' && (
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => handleToggleRecovered(item)}
                        >
                          <CheckCircle size={14} />
                          {item.claimed ? 'Reopen' : 'Mark Recovered'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )
      ) : myClaims.length === 0 ? (
        <div className="empty-state">
          <Clock size={42} />
          <h2>No claim requests yet</h2>
          <p>Spot something you lost on the Browse page? Open a found item and click Request Claim with proof of ownership.</p>
          <Link to="/browse" className="btn btn-primary btn-sm">Browse Found Items</Link>
        </div>
      ) : (
        <div className="manage-list">
          {myClaims.map(({ item, request }) => (
            <div key={request.id} className="manage-card">
              <div className="manage-card-main">
                <div className="badge-group">
                  <span className={`badge badge-status-${request.status}`}>
                    {request.status === 'pending' && <Clock size={12} />}
                    {request.status === 'approved' && <CheckCircle size={12} />}
                    {request.status === 'rejected' && <XCircle size={12} />}
                    {request.status === 'pending'
                      ? 'Pending Review'
                      : request.status === 'approved'
                      ? 'Approved'
                      : 'Rejected'}
                  </span>
                </div>
                <h3>{item.name}</h3>
                <p className="manage-meta">
                  Found at: {item.location} · Requested{' '}
                  {new Date(request.createdAt).toLocaleString()}
                </p>
                <p className="proof-box">
                  <strong>Your proof:</strong> {request.proof}
                </p>
              </div>
              <div className="manage-card-actions">
                <Link to={`/items/${item.id}`} className="btn btn-outline btn-sm">
                  View Item
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
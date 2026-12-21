import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Tag,
  Mail,
  Copy,
  Check,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Send,
  Trash2,
  LogIn,
} from 'lucide-react';
import {
  getItemById,
  updateItem,
  deleteItem,
  submitClaimRequest,
  reviewClaimRequest,
} from '../services/storage';

export default function ItemDetails({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [item, setItem] = useState(null);
  const [copied, setCopied] = useState(false);
  const [proof, setProof] = useState('');
  const [claimError, setClaimError] = useState('');
  const [showClaimForm, setShowClaimForm] = useState(false);

  useEffect(() => {
    setItem(getItemById(id));
  }, [id]);

  if (!item) {
    return (
      <section className="page-container">
        <div className="empty-state">
          <AlertCircle size={48} />
          <h1>Item Not Found</h1>
          <p>
            We couldn&apos;t find an item with ID <code>{id}</code>. It may have been removed or
            the link might be incorrect.
          </p>
          <Link to="/browse" className="btn btn-primary">
            <ArrowLeft size={16} />
            Back to Browse Items
          </Link>
        </div>
      </section>
    );
  }

  const isLost = item.status === 'lost';
  const isAdmin = currentUser?.role === 'admin';
  const isStudent = currentUser?.role === 'student';
  const isOwner =
    currentUser &&
    item.reportedBy &&
    item.reportedBy.toLowerCase() === currentUser.email.toLowerCase();

  const claimRequests = item.claimRequests || [];
  const myClaim = isStudent
    ? claimRequests.find(
        (req) => req.studentEmail.toLowerCase() === currentUser.email.toLowerCase()
      )
    : null;
  const pendingClaims = claimRequests.filter((req) => req.status === 'pending');

  const handleCopyContact = async () => {
    if (!item.contact) return;
    try {
      await navigator.clipboard.writeText(item.contact);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy contact information:', item.contact);
    }
  };

  const handleToggleClaimed = () => {
    const updated = updateItem(item.id, { claimed: !item.claimed });
    if (updated) setItem(updated);
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    deleteItem(item.id);
    navigate(isAdmin ? '/admin' : isOwner ? '/student' : '/browse');
  };

  const handleClaimSubmit = (e) => {
    e.preventDefault();
    setClaimError('');

    if (proof.trim().length < 8) {
      setClaimError('Please enter at least 8 characters describing proof of ownership.');
      return;
    }

    try {
      const updated = submitClaimRequest(item.id, {
        studentEmail: currentUser.email,
        studentName: currentUser.name,
        proof,
      });
      setItem(updated);
      setProof('');
      setShowClaimForm(false);
    } catch (err) {
      setClaimError(err.message || 'Could not submit claim request.');
    }
  };

  const handleAdminReview = (requestId, decision) => {
    const updated = reviewClaimRequest(item.id, requestId, decision);
    if (updated) setItem(updated);
  };

  return (
    <section className="page-container details-page">
      <Link to="/browse" className="back-link">
        <ArrowLeft size={16} />
        Back to Browse Items
      </Link>

      <article className="details-card">
        <div className="details-header">
          <div className="badge-group">
            <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
              {isLost ? 'Lost' : 'Found'}
            </span>
            {item.claimed && (
              <span className="badge badge-claimed">
                {isLost ? 'Recovered' : 'Returned / Claimed'}
              </span>
            )}
          </div>
          <h1>{item.name}</h1>
        </div>

        <p className="details-description">{item.description}</p>

        <div className="details-meta-grid">
          <div className="meta-box">
            <Tag size={18} />
            <div>
              <span className="meta-label">Category</span>
              <strong>{item.category}</strong>
            </div>
          </div>

          <div className="meta-box">
            <MapPin size={18} />
            <div>
              <span className="meta-label">
                {isLost ? 'Last Seen Location' : 'Found Location'}
              </span>
              <strong>{item.location}</strong>
            </div>
          </div>

          <div className="meta-box">
            <Calendar size={18} />
            <div>
              <span className="meta-label">{isLost ? 'Date Lost' : 'Date Found'}</span>
              <strong>{item.date}</strong>
            </div>
          </div>

          <div className="meta-box">
            <Mail size={18} />
            <div>
              <span className="meta-label">Contact Info</span>
              <strong>{item.contact}</strong>
            </div>
          </div>
        </div>

        <div className="details-actions">
          <button type="button" className="btn btn-primary" onClick={handleCopyContact}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Contact Copied!' : 'Copy Contact Info'}
          </button>

          {(isAdmin || (isOwner && isLost)) && (
            <button
              type="button"
              className={`btn ${item.claimed ? 'btn-secondary' : 'btn-success'}`}
              onClick={handleToggleClaimed}
            >
              <CheckCircle size={16} />
              {item.claimed
                ? 'Reopen Report'
                : isLost
                ? 'Mark as Recovered'
                : 'Mark as Claimed / Returned'}
            </button>
          )}

          {isOwner && isStudent && (
            <Link to="/student" className="btn btn-secondary">
              Manage in My Reports
            </Link>
          )}

          {(isAdmin || isOwner) && (
            <button type="button" className="btn btn-danger" onClick={handleDelete}>
              <Trash2 size={16} />
              Delete Report
            </button>
          )}
        </div>

        {/* Student Claim Request Section (Found items only) */}
        {!isLost && !isOwner && !isAdmin && (
          <div className="claim-section">
            <h2>Claim This Item</h2>

            {!currentUser ? (
              <div className="claim-prompt">
                <p>Log in as a student to submit a claim request with proof of ownership.</p>
                <Link
                  to="/login"
                  state={{ from: location.pathname }}
                  className="btn btn-primary btn-sm"
                >
                  <LogIn size={15} />
                  Student Login to Claim
                </Link>
              </div>
            ) : myClaim ? (
              <div className={`alert claim-status-alert status-${myClaim.status}`}>
                {myClaim.status === 'pending' && <Clock size={18} />}
                {myClaim.status === 'approved' && <CheckCircle size={18} />}
                {myClaim.status === 'rejected' && <XCircle size={18} />}
                <div>
                  <strong>
                    Claim Status:{' '}
                    {myClaim.status === 'pending'
                      ? 'Pending Admin Review'
                      : myClaim.status === 'approved'
                      ? 'Approved! Contact the desk/finder to collect.'
                      : 'Rejected'}
                  </strong>
                  <p className="claim-proof-line">Your proof: {myClaim.proof}</p>
                </div>
              </div>
            ) : item.claimed ? (
              <p className="muted-note">This item has already been claimed and returned.</p>
            ) : !showClaimForm ? (
              <button
                type="button"
                className="btn btn-success"
                onClick={() => setShowClaimForm(true)}
              >
                <Send size={16} />
                Request Claim
              </button>
            ) : (
              <form onSubmit={handleClaimSubmit} className="claim-form">
                <div className="form-group">
                  <label htmlFor="claim-proof">Proof of Ownership *</label>
                  <textarea
                    id="claim-proof"
                    rows="3"
                    value={proof}
                    onChange={(e) => {
                      setProof(e.target.value);
                      if (claimError) setClaimError('');
                    }}
                    placeholder="Describe a unique mark, sticker, serial detail, or contents inside..."
                    className={claimError ? 'input-error' : ''}
                  />
                  {claimError && <span className="error-text">{claimError}</span>}
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-success btn-sm">
                    <Send size={15} />
                    Submit Claim Request
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setShowClaimForm(false);
                      setClaimError('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Admin Review Section */}
        {isAdmin && pendingClaims.length > 0 && (
          <div className="claim-section">
            <h2>Pending Claim Requests ({pendingClaims.length})</h2>
            <div className="manage-list">
              {pendingClaims.map((req) => (
                <div key={req.id} className="manage-card">
                  <div className="manage-card-main">
                    <p className="manage-meta">
                      <strong>{req.studentName}</strong> ({req.studentEmail})
                    </p>
                    <p className="proof-box">
                      <strong>Proof:</strong> {req.proof}
                    </p>
                  </div>
                  <div className="manage-card-actions">
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() => handleAdminReview(req.id, 'approved')}
                    >
                      <CheckCircle size={14} />
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleAdminReview(req.id, 'rejected')}
                    >
                      <XCircle size={14} />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { CATEGORIES } from '../data/sampleItems';
import { saveItem } from '../services/storage';
import { validateItemForm } from '../utils/validation';

const getInitialForm = (currentUser) => ({
  name: '',
  category: '',
  description: '',
  location: '',
  date: new Date().toISOString().split('T')[0],
  contact: currentUser?.email || '',
});

export default function ReportFound({ currentUser }) {
  const [formData, setFormData] = useState(() => getInitialForm(currentUser));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [createdItem, setCreatedItem] = useState(null);

  useEffect(() => {
    if (currentUser?.email) {
      setFormData((prev) =>
        prev.contact ? prev : { ...prev, contact: currentUser.email }
      );
    }
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');

    const validationErrors = validateItemForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const saved = saveItem({
        ...formData,
        status: 'found',
        reportedBy: currentUser?.email || '',
      });
      setCreatedItem(saved);
      setFormData(getInitialForm(currentUser));
      setErrors({});
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong while saving your report.');
    }
  };

  return (
    <section className="page-container form-page">
      <div className="page-header">
        <h1>Report a Found Item</h1>
        <p>Help reunite a found item with its owner by listing where you found it and how to claim it.</p>
      </div>

      {createdItem && (
        <div className="alert alert-success" role="status">
          <CheckCircle size={20} />
          <div>
            <strong>Found item reported!</strong> &quot;{createdItem.name}&quot; is now listed for students to search.
            <div className="alert-actions">
              <Link to={`/items/${createdItem.id}`} className="btn btn-sm btn-primary">
                View Item Details
              </Link>
              {currentUser?.role === 'student' && (
                <Link to="/student" className="btn btn-sm btn-secondary">
                  Manage in My Reports
                </Link>
              )}
              <Link to="/browse" className="btn btn-sm btn-secondary">
                Browse All Items
              </Link>
            </div>
          </div>
        </div>
      )}

      {submitError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={20} />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="report-form" noValidate>
        <div className="form-group">
          <label htmlFor="name">Item Name *</label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Blue Insulated Water Bottle"
            className={errors.name ? 'input-error' : ''}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={errors.category ? 'input-error' : ''}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <span className="error-text">{errors.category}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="date">Date Found *</label>
            <input
              id="date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              className={errors.date ? 'input-error' : ''}
            />
            {errors.date && <span className="error-text">{errors.date}</span>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="location">Found Location *</label>
          <input
            id="location"
            name="location"
            type="text"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g., Cafeteria Near Exit Gate"
            className={errors.location ? 'input-error' : ''}
          />
          {errors.location && <span className="error-text">{errors.location}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe visible characteristics of the found item..."
            className={errors.description ? 'input-error' : ''}
          />
          {errors.description && <span className="error-text">{errors.description}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="contact">Contact Information / Drop-off Point *</label>
          <input
            id="contact"
            name="contact"
            type="text"
            value={formData.contact}
            onChange={handleChange}
            placeholder="Your email, phone, or campus help desk drop-off point"
            className={errors.contact ? 'input-error' : ''}
          />
          {errors.contact && <span className="error-text">{errors.contact}</span>}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Submit Found Item Report
          </button>
          <Link to="/browse" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
}
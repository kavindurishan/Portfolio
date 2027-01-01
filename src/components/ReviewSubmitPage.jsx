import { useState } from 'react';
import BentoTile from './BentoTile';
import { usePortfolio } from '../context/PortfolioContext';

const API_BASE = import.meta.env.VITE_API_URL || '';

function ReviewSubmitPage({ onExit }) {
  const { data } = usePortfolio();
  const profile = data.profile;

  const [form, setForm] = useState({
    clientName: '',
    role: '',
    company: '',
    project: '',
    rating: 0,
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) {
      setError('Please select a star rating.');
      return;
    }
    if (!form.clientName.trim() || !form.message.trim()) {
      setError('Please enter your name and review message.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Unable to submit review right now.');
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Unable to submit review right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="studio-view" style={{ maxWidth: 680, margin: '20px auto 0' }}>
      <BentoTile style={{ padding: '28px 26px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 12 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <img src="/images/krm-logo.png" alt="KRM Logo" className="brand-logo-img" />
            <span className="topbar-brand-divider" aria-hidden="true" />
            <span className="topbar-role-tag">Client Feedback</span>
          </div>
          <button type="button" className="btn btn-sm" onClick={onExit}>
            <i className="fa-solid fa-arrow-left" />
            Portfolio
          </button>
        </div>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '28px 10px' }}>
            <div className="service-card-icon" style={{ margin: '0 auto 14px', width: 52, height: 52, fontSize: '1.3rem' }}>
              <i className="fa-solid fa-circle-check" />
            </div>
            <h1 className="view-title" style={{ marginBottom: 10 }}>
              Thank you for your feedback!
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', maxWidth: 460, margin: '0 auto 22px', lineHeight: 1.65 }}>
              Your review has been received by <strong style={{ color: 'var(--text-primary)' }}>{profile.shortName}</strong> and will appear on the portfolio once published.
            </p>
            <button type="button" className="btn btn-copper" onClick={onExit}>
              View Portfolio
            </button>
          </div>
        ) : (
          <>
            <h1 className="view-title" style={{ marginBottom: 8 }}>
              Share Your Experience
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 22, lineHeight: 1.65 }}>
              Thank you for working with <strong style={{ color: 'var(--text-primary)' }}>{profile.name}</strong>. Please take a quick minute to share a short review about our project together.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Overall Rating *</label>
                <div className="review-star-picker" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`review-star-btn${form.rating >= star ? ' active' : ''}`}
                      onClick={() => setForm({ ...form, rating: star })}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    >
                      <i className="fa-solid fa-star" />
                    </button>
                  ))}
                  <span className="review-star-label">
                    {form.rating > 0 ? `${form.rating} / 5` : 'Select rating'}
                  </span>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="clientName">Your Name *</label>
                  <input
                    id="clientName"
                    type="text"
                    required
                    placeholder="e.g. Kasun Perera"
                    value={form.clientName}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="clientRole">Role / Title</label>
                  <input
                    id="clientRole"
                    type="text"
                    placeholder="e.g. Director, Founder"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="clientCompany">Company / Brand</label>
                  <input
                    id="clientCompany"
                    type="text"
                    placeholder="e.g. Ekvin Construction"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="clientProject">Project Built</label>
                  <input
                    id="clientProject"
                    type="text"
                    placeholder="e.g. Corporate Website"
                    value={form.project}
                    onChange={(e) => setForm({ ...form, project: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="clientMessage">Your Review *</label>
                <textarea
                  id="clientMessage"
                  rows="4"
                  required
                  placeholder="Share 1–3 sentences about the quality, communication, and final result..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              {error && (
                <div className="form-feedback error" style={{ marginBottom: 14, marginTop: 0 }}>
                  <i className="fa-solid fa-circle-exclamation" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-copper"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-paper-plane" />
                    Submit Review
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </BentoTile>
    </div>
  );
}

export default ReviewSubmitPage;

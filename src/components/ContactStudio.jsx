import { useState, useRef, useEffect } from 'react';
import emailjs from '@emailjs/browser';
import BentoTile from './BentoTile';
import { usePortfolio } from '../context/PortfolioContext';

const API_BASE = import.meta.env.VITE_API_URL || '';

const EMAILJS_SERVICE_ID = 'service_ewp981t';
const EMAILJS_TEMPLATE_ID = 'template_a534vxh';
const EMAILJS_PUBLIC_KEY = 'r2h-ELGYTcchwdWL5';

const SERVICES = [
  {
    icon: 'fa-solid fa-building',
    title: 'Corporate & Business Websites',
    description:
      'Modern, fast company websites and project portals tailored for construction firms, agencies, and growing businesses.',
    tags: ['React', 'Responsive UI', 'SEO Ready'],
    inquirySubject: 'Project Inquiry — Corporate Website',
  },
  {
    icon: 'fa-solid fa-bag-shopping',
    title: 'E-Commerce & Brand Platforms',
    description:
      'Clean online storefronts and digital brand experiences with product collections, lookbooks, and smooth mobile shopping.',
    tags: ['TypeScript', 'Tailwind CSS', 'Storefront UX'],
    inquirySubject: 'Project Inquiry — E-Commerce Website',
  },
  {
    icon: 'fa-solid fa-layer-group',
    title: 'Full-Stack Web & Mobile Apps',
    description:
      'End-to-end scalable applications engineered with clean architecture, RESTful APIs, databases, and cross-platform UI.',
    tags: ['Java / Spring Boot', 'Node.js', 'React Native'],
    inquirySubject: 'Project Inquiry — Full-Stack Application',
  },
];

function ContactStudio() {
  const { data } = usePortfolio();
  const profile = data.profile;

  const formRef = useRef();
  const subjectInputRef = useRef();
  const [formData, setFormData] = useState({
    from_name: '',
    from_email: '',
    subject: '',
    message: '',
  });
  const [feedback, setFeedback] = useState({ text: '', type: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewDir, setReviewDir] = useState('next');
  const [reviewsPerView, setReviewsPerView] = useState(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth <= 680) return 1;
    if (window.innerWidth <= 1040) return 2;
    return 3;
  });
  const touchStartXRef = useRef(null);

  useEffect(() => {
    const updatePerView = () => {
      if (window.innerWidth <= 680) setReviewsPerView(1);
      else if (window.innerWidth <= 1040) setReviewsPerView(2);
      else setReviewsPerView(3);
    };
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  const handlePrevReview = () => {
    if (reviews.length <= 1) return;
    setReviewDir('prev');
    setReviewIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNextReview = () => {
    if (reviews.length <= 1) return;
    setReviewDir('next');
    setReviewIndex((prev) => (prev + 1) % reviews.length);
  };

  const handleReviewTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleReviewTouchEnd = (e) => {
    if (touchStartXRef.current === null || reviews.length <= 1) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) handleNextReview();
    else handlePrevReview();
  };

  const visibleReviewCount = Math.min(reviewsPerView, reviews.length);
  const visibleReviews = Array.from({ length: visibleReviewCount }, (_, offset) => {
    const idx = (reviewIndex + offset) % reviews.length;
    return { rev: reviews[idx], idx };
  });

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/reviews`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.ok && Array.isArray(json.reviews)) {
          setReviews(json.reviews);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const showFeedback = (text, type) => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback({ text: '', type: '' }), 5500);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = profile.socials.email;
    }
  };

  const handleServiceInquire = (subjectText) => {
    setFormData((prev) => ({ ...prev, subject: subjectText }));
    subjectInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => subjectInputRef.current?.focus(), 250);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { from_name, from_email, subject, message } = formData;
    if (!from_name.trim() || !from_email.trim() || !subject.trim() || !message.trim()) {
      showFeedback('Please fill in all fields.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from_email)) {
      showFeedback('Please enter a valid email address.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await emailjs.sendForm(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        formRef.current,
        EMAILJS_PUBLIC_KEY
      );
      showFeedback('Message sent! Thank you — I will respond shortly.', 'success');
      setFormData({ from_name: '', from_email: '', subject: '', message: '' });
    } catch (err) {
      console.error('EmailJS error:', err);
      showFeedback('Unable to send right now. Please reach out directly via email.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="studio-view">
      <div className="bento-mosaic">
        {/* DIRECT CHANNELS */}
        <BentoTile className="span-5">
          <span className="tile-kicker">
            <i className="fa-solid fa-paper-plane" />
            Direct Channels
          </span>
          <h1 className="view-title" style={{ marginBottom: 10 }}>
            Let&apos;s connect.
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: 22 }}>
            Open to software engineering internships, collaborative builds, and engineering opportunities.
          </p>

          <div className="snapshot-list" style={{ marginBottom: 20 }}>
            <div className="snapshot-row contact-channel-row" onClick={handleCopy} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleCopy(); } }}>
              <div>
                <span>Email</span>
                <strong>{profile.email}</strong>
              </div>
              <span className="contact-action-pill">
                <i className={copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'} />
                {copied ? 'Copied' : 'Copy'}
              </span>
            </div>

            <a href={`tel:${profile.phoneRaw}`} className="snapshot-row">
              <div>
                <span>Phone</span>
                <strong>{profile.phone}</strong>
              </div>
              <span className="contact-action-pill">
                <i className="fa-solid fa-phone" style={{ fontSize: '0.68rem' }} />
                Call
              </span>
            </a>

            <a
              href={
                profile.socials?.maps?.includes('KRM')
                  ? profile.socials.maps
                  : 'https://www.google.com/maps/search/?api=1&query=KRM+Group,+166/5,+Stanley+Thilakarathna+Mawatha,+Nugegoda,+Sri+Lanka'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="snapshot-row"
            >
              <div>
                <span>Location</span>
                <strong>
                  {profile.location && profile.location !== 'Nugegoda, Sri Lanka'
                    ? profile.location
                    : '166/5, Stanley Thilakarathna Mawatha, Nugegoda, Sri Lanka'}
                </strong>
              </div>
              <span className="contact-action-pill">
                <i className="fa-solid fa-location-dot" style={{ fontSize: '0.7rem' }} />
                Map
              </span>
            </a>
          </div>

          <div className="social-grid-4">
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="social-tile-btn social-github"
            >
              <i className="fa-brands fa-github" />
              <span>GitHub</span>
            </a>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="social-tile-btn social-linkedin"
            >
              <i className="fa-brands fa-linkedin-in" />
              <span>LinkedIn</span>
            </a>
            <a
              href={profile.socials.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="social-tile-btn social-whatsapp"
            >
              <i className="fa-brands fa-whatsapp" />
              <span>WhatsApp</span>
            </a>
            <a
              href={profile.socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="social-tile-btn social-facebook"
            >
              <i className="fa-brands fa-facebook-f" />
              <span>Facebook</span>
            </a>
          </div>
        </BentoTile>

        {/* EMAILJS MESSAGE FORM */}
        <BentoTile className="span-7">
          <span className="tile-kicker">
            <i className="fa-solid fa-envelope-open-text" />
            Send a Message
          </span>
          <h2 className="tile-heading" style={{ marginBottom: 18 }}>
            Drop a note directly to my inbox
          </h2>

          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="from_name">Full Name</label>
                <input
                  id="from_name"
                  name="from_name"
                  type="text"
                  placeholder="Your name"
                  required
                  value={formData.from_name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="from_email">Email Address</label>
                <input
                  id="from_email"
                  name="from_email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={formData.from_email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="subject">Subject</label>
              <input
                ref={subjectInputRef}
                id="subject"
                name="subject"
                type="text"
                placeholder="Internship, project collaboration, or inquiry"
                required
                value={formData.subject}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                rows="5"
                placeholder="Tell me about your team, project, or idea..."
                required
                value={formData.message}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-copper"
              style={{ width: '100%' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-paper-plane" />
                  Send Message
                </>
              )}
            </button>

            {feedback.text && (
              <div className={`form-feedback ${feedback.type}`} role="status">
                <i
                  className={
                    feedback.type === 'success'
                      ? 'fa-solid fa-circle-check'
                      : 'fa-solid fa-circle-exclamation'
                  }
                />
                <span>{feedback.text}</span>
              </div>
            )}
          </form>
        </BentoTile>

        {/* SERVICES / WHAT I CAN BUILD */}
        <BentoTile className="span-12">
          <span className="tile-kicker">
            <i className="fa-solid fa-briefcase" />
            Services &amp; Capabilities
          </span>
          <h2 className="tile-heading" style={{ marginBottom: 18 }}>
            What I Can Build For You
          </h2>

          <div className="services-bento-grid">
            {SERVICES.map((svc) => (
              <div className="service-card" key={svc.title}>
                <div className="service-card-icon">
                  <i className={svc.icon} />
                </div>
                <h3>{svc.title}</h3>
                <p>{svc.description}</p>
                <div className="chip-wrap" style={{ marginBottom: 16 }}>
                  {svc.tags.map((tag) => (
                    <span key={tag} className="chip chip-muted" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                      {tag}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                  onClick={() => handleServiceInquire(svc.inquirySubject)}
                >
                  Inquire Now &rarr;
                </button>
              </div>
            ))}
          </div>
        </BentoTile>

        {/* APPROVED CLIENT TESTIMONIALS */}
        {reviews.length > 0 && (
          <BentoTile className="span-12">
            <div className="reviews-header-row">
              <div>
                <span className="tile-kicker">
                  <i className="fa-solid fa-star" />
                  Client Testimonials
                </span>
                <h2 className="tile-heading" style={{ marginBottom: 0 }}>
                  What Clients Say
                </h2>
              </div>

              {reviews.length > 1 && (
                <div className="reviews-nav-controls">
                  <span className="reviews-counter" aria-live="polite">
                    {String(reviewIndex + 1).padStart(2, '0')} / {String(reviews.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    className="reviews-arrow-btn"
                    onClick={handlePrevReview}
                    aria-label="Previous client review"
                    title="Previous review"
                  >
                    <i className="fa-solid fa-arrow-left" />
                  </button>
                  <button
                    type="button"
                    className="reviews-arrow-btn"
                    onClick={handleNextReview}
                    aria-label="Next client review"
                    title="Next review"
                  >
                    <i className="fa-solid fa-arrow-right" />
                  </button>
                </div>
              )}
            </div>

            <div
              key={`${reviewIndex}-${visibleReviewCount}`}
              className={`reviews-bento-grid reviews-cols-${visibleReviewCount} review-anim-${reviewDir}`}
              onTouchStart={handleReviewTouchStart}
              onTouchEnd={handleReviewTouchEnd}
            >
              {visibleReviews.map(({ rev, idx }) => {
                const initials = (rev.clientName || 'C')
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() || '')
                  .join('');

                return (
                  <div className="review-card" key={`${rev._id || rev.clientName}-${idx}`}>
                    <div className="review-card-top">
                      <div className="review-card-stars" aria-label={`${rev.rating || 5} out of 5 stars`}>
                        {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                          <i key={i} className="fa-solid fa-star" />
                        ))}
                      </div>
                      <i className="fa-solid fa-quote-right review-quote-mark" aria-hidden="true" />
                    </div>

                    <p className="review-card-quote">&ldquo;{rev.message}&rdquo;</p>

                    <div className="review-card-author">
                      <span className="review-avatar" aria-hidden="true">{initials}</span>
                      <div className="review-author-meta">
                        <strong>{rev.clientName}</strong>
                        <span>
                          {[rev.role, rev.company].filter(Boolean).join(' · ') || rev.project || 'Client'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {reviews.length > 1 && (
              <div className="reviews-footer-dots">
                <div className="pager-dots">
                  {reviews.map((rev, idx) => (
                    <button
                      key={rev._id || idx}
                      type="button"
                      className={`pager-dot${reviewIndex === idx ? ' active' : ''}`}
                      onClick={() => {
                        setReviewDir(idx >= reviewIndex ? 'next' : 'prev');
                        setReviewIndex(idx);
                      }}
                      aria-label={`View review ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </BentoTile>
        )}
      </div>
    </div>
  );
}

export default ContactStudio;

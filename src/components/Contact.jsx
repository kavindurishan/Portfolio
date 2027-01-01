import { useState, useRef } from 'react';
import emailjs from '@emailjs/browser';
import { PROFILE } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

const EMAILJS_SERVICE_ID = 'service_ewp981t';
const EMAILJS_TEMPLATE_ID = 'template_a534vxh';
const EMAILJS_PUBLIC_KEY = 'r2h-ELGYTcchwdWL5';

function Contact() {
  const [sectionRef, isVisible] = useScrollReveal();
  const formRef = useRef();
  const [formData, setFormData] = useState({
    from_name: '',
    from_email: '',
    subject: '',
    message: '',
  });
  const [feedback, setFeedback] = useState({ text: '', type: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showFeedback = (text, type) => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback({ text: '', type: '' }), 5500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { from_name, from_email, subject, message } = formData;

    if (!from_name.trim() || !from_email.trim() || !subject.trim() || !message.trim()) {
      showFeedback('Please fill in all fields before sending.', 'error');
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
      showFeedback('Message sent successfully! I will get back to you soon.', 'success');
      setFormData({ from_name: '', from_email: '', subject: '', message: '' });
    } catch (error) {
      console.error('EmailJS Error:', error);
      showFeedback('Something went wrong while sending. Please email me directly instead.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section section-subtle">
      <div
        ref={sectionRef}
        className={`container reveal${isVisible ? ' is-visible' : ''}`}
      >
        <div className="section-header">
          <span className="section-eyebrow">Get In Touch</span>
          <h2 className="section-title">Let&apos;s build something together.</h2>
          <p className="section-subtitle">
            Open to software engineering internships, freelance collaborations, and exciting engineering conversations.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-info-panel">
            <a
              href={PROFILE.socials.gmailCompose}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-channel-card"
            >
              <div className="contact-channel-icon">
                <i className="fa-solid fa-envelope" />
              </div>
              <div className="contact-channel-text">
                <span>Email</span>
                <strong>{PROFILE.email}</strong>
              </div>
            </a>

            <a href={`tel:${PROFILE.phoneRaw}`} className="contact-channel-card">
              <div className="contact-channel-icon">
                <i className="fa-solid fa-phone" />
              </div>
              <div className="contact-channel-text">
                <span>Phone</span>
                <strong>{PROFILE.phone}</strong>
              </div>
            </a>

            <a
              href={PROFILE.socials.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-channel-card"
            >
              <div className="contact-channel-icon">
                <i className="fa-solid fa-location-dot" />
              </div>
              <div className="contact-channel-text">
                <span>Location</span>
                <strong>{PROFILE.fullAddress}</strong>
              </div>
            </a>

            <div className="contact-socials-box">
              <h4>Connect on Social</h4>
              <div className="social-row">
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                >
                  <i className="fa-brands fa-github" /> GitHub
                </a>
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                >
                  <i className="fa-brands fa-linkedin-in" /> LinkedIn
                </a>
                <a
                  href={PROFILE.socials.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                >
                  <i className="fa-brands fa-whatsapp" /> WhatsApp
                </a>
                <a
                  href={PROFILE.socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                >
                  <i className="fa-brands fa-facebook-f" /> Facebook
                </a>
              </div>
            </div>
          </div>

          <div className="contact-form-card">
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
                  id="subject"
                  name="subject"
                  type="text"
                  placeholder="Internship opportunity, project idea, or inquiry"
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
                  placeholder="Tell me a bit about what you're looking to build or discuss..."
                  required
                  value={formData.message}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" />
                    Sending Message...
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
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;

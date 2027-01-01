function StudioTopBar({ activeView, onNavigate }) {
  return (
    <header className="studio-topbar">
      <button
        type="button"
        className="topbar-brand"
        onClick={() => onNavigate('overview')}
        aria-label="Go to Overview"
      >
        <img src="/images/krm-logo.png" alt="KRM Logo" className="brand-logo-img" />
        <span className="topbar-brand-divider" aria-hidden="true" />
        <span className="topbar-role-tag">Software Engineer</span>
      </button>

      {activeView === 'admin' && (
        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onNavigate('overview')}
          >
            <i className="fa-solid fa-eye" />
            <span>View Site</span>
          </button>
        </div>
      )}
    </header>
  );
}

export default StudioTopBar;

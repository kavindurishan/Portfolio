import { usePortfolio } from '../context/PortfolioContext';

const DOCK_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'fa-solid fa-table-cells-large' },
  { id: 'work', label: 'Work', icon: 'fa-solid fa-code' },
  { id: 'journey', label: 'Journey', icon: 'fa-solid fa-compass' },
  { id: 'contact', label: 'Contact', icon: 'fa-solid fa-paper-plane' },
];

function FloatingDock({ activeView, onNavigate }) {
  const { data } = usePortfolio();

  return (
    <nav className="floating-dock-wrap" aria-label="Studio Navigation">
      <div className="floating-dock">
        {DOCK_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`dock-item${activeView === item.id ? ' active' : ''}`}
            onClick={() => onNavigate(item.id)}
            aria-current={activeView === item.id ? 'page' : undefined}
          >
            <i className={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}

        <span className="dock-divider" aria-hidden="true" />

        <a
          href={data.profile.socials.github}
          target="_blank"
          rel="noopener noreferrer"
          className="icon-btn dock-github"
          style={{ borderRadius: '9999px' }}
          aria-label="GitHub"
          title="GitHub Profile"
        >
          <i className="fa-brands fa-github" />
        </a>
      </div>
    </nav>
  );
}

export default FloatingDock;

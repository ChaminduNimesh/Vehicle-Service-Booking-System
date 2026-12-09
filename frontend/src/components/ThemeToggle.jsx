import Icon from './Icon.jsx';
import Tooltip from './Tooltip.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <Tooltip content={dark ? 'Switch to light mode' : 'Switch to dark mode'} placement="bottom">
      <button className="icon-btn theme-toggle" onClick={toggle} aria-label="Toggle dark mode" aria-pressed={dark}>
        <span className={`theme-icon ${dark ? 'is-dark' : ''}`}><Icon name={dark ? 'sun' : 'moon'} /></span>
      </button>
    </Tooltip>
  );
}

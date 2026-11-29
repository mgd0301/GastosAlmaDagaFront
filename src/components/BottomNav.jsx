import styled from 'styled-components';
import { IS_DESKTOP } from '../utils/device';

const Nav = styled.nav`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: #fff;
  box-shadow: ${({ theme }) => theme.shadows.nav};
  display: flex;
  align-items: center;
  justify-content: space-around;
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);
`;

const NavItem = styled.button`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 0;
  color: ${({ $active, theme }) => $active ? theme.colors.primary : theme.colors.textMuted};
  font-size: 10px;
  font-weight: ${({ $active }) => $active ? '700' : '500'};
  letter-spacing: 0.3px;
  transition: color 0.2s;
  position: relative;

  &::after {
    content: '';
    display: ${({ $active }) => $active ? 'block' : 'none'};
    position: absolute;
    bottom: -2px;
    left: 50%;
    transform: translateX(-50%);
    width: 20px;
    height: 3px;
    border-radius: 99px;
    background: ${({ theme }) => theme.colors.primary};
  }
`;

const Icon = styled.span`
  font-size: 22px;
  line-height: 1;
`;

const Shortcut = styled.span`
  opacity: 0.7;
  font-weight: 500;
`;

// shortcut: tecla de atajo (ver SHORTCUTS en App.jsx), solo se muestra en PC
const items = [
  { key: 'list',    icon: '📋', label: 'Gastos',  shortcut: 'F1' },
  { key: 'add',     icon: '➕', label: 'Agregar', shortcut: '+'  },
  { key: 'stats',   icon: '📊', label: 'Stats',   shortcut: 'F2' },
  { key: 'config',  icon: '⚙️', label: 'Config'  },
  { key: 'profile', icon: '👤', label: 'Perfil'  },
];

export default function BottomNav({ active, onChange }) {
  return (
    <Nav>
      {items.map((item) => (
        <NavItem
          key={item.key}
          $active={active === item.key}
          onClick={() => onChange(item.key)}
        >
          <Icon>{item.icon}</Icon>
          <span>
            {item.label}
            {IS_DESKTOP && item.shortcut && <Shortcut> ({item.shortcut})</Shortcut>}
          </span>
        </NavItem>
      ))}
    </Nav>
  );
}

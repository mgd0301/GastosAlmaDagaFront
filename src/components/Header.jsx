import { useState, useEffect } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const spin = keyframes`to { transform: rotate(360deg); }`;
const shrink = keyframes`from { width: 100%; } to { width: 0%; }`;

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 99;
  background: linear-gradient(135deg, #6C63FF, #5A52D5);
  padding: 12px 16px 0;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 12px rgba(108,99,255,0.25);
`;

const BarRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
`;

const Left = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
`;

const OrgName = styled.span`
  font-size: 10px;
  font-weight: 600;
  color: rgba(255,255,255,0.6);
  letter-spacing: 1.2px;
  text-transform: uppercase;
`;

const PageTitle = styled.h2`
  font-size: 20px;
  font-weight: 800;
  color: #fff;
  line-height: 1.2;
`;

const LastUpdated = styled.span`
  font-size: 9px;
  color: rgba(255,255,255,0.45);
  margin-top: 1px;
`;

const Buttons = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`;

const IconBtn = styled.button`
  width: 38px;
  height: 38px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: rgba(255,255,255,0.15);
  color: #fff;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid rgba(255,255,255,0.25);
  transition: background 0.2s;
  &:active { background: rgba(255,255,255,0.28); }
`;

const SpinIcon = styled.span`
  display: inline-block;
  animation: ${({ $spinning }) => $spinning ? css`${spin} 0.7s linear infinite` : 'none'};
`;

const Avatar = styled(IconBtn)`
  font-size: 13px;
  font-weight: 800;
`;

// Barra de progreso del countdown
const ProgressTrack = styled.div`
  height: 2px;
  background: rgba(255,255,255,0.15);
  width: 100%;
`;

const ProgressBar = styled.div`
  height: 2px;
  background: rgba(255,255,255,0.5);
  animation: ${({ $active, $duration }) =>
    $active ? css`${shrink} ${$duration}ms linear forwards` : 'none'};
`;

const titles = {
  list:    'Mis Gastos',
  add:     'Nuevo Gasto',
  stats:   'Estadísticas',
  config:  'Configuración',
  profile: 'Mi Perfil',
};

const POLL_MS = 30_000;

export default function Header({ page }) {
  const { currentUser, logout, refresh, loadingData, lastUpdated } = useApp();
  const [progressKey, setProgressKey] = useState(0);

  // Resetea la barra cada vez que se actualizan los datos
  useEffect(() => {
    if (lastUpdated) setProgressKey(k => k + 1);
  }, [lastUpdated]);

  const updatedLabel = lastUpdated
    ? `Actualizado ${format(lastUpdated, 'HH:mm', { locale: es })} · auto cada 30s`
    : null;

  return (
    <Bar>
      <BarRow>
        <Left>
          {currentUser?.org_nombre && (
            <OrgName>🏢 {currentUser.org_nombre}</OrgName>
          )}
          <PageTitle>{titles[page]}</PageTitle>
          {updatedLabel && <LastUpdated>{updatedLabel}</LastUpdated>}
        </Left>

        <Buttons>
          <IconBtn onClick={refresh} disabled={loadingData} title="Actualizar ahora">
            <SpinIcon $spinning={loadingData}>🔄</SpinIcon>
          </IconBtn>
          <Avatar onClick={logout} title="Cerrar sesión">
            {currentUser?.avatar}
          </Avatar>
        </Buttons>
      </BarRow>

      {/* Barra de progreso: muestra cuánto falta para el próximo auto-refresh */}
      <ProgressTrack>
        <ProgressBar
          key={progressKey}
          $active={!!lastUpdated && !loadingData}
          $duration={POLL_MS}
        />
      </ProgressTrack>
    </Bar>
  );
}

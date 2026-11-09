import styled, { keyframes } from 'styled-components';
import { useApp } from '../context/AppContext';
import { startOfWeek, endOfWeek } from 'date-fns';
import { isInARPeriod } from '../utils/dates';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Page = styled.div`
  padding: 20px 16px 100px;
  max-width: 600px;
  margin: 0 auto;
  animation: ${fadeUp} 0.3s ease;
`;

const AvatarCircle = styled.div`
  width: 88px;
  height: 88px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: linear-gradient(135deg, #6C63FF, #00C896);
  color: #fff;
  font-size: 32px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  box-shadow: 0 8px 24px rgba(108,99,255,0.35);
`;

const Name = styled.h2`
  font-size: 22px;
  font-weight: 800;
  text-align: center;
  color: ${({ theme }) => theme.colors.text};
`;

const Username = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textMuted};
  text-align: center;
  margin-bottom: 28px;
`;

const StatsRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 24px;
`;

const StatCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 18px 16px;
  box-shadow: ${({ theme }) => theme.shadows.card};
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 22px;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 12px;
`;

const InfoCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadows.card};
  margin-bottom: 24px;
`;

const InfoRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  &:last-child { border-bottom: none; }
`;

const InfoLabel = styled.span`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const InfoValue = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const LogoutBtn = styled.button`
  width: 100%;
  padding: 16px;
  border: 2px solid ${({ theme }) => theme.colors.danger};
  border-radius: ${({ theme }) => theme.radii.md};
  color: ${({ theme }) => theme.colors.danger};
  font-size: 15px;
  font-weight: 700;
  transition: background 0.2s;
  &:hover  { background: #fff0f0; }
  &:active { background: #ffe0e0; }
`;

function formatMoney(n) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency', currency: 'ARS', maximumFractionDigits: 0,
  }).format(n);
}

export default function ProfilePage() {
  const { currentUser, expenses, logout } = useApp();

  const myExpenses = expenses.filter((e) => e.codusuario === currentUser.codusuario);

  const now      = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd   = endOfWeek(now, { weekStartsOn: 1 });

  const weekExpenses = myExpenses.filter((e) =>
    isInARPeriod(e.fecha, weekStart, weekEnd)
  );

  const weekTotal = weekExpenses.reduce((s, e) => s + Number(e.importe), 0);
  const totalAll  = myExpenses.reduce((s, e) => s + Number(e.importe), 0);

  return (
    <Page>
      <AvatarCircle>{currentUser.avatar}</AvatarCircle>
      <Name>{currentUser.nombre}</Name>
      <Username>@{currentUser.username}</Username>

      <StatsRow>
        <StatCard>
          <StatValue>{formatMoney(weekTotal)}</StatValue>
          <StatLabel>Esta semana</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{myExpenses.length}</StatValue>
          <StatLabel>Total gastos</StatLabel>
        </StatCard>
      </StatsRow>

      <SectionTitle>Mi cuenta</SectionTitle>
      <InfoCard>
        <InfoRow>
          <InfoLabel>Nombre</InfoLabel>
          <InfoValue>{currentUser.nombre}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Usuario</InfoLabel>
          <InfoValue>@{currentUser.username}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Gastos registrados</InfoLabel>
          <InfoValue>{myExpenses.length}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Total histórico</InfoLabel>
          <InfoValue>{formatMoney(totalAll)}</InfoValue>
        </InfoRow>
      </InfoCard>

      <LogoutBtn onClick={logout}>Cerrar sesión</LogoutBtn>
    </Page>
  );
}

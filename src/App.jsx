import { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { ThemeProvider } from 'styled-components';
import { theme } from './styles/theme';
import { GlobalStyles } from './styles/GlobalStyles';
import { AppProvider, useApp } from './context/AppContext';
import LoginPage from './pages/LoginPage';
import AddExpensePage from './pages/AddExpensePage';
import ExpenseListPage from './pages/ExpenseListPage';
import ProfilePage from './pages/ProfilePage';
import ConfigPage from './pages/ConfigPage';
import StatsPage from './pages/StatsPage';
import BottomNav from './components/BottomNav';
import Header from './components/Header';

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const LoadingWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #6C63FF, #5A52D5);
  gap: 20px;
`;

const Spinner = styled.div`
  width: 44px;
  height: 44px;
  border: 4px solid rgba(255,255,255,0.25);
  border-top-color: #fff;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`;

const LoadingText = styled.p`
  color: rgba(255,255,255,0.85);
  font-size: 15px;
  font-weight: 600;
`;

const ErrorBanner = styled.div`
  background: ${({ theme }) => theme.colors.danger};
  color: #fff;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const RetryBtn = styled.button`
  background: rgba(255,255,255,0.25);
  border: 1px solid rgba(255,255,255,0.4);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.full};
  flex-shrink: 0;
`;

function AppContent() {
  const { currentUser, loading, error, loadingData, refresh } = useApp();
  const [page, setPage] = useState('list');

  if (loading) {
    return (
      <LoadingWrapper>
        <Spinner />
        <LoadingText>Cargando...</LoadingText>
      </LoadingWrapper>
    );
  }

  if (!currentUser) return <LoginPage />;

  return (
    <>
      <Header page={page} />
      {error && (
        <ErrorBanner>
          <span>⚠️ {error}</span>
          <RetryBtn onClick={refresh} disabled={loadingData}>
            {loadingData ? 'Reintentando…' : 'Reintentar'}
          </RetryBtn>
        </ErrorBanner>
      )}
      {page === 'list'    && <ExpenseListPage />}
      {page === 'add'     && <AddExpensePage />}
      {page === 'stats'   && <StatsPage />}
      {page === 'config'  && <ConfigPage />}
      {page === 'profile' && <ProfilePage />}
      <BottomNav active={page} onChange={setPage} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ThemeProvider>
  );
}

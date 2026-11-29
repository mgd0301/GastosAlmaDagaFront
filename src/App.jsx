import { useState, useEffect, useRef, useCallback } from 'react';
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
import { IS_DESKTOP } from './utils/device';

// Atajos de teclado (solo PC): F1 Gastos, + Agregar, F2 Stats
const SHORTCUTS = { F1: 'list', '+': 'add', F2: 'stats' };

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
  const history = useRef([]);   // pantallas anteriores, para volver con Esc

  const navigate = useCallback((next) => {
    if (page === next) return;
    history.current.push(page);
    setPage(next);
  }, [page]);

  useEffect(() => {
    if (!IS_DESKTOP || !currentUser) return;

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        if (history.current.length === 0) return;
        e.preventDefault();
        setPage(history.current.pop());
        return;
      }

      const target = SHORTCUTS[e.key];
      if (!target || e.ctrlKey || e.altKey || e.metaKey) return;
      // El "+" se puede escribir en la nota: no robarlo mientras se tipea texto
      const el = document.activeElement;
      if (e.key === '+' && (el?.tagName === 'TEXTAREA' || (el?.tagName === 'INPUT' && el.type === 'text'))) return;
      e.preventDefault();
      navigate(target);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentUser, navigate]);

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
      <BottomNav active={page} onChange={navigate} />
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

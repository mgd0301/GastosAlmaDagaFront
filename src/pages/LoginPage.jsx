import { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { useApp } from '../context/AppContext';
import { BASE } from '../services/api';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Wrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #6C63FF 0%, #5A52D5 50%, #00C896 100%);
  padding: 24px;
`;

const Card = styled.div`
  background: #fff;
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 40px 32px 28px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 24px 64px rgba(0,0,0,0.18);
  animation: ${fadeIn} 0.5s ease;
`;

const Logo = styled.div`
  width: 64px;
  height: 64px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: linear-gradient(135deg, #6C63FF, #00C896);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin: 0 auto 20px;
`;

const Title = styled.h1`
  font-size: 26px;
  font-weight: 800;
  text-align: center;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;

const Subtitle = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textMuted};
  text-align: center;
  margin-bottom: 32px;
`;

const Field = styled.div`
  margin-bottom: 16px;
`;

const Label = styled.label`
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const Input = styled.input`
  width: 100%;
  padding: 14px 16px;
  border: 2px solid ${({ $error, theme }) => $error ? theme.colors.danger : theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 16px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.bg};
  transition: border-color 0.2s;
  outline: none;
  &:focus { border-color: ${({ theme }) => theme.colors.primary}; background: #fff; }
`;

const RememberRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
  accent-color: ${({ theme }) => theme.colors.primary};
  cursor: pointer;
`;

const RememberLabel = styled.label`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textMuted};
  cursor: pointer;
`;

const Btn = styled.button`
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #6C63FF, #5A52D5);
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.btn};
  margin-top: 12px;
  transition: opacity 0.2s, transform 0.1s;
  &:active   { transform: scale(0.98); }
  &:hover    { opacity: 0.92; }
  &:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
`;

const ErrorBox = styled.div`
  margin-top: 14px;
  background: #fff5f5;
  border: 1.5px solid ${({ theme }) => theme.colors.danger};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 12px 14px;
`;

const ErrorMsg = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.danger};
  font-weight: 600;
  margin-bottom: 6px;
`;

const ErrorDetail = styled.pre`
  font-size: 11px;
  color: #c0392b;
  white-space: pre-wrap;
  word-break: break-all;
  background: #ffe8e8;
  padding: 8px;
  border-radius: 6px;
  margin-top: 6px;
  max-height: 100px;
  overflow-y: auto;
`;

const ToggleDetail = styled.button`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.danger};
  text-decoration: underline;
  opacity: 0.7;
`;

const ApiUrl = styled.div`
  margin-top: 20px;
  text-align: center;
  font-size: 10px;
  color: rgba(255,255,255,0.55);
  word-break: break-all;
`;

export default function LoginPage() {
  const { login } = useApp();

  const [username,    setUsername]    = useState(() => localStorage.getItem('gastos_saved_user') || '');
  const [password,    setPassword]    = useState(() => localStorage.getItem('gastos_saved_pass') || '');
  const [remember,    setRemember]    = useState(() => !!localStorage.getItem('gastos_saved_user'));
  const [error,       setError]       = useState('');
  const [rawError,    setRawError]    = useState('');
  const [showDetail,  setShowDetail]  = useState(false);
  const [loading,     setLoading]     = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setRawError('');
    setShowDetail(false);
    setLoading(true);

    if (remember) {
      localStorage.setItem('gastos_saved_user', username.trim());
      localStorage.setItem('gastos_saved_pass', password);
    } else {
      localStorage.removeItem('gastos_saved_user');
      localStorage.removeItem('gastos_saved_pass');
    }

    const result = await login(username.trim(), password);
    if (!result.ok) {
      setError(result.error || 'Usuario o contraseña incorrectos');
      setRawError(result.raw || '');
    }
    setLoading(false);
  }

  return (
    <Wrapper>
      <Card>
        <Logo>💸</Logo>
        <Title>GastosApp</Title>
        <Subtitle>Controlá tus gastos fácilmente</Subtitle>

        <form onSubmit={handleSubmit}>
          <Field>
            <Label>Usuario</Label>
            <Input
              type="text"
              placeholder="usuario"
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError(''); }}
              $error={!!error}
              autoCapitalize="none"
              autoComplete="username"
            />
          </Field>
          <Field>
            <Label>Contraseña</Label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              $error={!!error}
              autoComplete="current-password"
            />
          </Field>

          <RememberRow>
            <Checkbox
              type="checkbox"
              id="remember"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <RememberLabel htmlFor="remember">Recordar usuario y contraseña</RememberLabel>
          </RememberRow>

          <Btn type="submit" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar'}
          </Btn>
        </form>

        {error && (
          <ErrorBox>
            <ErrorMsg>⚠️ {error}</ErrorMsg>
            {rawError && (
              <>
                <ToggleDetail onClick={() => setShowDetail((v) => !v)}>
                  {showDetail ? 'Ocultar detalle' : 'Ver detalle del error'}
                </ToggleDetail>
                {showDetail && <ErrorDetail>{rawError}</ErrorDetail>}
              </>
            )}
          </ErrorBox>
        )}
      </Card>

      <ApiUrl>🔗 {BASE}</ApiUrl>
    </Wrapper>
  );
}

import { useState, useRef, useCallback } from 'react';
import { nowAR } from '../utils/dates';
import styled, { keyframes, css } from 'styled-components';
import { useApp } from '../context/AppContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { parseVoiceInput } from '../utils/speechParser';
import { IS_DESKTOP } from '../utils/device';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const ripple = keyframes`
  0%   { transform: scale(1);   opacity: 0.6; }
  100% { transform: scale(2.2); opacity: 0; }
`;

const VoiceBtn = styled.button`
  width: 100%;
  padding: 12px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ $listening }) =>
    $listening
      ? 'linear-gradient(135deg, #FF5B5B, #c0392b)'
      : 'linear-gradient(135deg, #6C63FF, #00C896)'};
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 16px;
  box-shadow: ${({ theme }) => theme.shadows.btn};
  transition: background 0.3s;
  position: relative;
  overflow: hidden;
  &:disabled { opacity: 0.5; }
`;

const RippleCircle = styled.span`
  position: absolute;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(255,255,255,0.35);
  animation: ${({ $active }) => $active ? css`${ripple} 1.2s ease-out infinite` : 'none'};
`;

const MicIcon = styled.span`
  font-size: 22px;
`;

const VoiceResult = styled.div`
  background: ${({ $ok }) => $ok ? 'rgba(0,200,150,0.08)' : 'rgba(255,184,0,0.10)'};
  border: 1.5px solid ${({ $ok }) => $ok ? 'rgba(0,200,150,0.3)' : 'rgba(255,184,0,0.35)'};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 12px 14px;
  margin-bottom: 16px;
  font-size: 13px;
`;

const VoiceTranscript = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-style: italic;
  margin-bottom: 6px;
  font-size: 12px;
`;

const VoiceParsed = styled.div`
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;

const VoiceChip = styled.span`
  background: rgba(108,99,255,0.1);
  color: ${({ theme }) => theme.colors.primary};
  padding: 3px 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 13px;
`;

const Page = styled.div`
  padding: 12px 12px 90px;
  animation: ${fadeUp} 0.3s ease;
  max-width: 600px;
  margin: 0 auto;
`;

const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 14px 14px 10px;
  box-shadow: ${({ theme }) => theme.shadows.card};
`;

const Field = styled.div`
  margin-bottom: 10px;
`;

const Row2 = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 10px;
`;

const Label = styled.label`
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.6px;
  margin-bottom: 5px;
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 12px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.bg};
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%238B8FA8' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 16px center;
  cursor: pointer;
  outline: none;
  transition: border-color 0.2s;

  &:focus    { border-color: ${({ theme }) => theme.colors.primary}; background-color: #fff; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const AmountWrapper = styled.div`
  position: relative;
`;

const Currency = styled.span`
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const AmountInput = styled.input`
  width: 100%;
  padding: 10px 12px 10px 32px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 20px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.bg};
  outline: none;
  transition: border-color 0.2s;

  &:focus       { border-color: ${({ theme }) => theme.colors.primary}; background: #fff; }
  &::placeholder { color: ${({ theme }) => theme.colors.border}; }
`;

const DateInput = styled.input`
  width: 100%;
  padding: 10px 12px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.bg};
  outline: none;
  transition: border-color 0.2s;
  &:focus { border-color: ${({ theme }) => theme.colors.primary}; background: #fff; }
`;

const NoteInput = styled.input`
  width: 100%;
  padding: 14px 16px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.bg};
  outline: none;
  transition: border-color 0.2s;

  &:focus { border-color: ${({ theme }) => theme.colors.primary}; background: #fff; }
`;

const SubmitBtn = styled.button`
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #6C63FF, #00C896);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.btn};
  margin-top: 6px;
  transition: opacity 0.2s, transform 0.1s;
  letter-spacing: 0.3px;

  &:active   { transform: scale(0.98); }
  &:hover    { opacity: 0.92; }
  &:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
`;

const Toast = styled.div`
  position: fixed;
  bottom: 88px;
  left: 50%;
  transform: translateX(-50%);
  background: ${({ theme }) => theme.colors.secondary};
  color: #fff;
  padding: 12px 24px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-weight: 700;
  font-size: 14px;
  box-shadow: 0 8px 24px rgba(0,200,150,0.35);
  z-index: 200;
  animation: ${fadeUp} 0.3s ease;
`;

const ErrorToast = styled(Toast)`
  background: ${({ theme }) => theme.colors.danger};
  box-shadow: 0 8px 24px rgba(255,91,91,0.35);
`;

const OptionalBadge = styled.span`
  font-size: 10px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-weight: 500;
  margin-left: 6px;
  text-transform: none;
  letter-spacing: 0;
`;

export default function AddExpensePage() {
  const { currentUser, users, concepts, subconcepts, addExpense } = useApp();

  const [codconcepto,    setCodconcepto]    = useState('');
  const [codsubconcepto, setCodsubconcepto] = useState('');
  const [importe,        setImporte]        = useState('');
  const [codusuario,     setCodusuario]     = useState(currentUser.codusuario);
  const [nota,           setNota]           = useState('');
  const [fecha,          setFecha]          = useState(nowAR);
  const [saving,         setSaving]         = useState(false);
  const [toast,          setToast]          = useState(null);
  const [voiceResult,    setVoiceResult]    = useState(null); // { transcript, amount, concept, subconcept }
  const importeRef = useRef(null);

  const handleVoiceResult = useCallback((transcript) => {
    const { amount, concept, subconcept } = parseVoiceInput(transcript, concepts, subconcepts);
    setVoiceResult({ transcript, amount, concept, subconcept });

    if (amount)     setImporte(String(amount));
    if (concept)    { setCodconcepto(String(concept.codconcepto)); setCodsubconcepto(''); }
    if (subconcept) setCodsubconcepto(String(subconcept.codsubconcepto));

    // No dar foco: el form ya está lleno, el usuario solo toca Registrar
  }, [concepts, subconcepts]);

  const { listening, transcript: liveTranscript, error: voiceError, supported: voiceSupported, start: startVoice, stop: stopVoice } =
    useSpeechRecognition(handleVoiceResult);

  const filteredSubs = subconcepts.filter(
    (s) => s.codconcepto === Number(codconcepto)
  );

  function handleConceptChange(e) {
    setCodconcepto(e.target.value);
    setCodsubconcepto('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!codconcepto || !importe) return;

    setSaving(true);
    try {
      await addExpense({
        codusuario:     Number(codusuario),
        codconcepto:    Number(codconcepto),
        codsubconcepto: codsubconcepto ? Number(codsubconcepto) : null,
        importe:        parseFloat(importe),
        nota,
        fecha,
      });

      setCodconcepto('');
      setCodsubconcepto('');
      setImporte('');
      setNota('');
      setFecha(nowAR());
      setCodusuario(currentUser.codusuario);
      setVoiceResult(null);
      setToast('ok');
      setTimeout(() => importeRef.current?.focus(), 50);
    } catch {
      setToast('error');
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 2500);
    }
  }

  const isValid = codconcepto && importe && parseFloat(importe) > 0;

  // PC: Enter avanza al siguiente campo habilitado hasta llegar a "Registrar".
  // Si el botón todavía está deshabilitado, vuelve al primer obligatorio vacío.
  function handleFormKeyDown(e) {
    if (!IS_DESKTOP || e.key !== 'Enter' || e.target.type === 'submit') return;
    e.preventDefault();

    const controls = Array.from(e.currentTarget.elements).filter((el) => !el.disabled);
    const next = controls[controls.indexOf(e.target) + 1];
    if (next) {
      next.focus();
    } else if (!isValid) {
      (importe && parseFloat(importe) > 0 ? controls[1] : importeRef.current)?.focus();
    }
  }

  return (
    <Page>
      {voiceSupported && (
        <>
          <VoiceBtn
            type="button"
            $listening={listening}
            onClick={listening ? stopVoice : startVoice}
          >
            <RippleCircle $active={listening} />
            <MicIcon>{listening ? '🔴' : '🎤'}</MicIcon>
            {listening
              ? (liveTranscript || 'Escuchando...')
              : 'Cargar por voz'}
          </VoiceBtn>
          {voiceError && (
            <div style={{ fontSize: 12, color: '#FF5B5B', marginBottom: 10, textAlign: 'center' }}>
              ⚠️ {voiceError}
            </div>
          )}
        </>
      )}

      {voiceResult && (
        <VoiceResult $ok={!!(voiceResult.amount && voiceResult.concept)}>
          <VoiceTranscript>"{voiceResult.transcript}"</VoiceTranscript>
          <VoiceParsed>
            {voiceResult.amount   && <VoiceChip>💰 ${voiceResult.amount.toLocaleString('es-AR')}</VoiceChip>}
            {voiceResult.concept  && <VoiceChip>{voiceResult.concept.icono} {voiceResult.concept.nombre}</VoiceChip>}
            {voiceResult.subconcept && <VoiceChip>↳ {voiceResult.subconcept.nombre}</VoiceChip>}
            {!voiceResult.amount && !voiceResult.concept && <span style={{color:'#FFB800'}}>⚠️ No entendí — completá a mano</span>}
          </VoiceParsed>
        </VoiceResult>
      )}

      <Card>
        <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>

          {/* Importe — campo principal, destacado */}
          <Field>
            <Label>Importe</Label>
            <AmountWrapper>
              <Currency>$</Currency>
              <AmountInput
                ref={importeRef}
                autoFocus={IS_DESKTOP}
                type="number"
                inputMode="decimal"
                placeholder="0"
                value={importe}
                onChange={(e) => setImporte(e.target.value)}
                min="0"
                step="0.01"
              />
            </AmountWrapper>
          </Field>

          {/* Concepto + Subconcepto en fila */}
          <Row2>
            <div>
              <Label>Concepto</Label>
              <Select value={codconcepto} onChange={handleConceptChange}>
                <option value="">— Concepto —</option>
                {concepts.map((c) => (
                  <option key={c.codconcepto} value={c.codconcepto}>{c.icono} {c.nombre}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Subconcepto <OptionalBadge>(opcional)</OptionalBadge></Label>
              <Select
                value={codsubconcepto}
                onChange={(e) => setCodsubconcepto(e.target.value)}
                disabled={!codconcepto || filteredSubs.length === 0}
              >
                <option value="">— Ninguno —</option>
                {filteredSubs.map((s) => (
                  <option key={s.codsubconcepto} value={s.codsubconcepto}>{s.nombre}</option>
                ))}
              </Select>
            </div>
          </Row2>

          {/* Usuario + Fecha en fila */}
          <Row2>
            <div>
              <Label>Usuario</Label>
              <Select value={codusuario} onChange={(e) => setCodusuario(e.target.value)}>
                {users.map((u) => (
                  <option key={u.codusuario} value={u.codusuario}>
                    {u.nombre.split(' ')[0]} {u.codusuario === currentUser.codusuario ? '(vos)' : ''}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Fecha y hora</Label>
              <DateInput
                type="datetime-local"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                max={nowAR()}
              />
            </div>
          </Row2>

          <Field style={{ marginBottom: 8 }}>
            <Label>Nota <OptionalBadge>(opcional)</OptionalBadge></Label>
            <NoteInput
              type="text"
              placeholder="Ej: Compra del mes..."
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              maxLength={120}
            />
          </Field>

          <SubmitBtn type="submit" disabled={!isValid || saving}>
            {saving ? 'Guardando...' : 'Registrar gasto'}
          </SubmitBtn>
        </form>
      </Card>

      {toast === 'ok'    && <Toast>✅ Gasto registrado!</Toast>}
      {toast === 'error' && <ErrorToast>❌ Error al guardar</ErrorToast>}
    </Page>
  );
}

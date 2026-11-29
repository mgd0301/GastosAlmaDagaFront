import { useState, useMemo } from 'react';
import styled, { keyframes } from 'styled-components';
import {
  format,
  startOfWeek, endOfWeek, subWeeks,
  startOfMonth, endOfMonth, subMonths,
} from 'date-fns';
import { isInARPeriod } from '../utils/dates';
import { es } from 'date-fns/locale';
import { useApp } from '../context/AppContext';
import { getReparto } from '../utils/reparto';

const fadeUp = keyframes`from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}`;

const Page = styled.div`
  padding: 16px 16px 100px;
  max-width: 600px;
  margin: 0 auto;
  animation: ${fadeUp} 0.3s ease;
`;

const ModeToggle = styled.div`
  display: flex;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.full};
  padding: 4px;
  margin-bottom: 20px;
  box-shadow: ${({ theme }) => theme.shadows.card};
`;

const ModeBtn = styled.button`
  flex: 1;
  padding: 9px 0;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 13px;
  font-weight: 700;
  transition: all 0.2s;
  background: ${({ $active, theme }) => $active ? theme.colors.primary : 'transparent'};
  color: ${({ $active, theme }) => $active ? '#fff' : theme.colors.textMuted};
  box-shadow: ${({ $active, theme }) => $active ? theme.shadows.btn : 'none'};
`;

const Section = styled.div`
  margin-bottom: 24px;
`;

const SectionTitle = styled.h3`
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 12px;
`;

const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadows.card};
  padding: 16px;
`;

/* ── Gráfico de barras verticales ── */
const TrendChart = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 130px;
  margin-bottom: 8px;
`;

const TrendCol = styled.button`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  height: 100%;
  justify-content: flex-end;
  background: none;
  cursor: pointer;
  padding: 0;
  border-radius: 6px 6px 0 0;
  transition: opacity 0.15s;
  &:active { opacity: 0.75; }
`;

const TrendBar = styled.div`
  width: 100%;
  border-radius: 6px 6px 0 0;
  background: ${({ $selected, $current }) =>
    $selected
      ? 'linear-gradient(to top, #6C63FF, #00C896)'
      : $current
        ? 'linear-gradient(to top, #A8A4F0, #A8EDD9)'
        : '#E4E6F1'};
  height: ${({ $pct }) => Math.max($pct, 3)}%;
  transition: height 0.4s ease, background 0.2s;
  outline: ${({ $selected }) => $selected ? '2px solid #6C63FF' : 'none'};
  outline-offset: 2px;
`;

const TrendLabel = styled.div`
  font-size: 9px;
  font-weight: ${({ $selected }) => $selected ? '800' : '600'};
  color: ${({ $selected, theme }) => $selected ? theme.colors.primary : theme.colors.textMuted};
  text-align: center;
  white-space: nowrap;
`;

const TrendAmount = styled.div`
  font-size: 9px;
  color: ${({ theme }) => theme.colors.textMuted};
  text-align: center;
`;

/* ── Barras horizontales ── */
const HBar = styled.div`
  margin-bottom: 12px;
  &:last-child { margin-bottom: 0; }
`;

const HBarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
`;

const HBarName = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 6px;
`;

const HBarAmount = styled.span`
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const HBarTrack = styled.div`
  width: 100%;
  height: 10px;
  background: ${({ theme }) => theme.colors.surfaceAlt};
  border-radius: 99px;
  overflow: hidden;
`;

const HBarFill = styled.div`
  height: 100%;
  border-radius: 99px;
  background: ${({ $color }) => $color};
  width: ${({ $pct }) => $pct}%;
  transition: width 0.5s ease;
`;

const HBarPct = styled.span`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

/* ── Resumen seleccionado ── */
const TotalCard = styled.div`
  background: linear-gradient(135deg, #6C63FF, #5A52D5);
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 18px 20px;
  margin-bottom: 20px;
  color: #fff;
  box-shadow: ${({ theme }) => theme.shadows.btn};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const TotalLabel = styled.div`
  font-size: 12px;
  font-weight: 600;
  opacity: 0.75;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 4px;
`;

const TotalValue = styled.div`
  font-size: 28px;
  font-weight: 800;
`;

const TotalDiff = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: ${({ $up }) => $up ? '#7DFFD6' : '#FFB3B3'};
  text-align: right;
`;

const TotalDiffLabel = styled.div`
  font-size: 10px;
  opacity: 0.65;
  text-align: right;
`;

const SelectedBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(108,99,255,0.1);
  color: ${({ theme }) => theme.colors.primary};
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: ${({ theme }) => theme.radii.full};
  margin-bottom: 12px;
`;

/* ── Balance entre usuarios ── */
const BalanceMain = styled.div`
  font-size: 15px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 10px;
`;

const BalanceRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  padding: 6px 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textMuted};
`;

const BalanceDiff = styled.span`
  font-weight: 700;
  color: ${({ $pos, theme }) => $pos ? theme.colors.secondary : theme.colors.danger};
`;

const Alert = styled.div`
  display: flex;
  gap: 10px;
  align-items: flex-start;
  background: rgba(108,99,255,0.08);
  border: 1.5px solid rgba(108,99,255,0.25);
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 12px 14px;
  margin-bottom: 20px;
  font-size: 13px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.text};
`;

// El reparto es una referencia, no una regla exacta (puntos de diferencia entre % real y % acordado):
const DESVIO_OK    = 5;   // hasta acá se considera "van bien"
const DESVIO_AVISO = 15;  // desde acá se muestra el aviso arriba

function fmtPct(n) {
  return `${Math.round(n)}%`;
}

// Monto aproximado: redondea a miles (o a cientos si es chico)
function fmtAprox(n) {
  const paso = n >= 10000 ? 1000 : 100;
  return fmt(Math.round(n / paso) * paso);
}

const BudgetDetail = styled.div`
  font-size: 11px;
  color: ${({ $color, theme }) => $color || theme.colors.textMuted};
  margin-top: 4px;
  font-weight: 600;
`;

// Verde hasta 80%, amarillo hasta 100%, rojo si se pasa
function budgetColor(pct) {
  if (pct > 100) return '#FF5B5B';
  if (pct >= 80) return '#FFB800';
  return '#00C896';
}

const USER_COLORS = ['#6C63FF','#DC2626','#16A34A','#EA580C','#06B6D4','#9333EA','#CA8A04'];
const CAT_COLORS  = ['#6C63FF','#00C896','#FFB800','#FF5B5B','#06B6D4','#9333EA','#EA580C','#16A34A'];

function fmt(n) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
}
function fmtK(n) {
  if (n >= 1000000) return `$${(n/1000000).toFixed(1)}M`;
  if (n >= 1000)    return `$${(n/1000).toFixed(0)}K`;
  return `$${Math.round(n)}`;
}

function getPeriods(mode, count = 6) {
  const now = new Date();
  const periods = [];
  for (let i = count - 1; i >= 0; i--) {
    if (mode === 'week') {
      const start = startOfWeek(subWeeks(now, i), { weekStartsOn: 1 });
      const end   = endOfWeek(start, { weekStartsOn: 1 });
      const label = format(start, 'd/M', { locale: es });
      periods.push({ start, end, label, current: i === 0 });
    } else {
      const start = startOfMonth(subMonths(now, i));
      const end   = endOfMonth(start);
      const label = format(start, 'MMM', { locale: es }).replace(/^\w/, c => c.toUpperCase());
      periods.push({ start, end, label, current: i === 0 });
    }
  }
  return periods;
}

export default function StatsPage() {
  const { expenses, users, concepts } = useApp();
  const [mode,        setMode]        = useState('week');
  const [selectedIdx, setSelectedIdx] = useState(5); // por defecto: período actual (último)

  const periods = useMemo(() => getPeriods(mode, 6), [mode]);

  const periodTotals = useMemo(() =>
    periods.map(p => ({
      ...p,
      total: expenses
        .filter(e => isInARPeriod(e.fecha, p.start, p.end))
        .reduce((s, e) => s + Number(e.importe), 0),
    })),
  [periods, expenses]);

  const maxTotal = Math.max(...periodTotals.map(p => p.total), 1);

  const selected  = periodTotals[selectedIdx] ?? periodTotals[periodTotals.length - 1];
  const prevOfSel = periodTotals[selectedIdx - 1];
  const diff = prevOfSel?.total > 0
    ? ((selected.total - prevOfSel.total) / prevOfSel.total) * 100
    : null;

  // Gastos del período seleccionado
  const selExpenses = useMemo(() =>
    expenses.filter(e => isInARPeriod(e.fecha, selected.start, selected.end)),
  [expenses, selected]);

  const byUser = useMemo(() =>
    users
      .map((u, i) => ({
        ...u,
        total: selExpenses.filter(e => e.codusuario === u.codusuario).reduce((s, e) => s + Number(e.importe), 0),
        color: USER_COLORS[i % USER_COLORS.length],
      }))
      .filter(u => u.total > 0)
      .sort((a, b) => b.total - a.total),
  [users, selExpenses]);

  const byCat = useMemo(() =>
    concepts
      .map((c, i) => ({
        ...c,
        total: selExpenses.filter(e => e.codconcepto === c.codconcepto).reduce((s, e) => s + Number(e.importe), 0),
        color: CAT_COLORS[i % CAT_COLORS.length],
      }))
      .filter(c => c.total > 0)
      .sort((a, b) => b.total - a.total),
  [concepts, selExpenses]);

  // Balance según el reparto configurado (o partes iguales)
  const balance = useMemo(() => {
    if (users.length < 2 || selected.total === 0) return null;
    const { custom, pcts } = getReparto(users);
    const rows = users.map(u => {
      const paid   = selExpenses.filter(e => e.codusuario === u.codusuario).reduce((s, e) => s + Number(e.importe), 0);
      const target = pcts.get(u.codusuario);
      const real   = (paid / selected.total) * 100;
      return { ...u, paid, target, real, diff: paid - selected.total * target / 100 };
    }).sort((a, b) => b.diff - a.diff);
    const desvio = Math.max(...rows.map(r => Math.abs(r.real - r.target)));
    return { custom, rows, enRango: desvio <= DESVIO_OK, desbalanceado: desvio >= DESVIO_AVISO };
  }, [users, selExpenses, selected.total]);

  // Presupuesto: solo tiene sentido por mes
  const budgets = useMemo(() => {
    if (mode !== 'month') return [];
    return concepts
      .filter(c => Number(c.presupuesto) > 0)
      .map(c => {
        const spent = selExpenses.filter(e => e.codconcepto === c.codconcepto).reduce((s, e) => s + Number(e.importe), 0);
        const limit = Number(c.presupuesto);
        return { ...c, spent, limit, pct: (spent / limit) * 100 };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [mode, concepts, selExpenses]);

  const maxUser = Math.max(...byUser.map(u => u.total), 1);
  const maxCat  = Math.max(...byCat.map(c => c.total), 1);

  function handleModeChange(m) {
    setMode(m);
    setSelectedIdx(5); // reset a período actual
  }

  // Etiqueta del período seleccionado
  const selectedLabel = selected.current
    ? (mode === 'week' ? 'Esta semana' : 'Este mes')
    : mode === 'week'
      ? `Semana del ${format(selected.start, "d 'de' MMM", { locale: es })}`
      : format(selected.start, "MMMM yyyy", { locale: es }).replace(/^\w/, c => c.toUpperCase());

  return (
    <Page>
      <ModeToggle>
        <ModeBtn $active={mode === 'week'}  onClick={() => handleModeChange('week')}>Por semana</ModeBtn>
        <ModeBtn $active={mode === 'month'} onClick={() => handleModeChange('month')}>Por mes</ModeBtn>
      </ModeToggle>

      {/* Resumen del período seleccionado */}
      <TotalCard>
        <div>
          <TotalLabel>{selectedLabel}</TotalLabel>
          <TotalValue>{fmt(selected.total)}</TotalValue>
        </div>
        {diff !== null && (
          <div>
            <TotalDiff $up={diff > 0}>
              {diff > 0 ? '▲' : '▼'} {Math.abs(diff).toFixed(0)}%
            </TotalDiff>
            <TotalDiffLabel>vs {mode === 'week' ? 'sem.' : 'mes'} anterior</TotalDiffLabel>
          </div>
        )}
      </TotalCard>

      {/* Aviso: alguien se alejó de su porcentaje */}
      {balance?.desbalanceado && (() => {
        const top = balance.rows[0];
        const bottom = balance.rows[balance.rows.length - 1];
        return (
          <Alert>
            <span style={{ fontSize: 20 }}>💡</span>
            <div>
              {selectedLabel}, {top.nombre.split(' ')[0]} viene poniendo el <strong>{fmtPct(top.real)}</strong> de los gastos (lo acordado es {fmtPct(top.target)}).
              {' '}Para equilibrar, {bottom.nombre.split(' ')[0]} podría poner unos <strong>{fmtAprox(top.diff)}</strong>.
            </div>
          </Alert>
        );
      })()}

      {/* Gráfico de tendencia — clickeable */}
      <Section>
        <SectionTitle>
          Últimas {periods.length} {mode === 'week' ? 'semanas' : 'meses'} · tocá una barra
        </SectionTitle>
        <Card>
          <TrendChart>
            {periodTotals.map((p, i) => (
              <TrendCol key={i} onClick={() => setSelectedIdx(i)}>
                <TrendAmount>{p.total > 0 ? fmtK(p.total) : ''}</TrendAmount>
                <TrendBar
                  $pct={(p.total / maxTotal) * 100}
                  $selected={selectedIdx === i}
                  $current={p.current}
                />
              </TrendCol>
            ))}
          </TrendChart>
          <div style={{ display: 'flex', gap: 6 }}>
            {periodTotals.map((p, i) => (
              <TrendLabel key={i} $selected={selectedIdx === i} style={{ flex: 1 }}>
                {p.label}
              </TrendLabel>
            ))}
          </div>
        </Card>
      </Section>

      {/* Indicador del período seleccionado */}
      {!selected.current && (
        <SelectedBadge>
          📅 Viendo: {selectedLabel}
        </SelectedBadge>
      )}

      {/* Balance entre usuarios */}
      {balance && (
        <Section>
          <SectionTitle>Balance · {balance.custom
            ? balance.rows.map(u => `${u.nombre.split(' ')[0]} ${fmtPct(u.target)}`).join(' / ')
            : 'partes iguales'}</SectionTitle>
          <Card>
            <BalanceMain>
              {(() => {
                const bottom = balance.rows[balance.rows.length - 1];
                if (balance.enRango) return '🤝 Van bien, cerca de lo acordado';
                return `⚖️ Para equilibrar, ${bottom.nombre.split(' ')[0]} podría poner unos ${fmtAprox(Math.abs(bottom.diff))}`;
              })()}
            </BalanceMain>
            {balance.rows.map(u => (
              <BalanceRow key={u.codusuario}>
                <span>
                  {u.nombre.split(' ')[0]} puso {fmt(u.paid)} · <strong>{fmtPct(u.real)}</strong> (le toca {fmtPct(u.target)})
                </span>
                <BalanceDiff $pos={u.diff >= 0}>
                  {Math.abs(u.diff) < 1 ? '—' : `${u.diff > 0 ? '+' : '−'}${fmt(Math.abs(u.diff))}`}
                </BalanceDiff>
              </BalanceRow>
            ))}
          </Card>
        </Section>
      )}

      {/* Presupuesto del mes */}
      {budgets.length > 0 && (
        <Section>
          <SectionTitle>Presupuesto del mes</SectionTitle>
          <Card>
            {budgets.map(b => {
              const color = budgetColor(b.pct);
              return (
                <HBar key={b.codconcepto}>
                  <HBarHeader>
                    <HBarName><span>{b.icono || '💰'}</span>{b.nombre}</HBarName>
                    <HBarAmount>{fmt(b.spent)} <HBarPct>/ {fmt(b.limit)}</HBarPct></HBarAmount>
                  </HBarHeader>
                  <HBarTrack>
                    <HBarFill $pct={Math.min(b.pct, 100)} $color={color} />
                  </HBarTrack>
                  <BudgetDetail $color={b.pct >= 80 ? color : undefined}>
                    {b.pct > 100
                      ? `Te pasaste ${fmt(b.spent - b.limit)} (${b.pct.toFixed(0)}%)`
                      : `${b.pct.toFixed(0)}% usado${selected.current ? ` · quedan ${fmt(b.limit - b.spent)}` : ''}`}
                  </BudgetDetail>
                </HBar>
              );
            })}
          </Card>
        </Section>
      )}

      {/* Por usuario */}
      {byUser.length > 0 && (
        <Section>
          <SectionTitle>Por usuario</SectionTitle>
          <Card>
            {byUser.map(u => (
              <HBar key={u.codusuario}>
                <HBarHeader>
                  <HBarName><span>👤</span>{u.nombre.split(' ')[0]}</HBarName>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <HBarPct>{selected.total > 0 ? ((u.total / selected.total) * 100).toFixed(0) : 0}%</HBarPct>
                    <HBarAmount>{fmt(u.total)}</HBarAmount>
                  </div>
                </HBarHeader>
                <HBarTrack>
                  <HBarFill $pct={(u.total / maxUser) * 100} $color={u.color} />
                </HBarTrack>
              </HBar>
            ))}
          </Card>
        </Section>
      )}

      {/* Por categoría */}
      {byCat.length > 0 && (
        <Section>
          <SectionTitle>Por categoría</SectionTitle>
          <Card>
            {byCat.map(c => (
              <HBar key={c.codconcepto}>
                <HBarHeader>
                  <HBarName><span>{c.icono || '💰'}</span>{c.nombre}</HBarName>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <HBarPct>{selected.total > 0 ? ((c.total / selected.total) * 100).toFixed(0) : 0}%</HBarPct>
                    <HBarAmount>{fmt(c.total)}</HBarAmount>
                  </div>
                </HBarHeader>
                <HBarTrack>
                  <HBarFill $pct={(c.total / maxCat) * 100} $color={c.color} />
                </HBarTrack>
              </HBar>
            ))}
          </Card>
        </Section>
      )}

      {selected.total === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#8B8FA8' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
          Sin gastos para {selectedLabel.toLowerCase()}
        </div>
      )}
    </Page>
  );
}

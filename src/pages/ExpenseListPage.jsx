import { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import {
  format,
  startOfWeek, endOfWeek, subWeeks, addWeeks,
  startOfMonth, endOfMonth, subMonths, addMonths,
  isWithinInterval, parseISO,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { useApp } from '../context/AppContext';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { toARDateStr, isInARPeriod } from '../utils/dates';

const spin = keyframes`to { transform: rotate(360deg); }`;
const bounceIn = keyframes`
  0%   { transform: translateX(-50%) scale(0.6); opacity: 0; }
  60%  { transform: translateX(-50%) scale(1.15); opacity: 1; }
  100% { transform: translateX(-50%) scale(1); opacity: 1; }
`;
const pulse = keyframes`
  0%, 100% { box-shadow: 0 4px 20px rgba(108,99,255,0.4); }
  50%       { box-shadow: 0 4px 36px rgba(0,200,150,0.5); }
`;

const PullBand = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 97;
  pointer-events: none;
  overflow: hidden;
  height: ${({ $pullY }) => $pullY + 70}px;
  background: linear-gradient(135deg, #6C63FF, #5A52D5);
  transition: ${({ $state }) => $state === 'idle' ? 'height 0.35s cubic-bezier(0.34,1.56,0.64,1)' : 'none'};
  opacity: ${({ $state }) => $state === 'idle' ? 0 : 1};
`;

const PullCircle = styled.div`
  position: fixed;
  top: ${({ $pullY }) => 62 + $pullY * 0.45}px;
  left: 50%;
  transform: translateX(-50%);
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  box-shadow: 0 4px 20px rgba(108,99,255,0.4);
  pointer-events: none;
  z-index: 98;
  opacity: ${({ $state }) => $state === 'idle' ? 0 : 1};
  transition: ${({ $state }) => $state === 'idle'
    ? 'opacity 0.3s ease, top 0.35s cubic-bezier(0.34,1.56,0.64,1)'
    : 'none'};
  animation: ${({ $state }) => $state === 'ready' ? pulse : 'none'} 0.8s ease infinite,
             ${({ $state }) => $state === 'refreshing' ? bounceIn : 'none'} 0.4s ease forwards;
`;

const SpinnerIcon = styled.span`
  display: inline-block;
  animation: ${({ $spinning }) => $spinning ? spin : 'none'} 0.6s linear infinite;
`;

const PullLabel = styled.div`
  position: fixed;
  top: ${({ $pullY }) => 116 + $pullY * 0.25}px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  font-weight: 700;
  color: rgba(255,255,255,0.9);
  white-space: nowrap;
  pointer-events: none;
  z-index: 98;
  opacity: ${({ $state }) => ($state === 'ready' || $state === 'refreshing') ? 1 : 0};
  transition: opacity 0.2s;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Page = styled.div`
  padding: 16px 16px 100px;
  max-width: 600px;
  margin: 0 auto;
  animation: ${fadeUp} 0.3s ease;
`;

/* ---- View Mode Toggle ---- */
const ModeToggle = styled.div`
  display: flex;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.full};
  padding: 4px;
  margin-bottom: 12px;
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

/* ---- Period Selector ---- */
const PeriodSelector = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 14px 16px;
  margin-bottom: 16px;
  box-shadow: ${({ theme }) => theme.shadows.card};
`;

const NavBtn = styled.button`
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.text};
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  &:active  { background: ${({ theme }) => theme.colors.border}; }
  &:disabled { opacity: 0.3; cursor: not-allowed; }
`;

const PeriodLabel = styled.div`
  text-align: center;
  flex: 1;
`;

const PeriodTitle = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const PeriodRange = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 2px;
`;

/* ---- User Filter ---- */
const FilterRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  overflow-x: auto;
  padding-bottom: 4px;
  -ms-overflow-style: none;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

const FilterChip = styled.button`
  flex-shrink: 0;
  padding: 8px 16px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 13px;
  font-weight: 600;
  background: ${({ $active, theme }) => $active ? theme.colors.primary : theme.colors.surface};
  color: ${({ $active, theme }) => $active ? '#fff' : theme.colors.textMuted};
  box-shadow: ${({ $active, theme }) => $active ? theme.shadows.btn : theme.shadows.card};
  transition: all 0.2s;
`;

/* ---- Summary Card ---- */
const SummaryCard = styled.div`
  background: linear-gradient(135deg, #6C63FF, #5A52D5);
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 20px;
  margin-bottom: 16px;
  color: #fff;
  box-shadow: ${({ theme }) => theme.shadows.btn};
`;

const SummaryTitle = styled.div`
  font-size: 12px;
  font-weight: 600;
  opacity: 0.75;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 6px;
`;

const SummaryTotal = styled.div`
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.5px;
`;

const SummaryBreakdown = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 14px;
  flex-wrap: wrap;
`;

const UserPill = styled.div`
  background: rgba(255,255,255,0.18);
  border-radius: ${({ theme }) => theme.radii.full};
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
`;

/* ---- Expense Items ---- */
const GroupHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 20px 0 10px;
`;

const GroupDate = styled.span`
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
  white-space: nowrap;
`;

const GroupLine = styled.div`
  flex: 1;
  height: 1px;
  background: ${({ theme }) => theme.colors.border};
`;

/* Color por usuario */
const USER_COLORS = [
  'rgba(37, 99, 235, 0.13)',    // azul
  'rgba(220, 38, 38, 0.12)',    // rojo
  'rgba(22, 163, 74, 0.13)',    // verde
  'rgba(234, 88, 12, 0.13)',    // naranja
  'rgba(6, 182, 212, 0.14)',    // celeste
  'rgba(147, 51, 234, 0.12)',   // lila
  'rgba(202, 138, 4, 0.14)',    // amarillo
];

const USER_BORDER = [
  'rgba(37, 99, 235, 0.40)',
  'rgba(220, 38, 38, 0.38)',
  'rgba(22, 163, 74, 0.40)',
  'rgba(234, 88, 12, 0.40)',
  'rgba(6, 182, 212, 0.42)',
  'rgba(147, 51, 234, 0.38)',
  'rgba(202, 138, 4, 0.42)',
];

const USER_ACCENT = [
  '#2563EB',   // azul
  '#DC2626',   // rojo
  '#16A34A',   // verde
  '#EA580C',   // naranja
  '#06B6D4',   // celeste
  '#9333EA',   // lila
  '#CA8A04',   // amarillo
];

const ExpenseCard = styled.div`
  background: ${({ $userIndex }) => USER_COLORS[$userIndex % USER_COLORS.length]};
  border: 1.5px solid ${({ $userIndex }) => USER_BORDER[$userIndex % USER_BORDER.length]};
  border-left: 4px solid ${({ $userIndex }) => USER_ACCENT[$userIndex % USER_ACCENT.length]};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 14px 16px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 14px;
  animation: ${fadeUp} 0.25s ease;
`;

const ConceptIcon = styled.div`
  width: 44px;
  height: 44px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: rgba(255,255,255,0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
`;

const ExpenseInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const ExpenseConcept = styled.div`
  font-size: 15px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ExpenseMeta = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ExpenseRight = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
`;

const Amount = styled.span`
  font-size: 16px;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  transition: background 0.15s;
  &:active { background: rgba(108,99,255,0.1); }
`;

const EditWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
`;

const EditInput = styled.input`
  width: 110px;
  padding: 6px 10px;
  border: 2px solid ${({ theme }) => theme.colors.primary};
  border-radius: 10px;
  font-size: 17px;
  font-weight: 700;
  text-align: right;
  outline: none;
  background: #fff;
`;

const EditBtnRow = styled.div`
  display: flex;
  gap: 10px;
`;

const EditBtn = styled.button`
  min-width: 64px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 700;
  padding: 0 12px;
  background: ${({ $confirm, theme }) => $confirm ? theme.colors.secondary : theme.colors.surfaceAlt};
  color: ${({ $confirm, theme }) => $confirm ? '#fff' : theme.colors.textMuted};
  transition: background 0.15s;
  &:active { opacity: 0.8; }
  &:disabled { opacity: 0.5; }
`;

const DeleteBtn = styled.button`
  color: ${({ theme }) => theme.colors.danger};
  font-size: 16px;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radii.sm};
  line-height: 1;
  transition: background 0.15s;
  &:active { background: rgba(255,91,91,0.1); }
`;

const UserTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  color: ${({ $accent }) => $accent};
  background: rgba(255,255,255,0.75);
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.radii.full};
`;

const Empty = styled.div`
  text-align: center;
  padding: 48px 24px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 15px;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
`;

/* ---- Group header styles ---- */
const GroupCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.lg};
  margin-bottom: 12px;
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadows.card};
`;

const GroupCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px 12px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
  user-select: none;
`;

const GroupAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $bg }) => $bg || 'linear-gradient(135deg,#6C63FF,#00C896)'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
  color: #fff;
  font-weight: 800;
`;

const GroupCardInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const GroupCardName = styled.div`
  font-size: 15px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const GroupCardMeta = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const GroupCardTotal = styled.div`
  font-size: 16px;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.text};
`;

const GroupChevron = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: transform 0.2s;
  transform: ${({ $open }) => $open ? 'rotate(90deg)' : 'rotate(0)'};
`;

/* ---- Grouping chips ---- */
const GroupRow = styled.div`
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
  align-items: center;
`;

const GroupLabel = styled.span`
  font-size: 11px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  flex-shrink: 0;
`;

const GroupChip = styled.button`
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 12px;
  font-weight: 700;
  background: ${({ $active, theme }) => $active ? theme.colors.primary : theme.colors.surface};
  color: ${({ $active, theme }) => $active ? '#fff' : theme.colors.textMuted};
  box-shadow: ${({ $active, theme }) => $active ? theme.shadows.btn : theme.shadows.card};
  transition: all 0.2s;
  flex-shrink: 0;
`;

const USER_BG = [
  'linear-gradient(135deg,#2563EB,#1D4ED8)',
  'linear-gradient(135deg,#DC2626,#B91C1C)',
  'linear-gradient(135deg,#16A34A,#15803D)',
  'linear-gradient(135deg,#EA580C,#C2410C)',
  'linear-gradient(135deg,#06B6D4,#0891B2)',
  'linear-gradient(135deg,#9333EA,#7E22CE)',
  'linear-gradient(135deg,#CA8A04,#A16207)',
];

const conceptIcons = {
  1: '🛒', 2: '🚗', 3: '🏥', 4: '🎬', 5: '🏠', 6: '👕', 7: '📚', 8: '💰',
};

function formatMoney(n) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency', currency: 'ARS', maximumFractionDigits: 0,
  }).format(n);
}

function groupByDate(expenses) {
  const groups = {};
  expenses.forEach((e) => {
    const key = toARDateStr(e.fecha); // agrupa por fecha Argentina
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  });
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
}

function groupByConcept(expenses, concepts) {
  const map = {};
  expenses.forEach((e) => {
    const key = e.codconcepto;
    if (!map[key]) map[key] = [];
    map[key].push(e);
  });
  return Object.entries(map)
    .map(([key, items]) => {
      const c = concepts.find(x => x.codconcepto === Number(key));
      return { key, label: c?.nombre || 'Otros', icon: c?.icono || '💰', items };
    })
    .sort((a, b) =>
      b.items.reduce((s, e) => s + Number(e.importe), 0) -
      a.items.reduce((s, e) => s + Number(e.importe), 0)
    );
}

function groupByUser(expenses, users) {
  const map = {};
  expenses.forEach((e) => {
    const key = e.codusuario;
    if (!map[key]) map[key] = [];
    map[key].push(e);
  });
  return Object.entries(map)
    .map(([key, items]) => {
      const u = users.find(x => x.codusuario === Number(key));
      return { key, label: u?.nombre || 'Usuario', avatar: u?.avatar || '?', items };
    })
    .sort((a, b) =>
      b.items.reduce((s, e) => s + Number(e.importe), 0) -
      a.items.reduce((s, e) => s + Number(e.importe), 0)
    );
}

export default function ExpenseListPage() {
  const { expenses, deleteExpense, updateImporte, users, concepts, subconcepts, refresh, loadingData } = useApp();

  const { state: pullState, pullY } = usePullToRefresh(refresh);

  const [mode,       setMode]       = useState('week');
  const [offset,     setOffset]     = useState(0);
  const [filterUser, setFilterUser] = useState('all');
  const [groupBy,    setGroupBy]    = useState('date');   // 'date' | 'concept' | 'user'
  const [openGroups, setOpenGroups] = useState({});       // grupos colapsados
  const [confirmId,  setConfirmId]  = useState(null);
  const [editId,     setEditId]     = useState(null);
  const [editValue,  setEditValue]  = useState('');
  const [saving,     setSaving]     = useState(false);
  const [editError,  setEditError]  = useState(null);

  function toggleGroup(key) {
    setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }));
  }

  function isGroupOpen(key) {
    return openGroups[key] !== false; // abierto por defecto
  }

  const now = new Date();

  // Compute period boundaries
  let periodStart, periodEnd, periodTitle, periodRange;
  if (mode === 'week') {
    periodStart = startOfWeek(subWeeks(now, offset), { weekStartsOn: 1 });
    periodEnd   = endOfWeek(periodStart, { weekStartsOn: 1 });
    periodTitle = offset === 0 ? 'Esta semana'
                : offset === 1 ? 'Semana pasada'
                : `Hace ${offset} semanas`;
    periodRange = `${format(periodStart, "d MMM", { locale: es })} – ${format(periodEnd, "d MMM yyyy", { locale: es })}`;
  } else {
    periodStart = startOfMonth(subMonths(now, offset));
    periodEnd   = endOfMonth(periodStart);
    periodTitle = offset === 0 ? 'Este mes'
                : offset === 1 ? 'Mes pasado'
                : format(periodStart, "MMMM yyyy", { locale: es }).replace(/^\w/, (c) => c.toUpperCase());
    periodRange = `${format(periodStart, "d MMM", { locale: es })} – ${format(periodEnd, "d MMM yyyy", { locale: es })}`;
  }

  const periodExpenses = expenses.filter((e) =>
    isInARPeriod(e.fecha, periodStart, periodEnd)
  );

  const displayed = filterUser === 'all'
    ? periodExpenses
    : periodExpenses.filter((e) => e.codusuario === Number(filterUser));

  const totalDisplayed = displayed.reduce((s, e) => s + Number(e.importe), 0);
  const totalPeriod    = periodExpenses.reduce((s, e) => s + Number(e.importe), 0);

  const perUser = users.map((u) => ({
    ...u,
    total: periodExpenses.filter((e) => e.codusuario === u.codusuario).reduce((s, e) => s + Number(e.importe), 0),
  })).filter((u) => u.total > 0);

  const grouped        = groupByDate(displayed);
  const groupedConcept = groupByConcept(displayed, concepts);
  const groupedUser    = groupByUser(displayed, users);

  const userIndexMap = Object.fromEntries(users.map((u, i) => [u.codusuario, i]));

  function handleDelete(id) {
    if (editId) return;  // no borrar mientras se edita
    if (confirmId === id) {
      deleteExpense(id);
      setConfirmId(null);
    } else {
      setConfirmId(id);
      setTimeout(() => setConfirmId(null), 3000);
    }
  }

  function startEdit(expense) {
    setEditId(expense.codgasto);
    setEditValue(String(Number(expense.importe)));
    setConfirmId(null);
  }

  async function confirmEdit(codgasto) {
    const val = parseFloat(editValue);
    if (!val || val <= 0) { cancelEdit(); return; }
    setSaving(true);
    setEditError(null);
    try {
      await updateImporte(codgasto, val);
      setEditId(null);
    } catch (err) {
      setEditError(err.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  }

  function cancelEdit() {
    setEditId(null);
    setEditValue('');
    setEditError(null);
  }

  function handleModeChange(newMode) {
    setMode(newMode);
    setOffset(0);
  }

  function renderExpenseCard(expense, insideGroup = false) {
    const concept   = concepts.find(c => c.codconcepto === expense.codconcepto);
    const subcat    = subconcepts.find(s => s.codsubconcepto === expense.codsubconcepto);
    const user      = users.find(u => u.codusuario === expense.codusuario);
    const isConfirm = confirmId === expense.codgasto;
    const uIndex    = userIndexMap[expense.codusuario] ?? 0;

    return (
      <ExpenseCard
        key={expense.codgasto}
        $userIndex={uIndex}
        style={insideGroup ? { borderRadius: 0, marginBottom: 0, borderLeft: 'none', borderRight: 'none', borderBottom: `1px solid #E4E6F1` } : {}}
      >
        <ConceptIcon>{concept?.icono || conceptIcons[expense.codconcepto] || '💰'}</ConceptIcon>
        <ExpenseInfo>
          <ExpenseConcept>{concept?.nombre || expense.concepto || 'Gasto'}</ExpenseConcept>
          <ExpenseMeta>
            {subcat?.nombre ?? expense.subconcepto ?? ''}
            {(subcat || expense.subconcepto) && expense.nota ? ' · ' : ''}
            {expense.nota || ''}
          </ExpenseMeta>
          {(filterUser === 'all' && groupBy !== 'user') && (
            <UserTag style={{ marginTop: 4 }} $accent={USER_ACCENT[uIndex % USER_ACCENT.length]}>
              👤 {(user?.nombre ?? expense.usuario ?? '').split(' ')[0]}
            </UserTag>
          )}
          {groupBy !== 'date' && (
            <span style={{ fontSize: 11, color: '#8B8FA8', marginTop: 2, display: 'block' }}>
              {format(parseISO(expense.fecha), "d MMM", { locale: es })}
            </span>
          )}
        </ExpenseInfo>
        <ExpenseRight>
          {editId === expense.codgasto ? (
            <EditWrapper>
              <EditInput
                type="number"
                inputMode="decimal"
                value={editValue}
                onChange={e => { setEditValue(e.target.value); setEditError(null); }}
                onFocus={e => e.target.select()}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); confirmEdit(expense.codgasto); } if (e.key === 'Escape') { e.stopPropagation(); cancelEdit(); } }}
                autoFocus
                min="0"
              />
              <EditBtnRow>
                <EditBtn $confirm onClick={() => confirmEdit(expense.codgasto)} disabled={saving}>
                  ✅ {saving ? '...' : 'OK'}
                </EditBtn>
                <EditBtn onClick={cancelEdit} disabled={saving}>
                  ✕ Cancelar
                </EditBtn>
              </EditBtnRow>
              {editError && (
                <span style={{ fontSize: 10, color: '#FF5B5B', maxWidth: 160, textAlign: 'right' }}>
                  ⚠️ {editError}
                </span>
              )}
            </EditWrapper>
          ) : (
            <Amount onClick={() => startEdit(expense)} title="Tocar para editar">
              {formatMoney(Number(expense.importe))}
            </Amount>
          )}
          {editId !== expense.codgasto && (
            <DeleteBtn onClick={() => handleDelete(expense.codgasto)}>
              {isConfirm ? '✅' : '🗑️'}
            </DeleteBtn>
          )}
        </ExpenseRight>
      </ExpenseCard>
    );
  }

  return (
    <Page>
      <PullBand $pullY={pullY} $state={pullState} />
      <PullCircle $pullY={pullY} $state={pullState}>
        <SpinnerIcon $spinning={pullState === 'refreshing'}>
          {pullState === 'refreshing' ? '🔄' : pullState === 'ready' ? '✅' : '↓'}
        </SpinnerIcon>
      </PullCircle>
      <PullLabel $pullY={pullY} $state={pullState}>
        {pullState === 'refreshing' ? 'Actualizando...' : 'Soltar para actualizar'}
      </PullLabel>
      {/* View mode toggle */}
      <ModeToggle>
        <ModeBtn $active={mode === 'week'} onClick={() => handleModeChange('week')}>
          Por semana
        </ModeBtn>
        <ModeBtn $active={mode === 'month'} onClick={() => handleModeChange('month')}>
          Por mes
        </ModeBtn>
      </ModeToggle>

      {/* Period navigator */}
      <PeriodSelector>
        <NavBtn onClick={() => setOffset((o) => o + 1)}>‹</NavBtn>
        <PeriodLabel>
          <PeriodTitle>{periodTitle}</PeriodTitle>
          <PeriodRange>{periodRange}</PeriodRange>
        </PeriodLabel>
        <NavBtn onClick={() => setOffset((o) => o - 1)} disabled={offset === 0}>›</NavBtn>
      </PeriodSelector>

      {/* Grouping chips */}
      <GroupRow>
        <GroupLabel>Agrupar:</GroupLabel>
        <GroupChip $active={groupBy === 'date'}    onClick={() => setGroupBy('date')}>📅 Normal</GroupChip>
        <GroupChip $active={groupBy === 'concept'} onClick={() => setGroupBy('concept')}>🏷️ Concepto</GroupChip>
        <GroupChip $active={groupBy === 'user'}    onClick={() => setGroupBy('user')}>👤 Usuario</GroupChip>
      </GroupRow>

      {/* User filter chips */}
      <FilterRow>
        <FilterChip $active={filterUser === 'all'} onClick={() => setFilterUser('all')}>
          Todos
        </FilterChip>
        {users.map((u) => (
          <FilterChip
            key={u.codusuario}
            $active={filterUser === u.codusuario}
            onClick={() => setFilterUser(u.codusuario)}
          >
            {u.nombre.split(' ')[0]}
          </FilterChip>
        ))}
      </FilterRow>

      {/* Summary */}
      {periodExpenses.length > 0 && (
        <SummaryCard>
          <SummaryTitle>
            Total {mode === 'week' ? 'de la semana' : 'del mes'}
          </SummaryTitle>
          <SummaryTotal>
            {formatMoney(filterUser === 'all' ? totalPeriod : totalDisplayed)}
          </SummaryTotal>
          {filterUser === 'all' && perUser.length > 1 && (
            <SummaryBreakdown>
              {perUser.map((u) => (
                <UserPill key={u.codusuario}>
                  {u.nombre.split(' ')[0]}: {formatMoney(u.total)}
                </UserPill>
              ))}
            </SummaryBreakdown>
          )}
        </SummaryCard>
      )}

      {/* List */}
      {displayed.length === 0 ? (
        <Empty>
          <EmptyIcon>📭</EmptyIcon>
          No hay gastos para {mode === 'week' ? 'esta semana' : 'este mes'}
        </Empty>
      ) : groupBy === 'date' ? (
        /* ── Agrupado por fecha ── */
        grouped.map(([dateKey, dayExpenses]) => {
          const dateObj   = parseISO(dateKey);
          const isToday   = dateKey === now.toISOString().slice(0, 10);
          const dateLabel = isToday
            ? 'Hoy'
            : format(dateObj, "EEEE d 'de' MMMM", { locale: es }).replace(/^\w/, c => c.toUpperCase());
          return (
            <div key={dateKey}>
              <GroupHeader>
                <GroupDate>{dateLabel}</GroupDate>
                <GroupLine />
              </GroupHeader>
              {dayExpenses.map(expense => renderExpenseCard(expense))}
            </div>
          );
        })
      ) : groupBy === 'concept' ? (
        /* ── Agrupado por concepto ── */
        groupedConcept.map(({ key, label, icon, items }, gi) => {
          const total = items.reduce((s, e) => s + Number(e.importe), 0);
          const open  = isGroupOpen(`c-${key}`);
          return (
            <GroupCard key={key}>
              <GroupCardHeader onClick={() => toggleGroup(`c-${key}`)}>
                <GroupAvatar $bg={`linear-gradient(135deg,${['#6C63FF','#DC2626','#16A34A','#EA580C','#06B6D4','#9333EA','#CA8A04'][gi%7]},${['#5A52D5','#B91C1C','#15803D','#C2410C','#0891B2','#7E22CE','#A16207'][gi%7]})`}>
                  {icon}
                </GroupAvatar>
                <GroupCardInfo>
                  <GroupCardName>{label}</GroupCardName>
                  <GroupCardMeta>{items.length} gasto{items.length !== 1 ? 's' : ''}</GroupCardMeta>
                </GroupCardInfo>
                <GroupCardTotal>{formatMoney(total)}</GroupCardTotal>
                <GroupChevron $open={open}>›</GroupChevron>
              </GroupCardHeader>
              {open && items.map(expense => renderExpenseCard(expense, true))}
            </GroupCard>
          );
        })
      ) : (
        /* ── Agrupado por usuario ── */
        groupedUser.map(({ key, label, avatar, items }, gi) => {
          const total = items.reduce((s, e) => s + Number(e.importe), 0);
          const open  = isGroupOpen(`u-${key}`);
          return (
            <GroupCard key={key}>
              <GroupCardHeader onClick={() => toggleGroup(`u-${key}`)}>
                <GroupAvatar $bg={USER_BG[gi % USER_BG.length]}>
                  {avatar || label.slice(0, 2).toUpperCase()}
                </GroupAvatar>
                <GroupCardInfo>
                  <GroupCardName>{label}</GroupCardName>
                  <GroupCardMeta>{items.length} gasto{items.length !== 1 ? 's' : ''}</GroupCardMeta>
                </GroupCardInfo>
                <GroupCardTotal>{formatMoney(total)}</GroupCardTotal>
                <GroupChevron $open={open}>›</GroupChevron>
              </GroupCardHeader>
              {open && items.map(expense => renderExpenseCard(expense, true))}
            </GroupCard>
          );
        })
      )}
    </Page>
  );
}

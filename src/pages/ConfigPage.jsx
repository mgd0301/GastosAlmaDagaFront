import { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { useApp } from '../context/AppContext';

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

const Section = styled.div`
  margin-bottom: 28px;
`;

const SectionTitle = styled.h3`
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 10px;
`;

const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadows.card};
  overflow: hidden;
  margin-bottom: 10px;
`;

const TipBanner = styled.div`
  background: linear-gradient(135deg, rgba(108,99,255,0.10), rgba(0,200,150,0.08));
  border: 1.5px solid rgba(108,99,255,0.20);
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 14px 16px;
  margin-bottom: 16px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
`;

const TipText = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 500;
  line-height: 1.5;
`;

/* ---- Concepto row ---- */
const ConceptRow = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  &:last-child { border-bottom: none; }
`;

const ConceptHeader = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  text-align: left;
`;

const ConceptIcon = styled.span`
  font-size: 20px;
  width: 32px;
  text-align: center;
  flex-shrink: 0;
`;

const ConceptName = styled.span`
  flex: 1;
  font-size: 15px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const SubCount = styled.span`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  padding: 3px 8px;
  border-radius: ${({ theme }) => theme.radii.full};
`;

const Chevron = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: transform 0.2s;
  transform: ${({ $open }) => $open ? 'rotate(90deg)' : 'rotate(0deg)'};
`;

const SubList = styled.div`
  background: ${({ theme }) => theme.colors.bg};
  padding: 0 16px 10px 58px;
`;

const SubChip = styled.span`
  display: inline-block;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.full};
  padding: 4px 10px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.text};
  margin: 3px 4px 3px 0;
`;

const AddSubBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${({ theme }) => theme.colors.primary};
  font-size: 12px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: ${({ theme }) => theme.radii.full};
  border: 1.5px dashed ${({ theme }) => theme.colors.primary};
  margin-top: 4px;
  opacity: 0.8;
  &:active { opacity: 1; background: rgba(108,99,255,0.06); }
`;

/* ---- Mini form inline ---- */
const InlineForm = styled.form`
  display: flex;
  gap: 8px;
  margin-top: 8px;
  align-items: center;
`;

const InlineInput = styled.input`
  flex: 1;
  padding: 8px 12px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 14px;
  outline: none;
  &:focus { border-color: ${({ theme }) => theme.colors.primary}; }
`;

const InlineBtn = styled.button`
  padding: 8px 14px;
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  &:disabled { opacity: 0.5; }
`;

/* ---- Add concept form ---- */
const AddCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadows.card};
  padding: 16px;
  margin-top: 10px;
`;

const Label = styled.label`
  font-size: 12px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
  margin-bottom: 8px;
`;

const EmojiGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
`;

const EmojiBtn = styled.button`
  width: 38px;
  height: 38px;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $selected, theme }) => $selected ? theme.colors.primary : theme.colors.surfaceAlt};
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
  &:active { transform: scale(0.92); }
`;

const FullInput = styled.input`
  width: 100%;
  padding: 12px 14px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 15px;
  outline: none;
  margin-bottom: 12px;
  &:focus { border-color: ${({ theme }) => theme.colors.primary}; }
`;

const FullBtn = styled.button`
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #6C63FF, #5A52D5);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.btn};
  &:disabled { opacity: 0.5; }
`;

/* ---- User row ---- */
const UserRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  &:last-child { border-bottom: none; }
`;

const UserAvatar = styled.div`
  width: 38px;
  height: 38px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: linear-gradient(135deg, #6C63FF, #00C896);
  color: #fff;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const UserInfo = styled.div``;
const UserName = styled.div`font-size: 14px; font-weight: 700; color: ${({ theme }) => theme.colors.text};`;
const UserSub  = styled.div`font-size: 12px; color: ${({ theme }) => theme.colors.textMuted};`;

const Toast = styled.div`
  position: fixed;
  bottom: 88px;
  left: 50%;
  transform: translateX(-50%);
  background: ${({ $err, theme }) => $err ? theme.colors.danger : theme.colors.secondary};
  color: #fff;
  padding: 10px 20px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-weight: 700;
  font-size: 13px;
  z-index: 200;
  white-space: nowrap;
`;

const ICONOS = ['🛒','🚗','🏥','🎬','🏠','👕','📚','💰','🍕','☕','✈️','🎮','💊','🐶','🌿','🎵','📱','🏋️','🎓','💻','🛠️','🎁'];

export default function ConfigPage() {
  const { concepts, subconcepts, users, addConcepto, addSubconcepto, addUsuario } = useApp();

  // Conceptos
  const [openConcept,  setOpenConcept]  = useState(null);
  const [subForm,      setSubForm]      = useState({});   // codconcepto → texto
  const [savingSub,    setSavingSub]    = useState(null);
  const [showAddCon,   setShowAddCon]   = useState(false);
  const [newConNombre, setNewConNombre] = useState('');
  const [newConIcono,  setNewConIcono]  = useState('💰');
  const [savingCon,    setSavingCon]    = useState(false);

  // Usuarios
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser,     setNewUser]     = useState({ nombre: '', username: '', password: '', avatar: '' });
  const [savingUser,  setSavingUser]  = useState(false);

  const [toast, setToast] = useState(null);

  function showToast(msg, err = false) {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 2500);
  }

  // ---- Subconcepto inline ----
  async function handleAddSub(e, codconcepto) {
    e.preventDefault();
    const nombre = (subForm[codconcepto] || '').trim();
    if (!nombre) return;
    setSavingSub(codconcepto);
    try {
      await addSubconcepto(codconcepto, { nombre });
      setSubForm((f) => ({ ...f, [codconcepto]: '' }));
      showToast('Subconcepto agregado');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSavingSub(null);
    }
  }

  // ---- Concepto ----
  async function handleAddConcepto(e) {
    e.preventDefault();
    if (!newConNombre.trim()) return;
    setSavingCon(true);
    try {
      await addConcepto({ nombre: newConNombre.trim(), icono: newConIcono });
      setNewConNombre('');
      setNewConIcono('💰');
      setShowAddCon(false);
      showToast('Concepto agregado');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSavingCon(false);
    }
  }

  // ---- Usuario ----
  async function handleAddUsuario(e) {
    e.preventDefault();
    setSavingUser(true);
    try {
      await addUsuario(newUser);
      setNewUser({ nombre: '', username: '', password: '', avatar: '' });
      setShowAddUser(false);
      showToast('Usuario creado');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSavingUser(false);
    }
  }

  return (
    <Page>

      {/* ===== CONCEPTOS ===== */}
      <Section>
        <SectionTitle>Conceptos y subconceptos</SectionTitle>

        <TipBanner>
          <span>💡</span>
          <TipText>
            Recomendamos no crear más de <strong>10 conceptos</strong>. Menos categorías = reportes más claros y fáciles de leer.
          </TipText>
        </TipBanner>

        <Card>
          {concepts.map((c) => {
            const subs  = subconcepts.filter((s) => s.codconcepto === c.codconcepto);
            const isOpen = openConcept === c.codconcepto;
            return (
              <ConceptRow key={c.codconcepto}>
                <ConceptHeader onClick={() => setOpenConcept(isOpen ? null : c.codconcepto)}>
                  <ConceptIcon>{c.icono || '💰'}</ConceptIcon>
                  <ConceptName>{c.nombre}</ConceptName>
                  <SubCount>{subs.length} sub</SubCount>
                  <Chevron $open={isOpen}>›</Chevron>
                </ConceptHeader>

                {isOpen && (
                  <SubList>
                    {subs.map((s) => <SubChip key={s.codsubconcepto}>{s.nombre}</SubChip>)}

                    <InlineForm onSubmit={(e) => handleAddSub(e, c.codconcepto)}>
                      <InlineInput
                        placeholder="Nuevo subconcepto..."
                        value={subForm[c.codconcepto] || ''}
                        onChange={(ev) => setSubForm((f) => ({ ...f, [c.codconcepto]: ev.target.value }))}
                        maxLength={60}
                      />
                      <InlineBtn type="submit" disabled={savingSub === c.codconcepto}>
                        {savingSub === c.codconcepto ? '...' : '+ Agregar'}
                      </InlineBtn>
                    </InlineForm>
                  </SubList>
                )}
              </ConceptRow>
            );
          })}
        </Card>

        {!showAddCon ? (
          <AddSubBtn onClick={() => setShowAddCon(true)}>+ Nuevo concepto</AddSubBtn>
        ) : (
          <AddCard>
            <form onSubmit={handleAddConcepto}>
              <Label>Ícono</Label>
              <EmojiGrid>
                {ICONOS.map((em) => (
                  <EmojiBtn
                    key={em}
                    type="button"
                    $selected={newConIcono === em}
                    onClick={() => setNewConIcono(em)}
                  >
                    {em}
                  </EmojiBtn>
                ))}
              </EmojiGrid>

              <Label>Nombre del concepto</Label>
              <FullInput
                placeholder="Ej: Mascotas"
                value={newConNombre}
                onChange={(e) => setNewConNombre(e.target.value)}
                maxLength={60}
                autoFocus
              />

              <div style={{ display: 'flex', gap: 8 }}>
                <FullBtn type="submit" disabled={!newConNombre.trim() || savingCon}>
                  {savingCon ? 'Guardando...' : 'Guardar concepto'}
                </FullBtn>
                <FullBtn
                  type="button"
                  onClick={() => setShowAddCon(false)}
                  style={{ background: 'transparent', color: '#8B8FA8', boxShadow: 'none', border: '2px solid #E4E6F1' }}
                >
                  Cancelar
                </FullBtn>
              </div>
            </form>
          </AddCard>
        )}
      </Section>

      {/* ===== USUARIOS ===== */}
      <Section>
        <SectionTitle>Usuarios</SectionTitle>

        <Card>
          {users.map((u) => (
            <UserRow key={u.codusuario}>
              <UserAvatar>{u.avatar || u.nombre.slice(0,2).toUpperCase()}</UserAvatar>
              <UserInfo>
                <UserName>{u.nombre}</UserName>
                <UserSub>@{u.username}</UserSub>
              </UserInfo>
            </UserRow>
          ))}
        </Card>

        {!showAddUser ? (
          <AddSubBtn onClick={() => setShowAddUser(true)}>+ Nuevo usuario</AddSubBtn>
        ) : (
          <AddCard>
            <form onSubmit={handleAddUsuario}>
              <Label>Nombre completo</Label>
              <FullInput
                placeholder="Ej: Ana García"
                value={newUser.nombre}
                onChange={(e) => setNewUser((u) => ({ ...u, nombre: e.target.value }))}
                maxLength={100}
                autoFocus
              />
              <Label>Usuario (para login)</Label>
              <FullInput
                placeholder="Ej: ana"
                value={newUser.username}
                onChange={(e) => setNewUser((u) => ({ ...u, username: e.target.value }))}
                maxLength={50}
                autoCapitalize="none"
              />
              <Label>Contraseña</Label>
              <FullInput
                type="password"
                placeholder="Mínimo 4 caracteres"
                value={newUser.password}
                onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))}
              />
              <Label>Avatar (2 letras, opcional)</Label>
              <FullInput
                placeholder="Ej: AG"
                value={newUser.avatar}
                onChange={(e) => setNewUser((u) => ({ ...u, avatar: e.target.value.slice(0,2).toUpperCase() }))}
                maxLength={2}
              />

              <div style={{ display: 'flex', gap: 8 }}>
                <FullBtn
                  type="submit"
                  disabled={!newUser.nombre || !newUser.username || !newUser.password || savingUser}
                >
                  {savingUser ? 'Guardando...' : 'Crear usuario'}
                </FullBtn>
                <FullBtn
                  type="button"
                  onClick={() => setShowAddUser(false)}
                  style={{ background: 'transparent', color: '#8B8FA8', boxShadow: 'none', border: '2px solid #E4E6F1' }}
                >
                  Cancelar
                </FullBtn>
              </div>
            </form>
          </AddCard>
        )}
      </Section>

      {toast && <Toast $err={toast.err}>{toast.err ? '❌' : '✅'} {toast.msg}</Toast>}
    </Page>
  );
}

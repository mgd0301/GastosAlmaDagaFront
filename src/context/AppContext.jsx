import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';
import { format, subMonths } from 'date-fns';

const AppContext = createContext();

function todayStr()       { return format(new Date(), 'yyyy-MM-dd'); }
function sixMonthsAgoStr(){ return format(subMonths(new Date(), 6), 'yyyy-MM-dd'); }

export function AppProvider({ children }) {
  const [currentUser,  setCurrentUser]  = useState(null);
  const [users,        setUsers]        = useState([]);
  const [concepts,     setConcepts]     = useState([]);
  const [subconcepts,  setSubconcepts]  = useState([]);
  const [expenses,     setExpenses]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [loadingData,  setLoadingData]  = useState(false);
  const [lastUpdated,  setLastUpdated]  = useState(null);
  const [error,        setError]        = useState(null);

  // Carga usuarios, conceptos y gastos de los últimos 6 meses
  const loadData = useCallback(async () => {
    loadingRef.current = true;
    setLoadingData(true);
    try {
      const [usuariosRes, conceptosRes, gastosRes] = await Promise.all([
        api.getUsuarios(),
        api.getConceptos(),
        api.getGastos(sixMonthsAgoStr(), todayStr()),
      ]);
      setUsers(usuariosRes);
      setConcepts(conceptosRes.conceptos);
      setSubconcepts(conceptosRes.subconceptos);
      setExpenses(gastosRes);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingData(false);
      loadingRef.current = false;
    }
  }, []);

  const POLL_INTERVAL = 30_000; // 30 segundos
  const loadingRef    = useRef(false);

  // Al montar: restaurar sesión desde localStorage
  useEffect(() => {
    const token    = localStorage.getItem('gastos_token');
    const userJson = localStorage.getItem('gastos_user');
    if (token && userJson) {
      setCurrentUser(JSON.parse(userJson));
      loadData().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [loadData]);

  // Auto-refresh cada 30 segundos cuando hay sesión activa
  useEffect(() => {
    if (!currentUser) return;
    const id = setInterval(() => {
      if (!loadingRef.current) loadData();
    }, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [currentUser, loadData]);

  async function login(username, password) {
    setError(null);
    try {
      const { token, user } = await api.login(username, password);
      localStorage.setItem('gastos_token', token);
      localStorage.setItem('gastos_user', JSON.stringify(user));
      setCurrentUser(user);
      await loadData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message, raw: err.stack || err.message };
    }
  }

  function logout() {
    localStorage.removeItem('gastos_token');
    localStorage.removeItem('gastos_user');
    setCurrentUser(null);
    setUsers([]);
    setConcepts([]);
    setSubconcepts([]);
    setExpenses([]);
    setError(null);
  }

  async function addExpense(data) {
    const nuevo = await api.addGasto(data);
    setExpenses((prev) => [nuevo, ...prev]);
    return nuevo;
  }

  async function deleteExpense(id) {
    await api.deleteGasto(id);
    setExpenses((prev) => prev.filter((e) => e.codgasto !== id));
  }

  async function updateImporte(id, importe) {
    await api.updateImporte(id, importe);
    setExpenses((prev) =>
      prev.map((e) => e.codgasto === id ? { ...e, importe } : e)
    );
  }

  async function addConcepto(data) {
    const nuevo = await api.addConcepto(data);
    setConcepts((prev) => [...prev, nuevo].sort((a, b) => a.nombre.localeCompare(b.nombre)));
    return nuevo;
  }

  async function addSubconcepto(codconcepto, data) {
    const nuevo = await api.addSubconcepto(codconcepto, data);
    setSubconcepts((prev) => [...prev, nuevo]);
    return nuevo;
  }

  async function addUsuario(data) {
    const nuevo = await api.addUsuario(data);
    setUsers((prev) => [...prev, nuevo].sort((a, b) => a.nombre.localeCompare(b.nombre)));
    return nuevo;
  }

  // porcentajes: [{ codusuario, porcentaje }] — [] vuelve a partes iguales
  async function updatePorcentajes(porcentajes) {
    await api.updatePorcentajes(porcentajes);
    const map = new Map(porcentajes.map((p) => [p.codusuario, p.porcentaje]));
    setUsers((prev) => prev.map((u) => ({ ...u, porcentaje: map.get(u.codusuario) ?? null })));
  }

  async function updatePresupuesto(codconcepto, presupuesto) {
    const { presupuesto: valor } = await api.updatePresupuesto(codconcepto, presupuesto);
    setConcepts((prev) =>
      prev.map((c) => c.codconcepto === codconcepto ? { ...c, presupuesto: valor } : c)
    );
  }

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        concepts,
        subconcepts,
        expenses,
        loading,
        loadingData,
        lastUpdated,
        error,
        refresh: loadData,
        login,
        logout,
        addExpense,
        deleteExpense,
        updateImporte,
        addConcepto,
        addSubconcepto,
        addUsuario,
        updatePresupuesto,
        updatePorcentajes,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

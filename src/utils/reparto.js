// Porcentaje de los gastos que le toca a cada usuario.
// Si todos tienen porcentaje cargado y suman 100 se usan esos;
// si no, partes iguales. Devuelve { custom, pcts: Map(codusuario → %) }.
export function getReparto(users) {
  const total = users.reduce((s, u) => s + Number(u.porcentaje ?? NaN), 0);
  const custom = users.length > 0 && Math.abs(total - 100) < 0.01;
  const pcts = new Map(
    users.map((u) => [u.codusuario, custom ? Number(u.porcentaje) : 100 / users.length])
  );
  return { custom, pcts };
}

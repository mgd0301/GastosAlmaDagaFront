export const users = [
  { id: 1, name: 'Matías Dagatti', username: 'matias', password: '1234', avatar: 'MD' },
  { id: 2, name: 'Laura Gómez',    username: 'laura',  password: '1234', avatar: 'LG' },
  { id: 3, name: 'Carlos Ruiz',    username: 'carlos', password: '1234', avatar: 'CR' },
];

export const concepts = [
  { id: 1, name: 'Alimentación' },
  { id: 2, name: 'Transporte' },
  { id: 3, name: 'Salud' },
  { id: 4, name: 'Entretenimiento' },
  { id: 5, name: 'Hogar' },
  { id: 6, name: 'Ropa' },
  { id: 7, name: 'Educación' },
  { id: 8, name: 'Otros' },
];

export const subconcepts = [
  { id: 1,  conceptId: 1, name: 'Supermercado' },
  { id: 2,  conceptId: 1, name: 'Restaurante' },
  { id: 3,  conceptId: 1, name: 'Delivery' },
  { id: 4,  conceptId: 1, name: 'Kiosco' },
  { id: 5,  conceptId: 2, name: 'Nafta' },
  { id: 6,  conceptId: 2, name: 'Colectivo / Subte' },
  { id: 7,  conceptId: 2, name: 'Taxi / Uber' },
  { id: 8,  conceptId: 2, name: 'Peaje' },
  { id: 9,  conceptId: 3, name: 'Farmacia' },
  { id: 10, conceptId: 3, name: 'Médico' },
  { id: 11, conceptId: 3, name: 'Obra social' },
  { id: 12, conceptId: 4, name: 'Cine' },
  { id: 13, conceptId: 4, name: 'Streaming' },
  { id: 14, conceptId: 4, name: 'Salidas' },
  { id: 15, conceptId: 5, name: 'Alquiler' },
  { id: 16, conceptId: 5, name: 'Expensas' },
  { id: 17, conceptId: 5, name: 'Servicios' },
  { id: 18, conceptId: 5, name: 'Limpieza' },
  { id: 19, conceptId: 6, name: 'Ropa' },
  { id: 20, conceptId: 6, name: 'Calzado' },
  { id: 21, conceptId: 7, name: 'Libros' },
  { id: 22, conceptId: 7, name: 'Cursos' },
];

const today = new Date();
const daysAgo = (n) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

export const initialExpenses = [
  { id: 1,  userId: 1, conceptId: 1, subcategoryId: 1, amount: 8500,  date: daysAgo(0), note: '' },
  { id: 2,  userId: 2, conceptId: 2, subcategoryId: 7, amount: 1200,  date: daysAgo(0), note: 'Uber al trabajo' },
  { id: 3,  userId: 1, conceptId: 4, subcategoryId: 13, amount: 2800, date: daysAgo(1), note: 'Netflix' },
  { id: 4,  userId: 3, conceptId: 5, subcategoryId: 17, amount: 15000,date: daysAgo(1), note: 'Luz y gas' },
  { id: 5,  userId: 2, conceptId: 1, subcategoryId: 2,  amount: 4300, date: daysAgo(2), note: '' },
  { id: 6,  userId: 1, conceptId: 2, subcategoryId: 5,  amount: 6700, date: daysAgo(2), note: 'Nafta semana' },
  { id: 7,  userId: 3, conceptId: 3, subcategoryId: 9,  amount: 2100, date: daysAgo(3), note: '' },
  { id: 8,  userId: 2, conceptId: 6, subcategoryId: 19, amount: 9800, date: daysAgo(3), note: '' },
  { id: 9,  userId: 1, conceptId: 1, subcategoryId: 3,  amount: 3200, date: daysAgo(4), note: 'PedidosYa' },
  { id: 10, userId: 3, conceptId: 4, subcategoryId: 12, amount: 1800, date: daysAgo(4), note: '' },
  { id: 11, userId: 2, conceptId: 5, subcategoryId: 18, amount: 5500, date: daysAgo(5), note: '' },
  { id: 12, userId: 1, conceptId: 7, subcategoryId: 22, amount: 12000,date: daysAgo(6), note: 'Udemy' },
];

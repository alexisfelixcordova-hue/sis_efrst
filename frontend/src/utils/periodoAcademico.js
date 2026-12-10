const analizarPeriodo = (periodo) => {
  const coincidencia = /^(\d{4})-(I|II)$/.exec(String(periodo ?? ""));
  if (!coincidencia) return null;

  return Number(coincidencia[1]) * 2 + (coincidencia[2] === "II" ? 1 : 0);
};

const desdeIndice = (indice) => {
  const anio = Math.floor(indice / 2);
  const semestre = indice % 2 === 0 ? "I" : "II";
  return `${anio}-${semestre}`;
};

export const obtenerPeriodoAcademicoActual = (fecha = new Date()) =>
  `${fecha.getFullYear()}-${fecha.getMonth() < 6 ? "I" : "II"}`;

export const compararPeriodosAcademicos = (a, b) => {
  const periodoA = analizarPeriodo(a);
  const periodoB = analizarPeriodo(b);

  if (periodoA === null || periodoB === null) return -1;
  return Math.sign(periodoA - periodoB);
};

export const obtenerPeriodosAcademicos = (fecha = new Date()) => {
  const actual = analizarPeriodo(obtenerPeriodoAcademicoActual(fecha));
  return [-1, 0, 1].map((desfase) => desdeIndice(actual + desfase));
};

export const obtenerPeriodoAcademicoConfigurado = () => {
  const actual = obtenerPeriodoAcademicoActual();
  const guardado = JSON.parse(localStorage.getItem("config_sistema") || "{}");
  const periodo = guardado?.periodo;
  return compararPeriodosAcademicos(periodo, actual) >= 0 ? periodo : actual;
};

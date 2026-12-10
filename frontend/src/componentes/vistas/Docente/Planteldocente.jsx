import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Search,
  BookOpen,
  UserRoundPlus,
  Eye,
  RefreshCcw,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Table2,
  X,
  Mail,
  UserX,
  Sparkles,
  ArrowRight,
  Users,
  UserCheck,
  UserPlus,
  Layers,
} from "lucide-react";
import api, { getCachedData, invalidateApiCache } from "../../../api/axios";
import AsignarEstudiantes from "./componentes/AsignarEstudiante";
import { resolverUrlFotoUsuario } from "../../../utils/fotoUsuario.js";

/* ============================================================
   Utilidades
   ============================================================ */
const avatares = [
  "https://i.pravatar.cc/80?img=47",
  "https://i.pravatar.cc/80?img=12",
  "https://i.pravatar.cc/80?img=44",
  "https://i.pravatar.cc/80?img=13",
  "https://i.pravatar.cc/80?img=49",
];

const resolverFotoDocente = (docente, index) => {
  const fallback = avatares[index % avatares.length];
  return resolverUrlFotoUsuario(docente) || fallback;
};

const AvatarDocente = ({ docente, index, nombreCompleto, tam = "h-10 w-10" }) => {
  const fallback = avatares[index % avatares.length];
  const [src, setSrc] = useState(() => resolverFotoDocente(docente, index));

  useEffect(() => {
    setSrc(resolverFotoDocente(docente, index));
  }, [docente, index]);

  return (
    <img
      src={src}
      alt={nombreCompleto}
      onError={() => setSrc(fallback)}
      className={`${tam} shrink-0 rounded-full object-cover`}
    />
  );
};

const extraerLista = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
};

const extraerNombresModulos = (arreglo) => {
  const nombres = arreglo
    .map(
      (m) =>
        m?.nombre ??
        m?.nombre_modulo ??
        m?.modulo ??
        m?.titulo ??
        m?.descripcion
    )
    .filter(Boolean);
  return [...new Set(nombres)];
};

const nombreDe = (d) =>
  d.nombres && d.apellidos ? `${d.nombres} ${d.apellidos}` : d.nombre || "Sin nombre";
const alumnosDe = (d) => Number(d.alumnos) || 0;

const cumpleEstado = (d, e) =>
  e === "todos" ||
  (e === "sesion" && alumnosDe(d) > 0) ||
  (e === "libre" && alumnosDe(d) === 0);

const ORDENES = [
  { v: "alumnos", t: "Más alumnos" },
  { v: "menos", t: "Menos alumnos" },
  { v: "nombre", t: "Nombre (A-Z)" },
];

const TODAS = "Todas las especialidades";
const TODOS_MODULOS = "Todos los Módulos EFSRT";

/* Paleta institucional: guindo para acciones, azul para datos y carbón para contraste */
const MOD_COLORES = ["#881337", "#2563eb", "#0f172a", "#60a5fa", "#10b981", "#be123c"];
const MOD_COLORES_OSC = ["#fb7185", "#60a5fa", "#e2e8f0", "#93c5fd", "#34d399", "#fda4af"];

/* ============================================================
   Animaciones creativas y fluidas
   ============================================================ */
const estilosAnim = `
@keyframes pd-up {
  from { opacity: 0; transform: translateY(12px) scale(0.985); }
  to { opacity: 1; transform: none; }
}
@keyframes pd-pop {
  0% { opacity: 0; transform: scale(0.65); }
  75% { transform: scale(1.05); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes pd-ring {
  from { stroke-dasharray: 0 var(--c); }
  to { stroke-dasharray: var(--l) var(--c); }
}
@keyframes pd-shimmer {
  from { background-position: -200% 0; }
  to { background-position: 200% 0; }
}
@keyframes pd-float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
}
@keyframes pd-orbit {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.pd-up { animation: pd-up 0.48s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
.pd-pop { animation: pd-pop 0.35s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
.pd-ring { animation: pd-ring 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.1s backwards; }
.pd-float { animation: pd-float 4s ease-in-out infinite; }
.pd-orbit { animation: pd-orbit 12s linear infinite; }
.pd-skel {
  background: linear-gradient(90deg, rgba(148,163,184,0.12) 25%, rgba(148,163,184,0.24) 50%, rgba(148,163,184,0.12) 75%);
  background-size: 200% 100%;
  animation: pd-shimmer 1.4s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .pd-up, .pd-pop, .pd-ring, .pd-float, .pd-orbit, .pd-skel {
    animation: none !important;
  }
}
`;

const useContador = (objetivo, ms = 650) => {
  const [valor, setValor] = useState(0);
  useEffect(() => {
    const meta = Number(objetivo) || 0;
    let raf;
    const inicio = performance.now();
    const paso = (ahora) => {
      const p = Math.min((ahora - inicio) / ms, 1);
      setValor(meta * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [objetivo, ms]);
  return valor;
};

const Num = ({ valor, sufijo = "" }) => {
  const v = useContador(valor);
  return (
    <>
      {Math.round(v)}
      {sufijo}
    </>
  );
};

/* ============================================================
   Piezas visuales
   ============================================================ */
const Segmentado = ({ opciones, valor, onChange, oscuro, etiqueta }) => (
  <div
    role="group"
    aria-label={etiqueta}
    className={`inline-flex gap-1 rounded-xl p-1 ${
      oscuro
        ? "bg-slate-800/90 border border-slate-700/70"
        : "bg-slate-100/90 border border-slate-200/80"
    }`}
  >
    {opciones.map(([id, texto, Icono, cant]) => {
      const act = valor === id;
      return (
        <button
          key={id}
          type="button"
          aria-pressed={act}
          title={texto}
          onClick={() => onChange(id)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-95 cursor-pointer ${
            act
              ? oscuro
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-[#881337] text-white shadow-xs"
              : oscuro
              ? "text-slate-300 hover:bg-slate-700/70 hover:text-white"
              : "text-slate-600 hover:bg-white hover:text-slate-900"
          }`}
        >
          {Icono && <Icono size={13} />}
          {texto && <span className={Icono ? "hidden sm:inline" : ""}>{texto}</span>}
          {cant !== undefined && (
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                act
                  ? "bg-white/20 text-white"
                  : oscuro
                  ? "bg-slate-700 text-slate-300"
                  : "bg-white text-slate-600"
              }`}
            >
              {cant}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

const Anillo = ({ porcentaje, color = "#2563eb", tam = "h-12 w-12" }) => {
  const r = 19;
  const c = 2 * Math.PI * r;
  const l = (Math.min(100, Math.max(0, porcentaje)) / 100) * c;
  return (
    <div
      className={`relative ${tam} shrink-0`}
      role="img"
      aria-label={`${Math.round(porcentaje)}% del total de alumnos asignados`}
    >
      <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r={r} fill="none" strokeWidth="4.5" className="stroke-slate-200/80 dark:stroke-slate-700" />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          strokeWidth="4.5"
          strokeLinecap="round"
          stroke={color}
          className="pd-ring"
          style={{ "--c": c, "--l": l, strokeDasharray: `${l} ${c}` }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-[10px] font-extrabold tabular-nums">
        <Num valor={porcentaje} sufijo="%" />
      </span>
    </div>
  );
};

const DonaCreativa = ({ items, total, etiqueta, moduloActivo, moduloHover, onHoverModulo, onSelectModulo, oscuro }) => {
  const suma = items.reduce((s, i) => s + i.n, 0) || 1;
  let acumulado = 0;
  const destacado = moduloHover || moduloActivo;

  return (
    <div className="relative mx-auto flex h-48 w-48 items-center justify-center">
      <svg viewBox="0 0 100 100" className="relative h-40 w-40 -rotate-90" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="37"
          fill="none"
          strokeWidth="11"
          className={oscuro ? "stroke-slate-800" : "stroke-slate-100"}
        />
        {items.map((it) => {
          const largo = (it.n / suma) * 100;
          const visible = Math.max(0, largo - (items.length > 1 ? 1.8 : 0));
          const desplazo = -acumulado;
          acumulado += largo;
          const esResaltado = destacado === it.m;
          const hayOtro = Boolean(destacado) && !esResaltado;

          return (
            <circle
              key={it.m}
              cx="50"
              cy="50"
              r="37"
              fill="none"
              strokeLinecap="round"
              strokeWidth={esResaltado ? "13.5" : "11"}
              pathLength="100"
              stroke={it.color}
              strokeDasharray={`${visible} ${100 - visible}`}
              strokeDashoffset={desplazo}
              onMouseEnter={() => onHoverModulo?.(it.m)}
              onMouseLeave={() => onHoverModulo?.(null)}
              onClick={() => onSelectModulo?.(it.m)}
              className="cursor-pointer transition-all duration-200"
              style={{
                opacity: hayOtro ? 0.35 : 1,
                filter: esResaltado ? `drop-shadow(0 0 6px ${it.color}66)` : "none",
              }}
            />
          );
        })}
      </svg>

      <span className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <span>
          <span className="block text-2xl font-extrabold leading-none tabular-nums">
            {destacado ? items.find((x) => x.m === destacado)?.n ?? total : total}
          </span>
          <span className="mt-1 block max-w-[82px] truncate text-[10px] font-semibold opacity-70">
            {destacado ? destacado.split(" ")[0] : etiqueta}
          </span>
        </span>
      </span>
    </div>
  );
};

const formatoHora = (fecha) =>
  fecha ? fecha.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }) : "";

/* ============================================================
   Componente principal
   ============================================================ */
export default function PlantelDocente({
  onVerFicha,
  onAsignarEstudiantes,
  docenteInicialAsignacion = null,
  onVolverAsignar,
  accionInicial = null,
  darkMode = false,
}) {
  const cachedDocentes = getCachedData("/docentes");
  const cachedEstudiantes = getCachedData("/estudiantes");
  const cachedModulos = getCachedData("/modulos-profesionales");

  const initialDocentes = extraerLista(cachedDocentes);
  const initialEstudiantes = extraerLista(cachedEstudiantes);
  const initialModulosData = extraerLista(cachedModulos);
  const initialListaModulos = extraerNombresModulos(initialModulosData);

  const [docentes, setDocentes] = useState(initialDocentes);
  const [estudiantes, setEstudiantes] = useState(initialEstudiantes);
  const [modulosData, setModulosData] = useState(initialModulosData);
  const [listaModulos, setListaModulos] = useState(initialListaModulos);
  const [cargando, setCargando] = useState(initialDocentes.length === 0);
  const [error, setError] = useState(null);
  const [actualizado, setActualizado] = useState(() =>
    initialDocentes.length > 0 ? new Date() : null
  );

  const [busqueda, setBusqueda] = useState("");
  const [especialidad, setEspecialidad] = useState(TODAS);
  const [modulo, setModulo] = useState(TODOS_MODULOS);
  const [moduloHover, setModuloHover] = useState(null);
  const [estado, setEstado] = useState("todos");
  const [orden, setOrden] = useState("alumnos");
  const [vista, setVista] = useState("tarjetas");
  const [pagina, setPagina] = useState(1);
  const [unidad, setUnidad] = useState("alumnos");
  const [ordenCarga, setOrdenCarga] = useState("carga");
  const [verTodosCarga, setVerTodosCarga] = useState(false);
  const [expandido, setExpandido] = useState(null);

  const [vistaAsignarActiva, setVistaAsignarActiva] = useState(false);
  const [docenteParaAsignar, setDocenteParaAsignar] = useState(null);
  const solicitudAsignacionProcesada = useRef(false);

  const porPagina = vista === "tarjetas" ? 6 : 5;

  /* ---------- Conexiones con la API ---------- */
  const obtenerDocentes = async ({ mostrarCargando = true } = {}) => {
    if (mostrarCargando && docentes.length === 0) {
      setCargando(true);
    }
    setError(null);
    try {
      const response = await api.get("/docentes");
      const lista = extraerLista(response.data);
      setDocentes(lista);
      setActualizado(new Date());
    } catch (err) {
      console.error("Error al cargar asesores:", err);
      if (docentes.length === 0) {
        setError("No se pudieron cargar los asesores desde el servidor.");
        setDocentes([]);
      }
    } finally {
      setCargando(false);
    }
  };

  const obtenerModulos = async () => {
    try {
      const response = await api.get("/modulos-profesionales");
      const arreglo = extraerLista(response.data);
      setModulosData(arreglo);
      setListaModulos(extraerNombresModulos(arreglo));
    } catch (err) {
      console.error("Error al cargar módulos:", err);
    }
  };

  const obtenerEstudiantes = async () => {
    try {
      const response = await api.get("/estudiantes");
      const lista = extraerLista(response.data);
      setEstudiantes(lista);
    } catch (err) {
      console.error("Error al cargar estudiantes:", err);
    }
  };

  const actualizarTodo = async ({ forzarRefresco = false } = {}) => {
    if (forzarRefresco) {
      invalidateApiCache("/docentes");
      setCargando(true);
    }
    await Promise.all([
      obtenerDocentes({ mostrarCargando: forzarRefresco || docentes.length === 0 }),
      obtenerModulos(),
      obtenerEstudiantes(),
    ]);
  };

  useEffect(() => {
    const faltaAlgo =
      initialDocentes.length === 0 ||
      initialEstudiantes.length === 0 ||
      initialModulosData.length === 0;

    if (faltaAlgo) {
      actualizarTodo({ forzarRefresco: false });
    } else {
      setCargando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abrirVistaAsignar = useCallback(
    (docente = null) => {
      setDocenteParaAsignar(docente);
      setVistaAsignarActiva(true);
      onAsignarEstudiantes?.(docente);
    },
    [onAsignarEstudiantes]
  );

  useEffect(() => {
    if (accionInicial !== "asignar") {
      solicitudAsignacionProcesada.current = false;
      return;
    }
    if (cargando || solicitudAsignacionProcesada.current) return;

    solicitudAsignacionProcesada.current = true;
    abrirVistaAsignar(docenteInicialAsignacion || docentes[0] || null);
  }, [accionInicial, cargando, docentes, docenteInicialAsignacion, abrirVistaAsignar]);

  /* ---------- Datos derivados ---------- */
  const especialidades = useMemo(
    () => [TODAS, ...new Set(docentes.map((d) => d.departamento).filter(Boolean))],
    [docentes]
  );

  const filtrados = useMemo(() => {
    return docentes
      .filter((d) => {
        const texto = `${nombreDe(d)} ${d.correo || ""} ${d.departamento || ""} ${d.modulo || ""}`.toLowerCase();
        return (
          texto.includes(busqueda.trim().toLowerCase()) &&
          (especialidad === TODAS || d.departamento === especialidad) &&
          (modulo === TODOS_MODULOS || (d.modulos || []).includes(modulo)) &&
          cumpleEstado(d, estado)
        );
      })
      .sort((a, b) => {
        if (orden === "nombre") return nombreDe(a).localeCompare(nombreDe(b));
        if (orden === "menos") return alumnosDe(a) - alumnosDe(b);
        return alumnosDe(b) - alumnosDe(a);
      });
  }, [docentes, busqueda, especialidad, modulo, estado, orden]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * porPagina;
  const visibles = filtrados.slice(inicio, inicio + porPagina);

  const cambiarFiltro = (setter, valor) => {
    setter(valor);
    setPagina(1);
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setEspecialidad(TODAS);
    setModulo(TODOS_MODULOS);
    setEstado("todos");
    setPagina(1);
  };

  const totalDocentes = docentes.length;
  const totalEnSesion = docentes.filter((d) => cumpleEstado(d, "sesion")).length;
  const totalLibres = docentes.filter((d) => cumpleEstado(d, "libre")).length;
  const totalAlumnos = docentes.reduce((suma, d) => suma + alumnosDe(d), 0);
  const maxAlumnos = Math.max(1, ...docentes.map(alumnosDe));
  const promedio = totalDocentes ? totalAlumnos / totalDocentes : 0;
  const parteDe = (a) => (totalAlumnos ? Math.round((a / totalAlumnos) * 100) : 0);

  const candidatos = useMemo(
    () => [...docentes].sort((a, b) => alumnosDe(a) - alumnosDe(b)).slice(0, 3),
    [docentes]
  );

  const filasCarga = useMemo(() => {
    const base = [...docentes].sort((a, b) =>
      ordenCarga === "nombre"
        ? nombreDe(a).localeCompare(nombreDe(b))
        : ordenCarga === "menos"
        ? alumnosDe(a) - alumnosDe(b)
        : alumnosDe(b) - alumnosDe(a)
    );
    return verTodosCarga ? base : base.slice(0, 6);
  }, [docentes, ordenCarga, verTodosCarga]);

  const dm = darkMode;

  const conteoModulos = useMemo(
    () => listaModulos.map((m) => [m, docentes.filter((d) => (d.modulos || []).includes(m)).length]),
    [listaModulos, docentes]
  );

  const datosModulos = useMemo(() => {
    const con = conteoModulos.filter(([, n]) => n > 0);
    const suma = con.reduce((s, [, n]) => s + n, 0);
    return con.map(([m, n], i) => ({
      m,
      n,
      pct: suma ? Math.round((n / suma) * 100) : 0,
      color: (dm ? MOD_COLORES_OSC : MOD_COLORES)[i % MOD_COLORES.length],
    }));
  }, [conteoModulos, dm]);

  const nombreEstado = { sesion: "Asesorando", libre: "Sin alumnos" };
  const activos = [
    busqueda.trim() && { k: "b", t: `Búsqueda: "${busqueda.trim()}"`, quitar: () => cambiarFiltro(setBusqueda, "") },
    especialidad !== TODAS && { k: "e", t: especialidad, quitar: () => cambiarFiltro(setEspecialidad, TODAS) },
    modulo !== TODOS_MODULOS && { k: "m", t: modulo, quitar: () => cambiarFiltro(setModulo, TODOS_MODULOS) },
    estado !== "todos" && { k: "s", t: nombreEstado[estado], quitar: () => cambiarFiltro(setEstado, "todos") },
  ].filter(Boolean);

  const tema = dm
    ? {
        texto: "text-slate-100",
        secundario: "text-slate-400",
        card: "bg-[#111827] border border-slate-800",
        sombra: "shadow-xs",
        campo:
          "bg-slate-950/75 text-slate-100 placeholder:text-slate-500 border border-slate-800 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20",
        suave: "bg-slate-900/90",
        hover: "hover:bg-slate-900/70",
        cebra: "even:bg-slate-900/35",
        encabezado: "bg-slate-900 text-slate-400",
        chip: "bg-rose-950/50 text-rose-200 border border-rose-800/40",
        chipNegro: "bg-zinc-900 text-zinc-100 border border-zinc-700",
        inactivo: "text-slate-300 hover:bg-slate-800",
        boton: "bg-slate-900 text-slate-200 hover:bg-slate-800 border border-slate-800",
        accionPrimaria: "bg-rose-600 text-white hover:bg-rose-500",
        pillActiva: "bg-rose-600 text-white",
        borde: "border-slate-800",
      }
    : {
        texto: "text-slate-900",
        secundario: "text-slate-500",
        card: "bg-white border border-slate-200/85",
        sombra: "shadow-[0_1px_3px_rgba(15,23,42,0.04)]",
        campo:
          "bg-white text-slate-900 placeholder:text-slate-400 border border-slate-200 focus:border-[#881337] focus:ring-2 focus:ring-[#881337]/15",
        suave: "bg-slate-50/90",
        hover: "hover:bg-slate-50",
        cebra: "even:bg-slate-50/50",
        encabezado: "bg-slate-50 text-slate-500",
        chip: "bg-rose-50/90 text-[#881337] border border-rose-200/70",
        chipNegro: "bg-zinc-900 text-white border border-zinc-900",
        inactivo: "text-slate-600 hover:bg-slate-100",
        boton: "bg-slate-100 text-slate-800 hover:bg-slate-200/80",
        accionPrimaria: "bg-[#881337] text-white hover:bg-[#9f1239]",
        pillActiva: "bg-[#881337] text-white",
        borde: "border-slate-200/85",
      };

  const controles = `rounded-xl px-3.5 py-2 text-sm outline-none transition-all duration-150 ${tema.campo}`;

  if (vistaAsignarActiva) {
    return (
      <main className={`min-h-full ${tema.texto}`}>
        <AsignarEstudiantes
          onVolver={() => {
            setVistaAsignarActiva(false);
            onVolverAsignar?.();
          }}
          docentes={docentes}
          docenteInicial={docenteParaAsignar}
          estudiantes={estudiantes}
          modulos={modulosData}
          darkMode={darkMode}
          onGuardadoExitoso={() => actualizarTodo({ forzarRefresco: true })}
        />
      </main>
    );
  }

  const botonAsignar = (docente, extra = "") => (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        abrirVistaAsignar(docente);
      }}
      title={`Asignar estudiantes a ${nombreDe(docente)}`}
      className={`group/b inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold shadow-2xs transition-all duration-150 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${tema.accionPrimaria} ${extra}`}
    >
      <UserRoundPlus
        size={14}
        className="transition-transform duration-150 group-hover/b:rotate-6 group-hover/b:scale-110"
      />
      Asignar
    </button>
  );

  const botonFicha = (docente, extra = "") => (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onVerFicha?.(docente);
      }}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${tema.boton} ${extra}`}
    >
      <Eye size={14} />
      Ver ficha
    </button>
  );

  const histograma = [...docentes].sort((a, b) => alumnosDe(b) - alumnosDe(a));
  const menorCarga = histograma[histograma.length - 1];
  const pctAsesorando = totalDocentes ? Math.round((totalEnSesion / totalDocentes) * 100) : 0;
  const pctLibres = totalDocentes ? Math.round((totalLibres / totalDocentes) * 100) : 0;

  return (
    <main className={`min-h-full space-y-6 ${tema.texto}`}>
      <style>{estilosAnim}</style>

      {/* ---------- Encabezado ---------- */}
      <header className="pd-up flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className={`text-xs font-medium ${tema.secundario}`}>
            Gestión académica <span className="mx-1.5">/</span>
            <span className={`font-semibold ${dm ? "text-slate-200" : "text-slate-900"}`}>
              Plantel docente
            </span>
          </p>
          <h1
            className={`mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight ${
              dm ? "text-white" : "text-slate-950"
            }`}
          >
            Plantel docente EFSRT
          </h1>
          <p className={`mt-1 text-xs sm:text-sm ${tema.secundario}`}>
            Consulta los asesores del EFSRT, su carga de estudiantes y los módulos formativos asignados.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => actualizarTodo({ forzarRefresco: true })}
            title={actualizado ? `Actualizar datos (${formatoHora(actualizado)})` : "Actualizar datos"}
            aria-label="Actualizar datos"
            className={`grid h-10 w-10 place-items-center rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:rotate-45 active:scale-95 cursor-pointer ${tema.card} ${tema.sombra} ${tema.inactivo}`}
          >
            <RefreshCcw size={15} className={cargando ? "animate-spin" : ""} />
          </button>
          <button
            type="button"
            onClick={() => abrirVistaAsignar(filtrados[0] || docentes[0] || null)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-xs transition-all duration-150 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${tema.accionPrimaria}`}
          >
            <UserRoundPlus size={16} />
            Asignar estudiantes
          </button>
        </div>
      </header>

      {/* ---------- Tarjetas de resumen ---------- */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Resumen del plantel">
        <div
          className={`pd-up rounded-2xl p-5 md:col-span-2 transition-all duration-200 hover:shadow-md ${tema.card} ${tema.sombra}`}
          style={{ animationDelay: "50ms" }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className={`pd-float grid h-10 w-10 place-items-center rounded-xl ${
                  dm ? "bg-rose-500/15 text-rose-300" : "bg-[#881337] text-white"
                }`}
              >
                <Users size={19} />
              </span>
              <div>
                <h2 className="text-sm font-bold">Alumnos a cargo</h2>
                <p className={`text-xs ${tema.secundario}`}>
                  Promedio de <b className={tema.texto}>{promedio.toFixed(1)}</b> por docente
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => cambiarFiltro(setEstado, "todos")}
              className={`text-xs font-semibold transition-colors cursor-pointer ${
                dm ? "text-slate-300 hover:text-rose-300" : "text-slate-600 hover:text-[#881337]"
              }`}
            >
              {totalDocentes} {totalDocentes === 1 ? "asesor" : "asesores"}
            </button>
          </div>

          <div className="mt-5 flex items-end justify-between gap-6">
            <div>
              <p className="text-4xl sm:text-5xl font-extrabold leading-none tabular-nums">
                <Num valor={totalAlumnos} />
              </p>
              <p className={`mt-2 text-xs ${tema.secundario}`}>
                <b className={tema.texto}>{totalEnSesion}</b> de {totalDocentes} docentes asesorando
              </p>
            </div>

            <div className="grid w-full max-w-sm grid-cols-2 gap-2">
              {histograma.length > 0 ? (
                <>
                  <div className={`min-w-0 rounded-xl px-3 py-2 ${dm ? "bg-blue-950/40" : "bg-blue-50"}`}>
                    <p className={`text-[10px] font-semibold uppercase tracking-wide ${dm ? "text-blue-300" : "text-blue-700"}`}>
                      Más alumnos
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold">{nombreDe(histograma[0])}</p>
                    <p className={`text-[11px] ${tema.secundario}`}>
                      {alumnosDe(histograma[0])} asignados
                    </p>
                  </div>
                  <div className={`min-w-0 rounded-xl px-3 py-2 ${tema.suave}`}>
                    <p className={`text-[10px] font-semibold uppercase tracking-wide ${tema.secundario}`}>
                      Menos alumnos
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold">{nombreDe(menorCarga)}</p>
                    <p className={`text-[11px] ${tema.secundario}`}>
                      {alumnosDe(menorCarga)} asignados
                    </p>
                  </div>
                </>
              ) : (
                <p className={`col-span-2 text-right text-xs ${tema.secundario}`}>
                  No hay cargas registradas todavía.
                </p>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={estado === "sesion"}
          onClick={() => cambiarFiltro(setEstado, estado === "sesion" ? "todos" : "sesion")}
          style={{ animationDelay: "100ms" }}
          className={`pd-up group flex flex-col justify-between rounded-2xl p-5 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer ${tema.card} ${tema.sombra} ${
            estado === "sesion"
              ? dm
                ? "ring-2 ring-rose-400"
                : "ring-2 ring-[#881337]"
              : tema.hover
          }`}
        >
          <span className="flex items-center justify-between gap-2">
            <span
              className={`grid h-10 w-10 place-items-center rounded-xl transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110 ${
                dm ? "bg-rose-500/15 text-rose-300" : "bg-rose-50 text-[#881337]"
              }`}
            >
              <UserCheck size={19} />
            </span>
            <Anillo porcentaje={pctAsesorando} color={dm ? "#60a5fa" : "#2563eb"} />
          </span>

          <span className="mt-5 block">
            <span className="block text-3xl sm:text-4xl font-extrabold leading-none tabular-nums">
              <Num valor={totalEnSesion} />
            </span>
            <span className="mt-2 block text-sm font-bold">Asesorando</span>
            <span className={`mt-0.5 block text-xs ${tema.secundario}`}>
              {estado === "sesion" ? "Filtro activo · clic para quitar" : "Con alumnos asignados"}
            </span>
          </span>
        </button>

        <button
          type="button"
          aria-pressed={estado === "libre"}
          onClick={() => cambiarFiltro(setEstado, estado === "libre" ? "todos" : "libre")}
          style={{ animationDelay: "150ms" }}
          className={`pd-up group flex flex-col justify-between rounded-2xl p-5 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer ${tema.card} ${tema.sombra} ${
            estado === "libre"
              ? dm
                ? "ring-2 ring-zinc-300"
                : "ring-2 ring-zinc-900"
              : tema.hover
          }`}
        >
          <span className="flex items-center justify-between gap-2">
            <span
              className={`grid h-10 w-10 place-items-center rounded-xl transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110 ${
                dm ? "bg-zinc-800 text-zinc-100" : "bg-zinc-900 text-white"
              }`}
            >
              <UserPlus size={19} />
            </span>
            <Anillo porcentaje={pctLibres} color={dm ? "#e4e4e7" : "#18181b"} />
          </span>

          <span className="mt-5 block">
            <span className="block text-3xl sm:text-4xl font-extrabold leading-none tabular-nums">
              <Num valor={totalLibres} />
            </span>
            <span className="mt-2 block text-sm font-bold">Sin alumnos</span>
            <span className={`mt-0.5 block text-xs ${tema.secundario}`}>
              {estado === "libre" ? "Filtro activo · clic para quitar" : "Disponibles para asignar"}
            </span>
          </span>
        </button>
      </section>

      {/* ---------- Carga por docente + Docentes por módulo ---------- */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className={`rounded-2xl p-6 ${tema.card} ${tema.sombra}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`grid h-9 w-9 place-items-center rounded-xl ${
                  dm ? "bg-rose-500/15 text-rose-300" : "bg-rose-50 text-[#881337]"
                }`}
              >
                <Layers size={17} />
              </span>
              <div>
                <h2 className="text-lg font-extrabold">Mapa de carga docente</h2>
                <p className={`text-xs ${tema.secundario}`}>
                  El tamaño de cada círculo representa los estudiantes asignados al docente.
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-3 text-xs ${tema.secundario}`}>
              <span>
                Promedio: <b className={tema.texto}>{promedio.toFixed(1)}</b>
              </span>
            </div>
          </div>

          <div
            className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
              dm
                ? "border-slate-800 bg-gradient-to-r from-rose-950/35 via-slate-900/70 to-blue-950/30"
                : "border-slate-200 bg-gradient-to-r from-rose-50/90 via-white to-blue-50/90"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`grid h-9 w-9 place-items-center rounded-lg ${
                  dm ? "bg-rose-500/15 text-rose-300" : "bg-white text-[#881337] shadow-xs"
                }`}
              >
                <Users size={17} />
              </span>
              <div>
                <p className="text-xs font-bold">Panorama de asesoría</p>
                <p className={`text-[11px] ${tema.secundario}`}>
                  <b className={tema.texto}>{totalAlumnos}</b> estudiantes distribuidos entre{" "}
                  <b className={tema.texto}>{totalDocentes}</b> docentes
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
                dm
                  ? "bg-blue-950/70 text-blue-200"
                  : "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100"
              }`}
            >
              Círculos proporcionales a la carga
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <Segmentado
              etiqueta="Ordenar el gráfico"
              oscuro={dm}
              valor={ordenCarga}
              onChange={setOrdenCarga}
              opciones={[
                ["carga", "Más alumnos"],
                ["menos", "Menos alumnos"],
                ["nombre", "A-Z"],
              ]}
            />

            <span className={`inline-flex items-center gap-2 text-[11px] font-medium ${tema.secundario}`}>
              El porcentaje indica la participación en el total
            </span>
          </div>

          {filasCarga.length === 0 ? (
            <p className={`py-10 text-center text-sm ${tema.secundario}`}>
              Aún no hay docentes para mostrar.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {filasCarga.map((d, i) => {
                const a = alumnosDe(d);
                const parte = parteDe(a);
                const idFila = d.id_usuario || d.id || i;
                const abierto = expandido === idFila;
                const modulosDoc =
                  d.modulos && d.modulos.length > 0 ? d.modulos : [d.modulo || "Módulo EFSRT"];
                const diametro = a > 0
                  ? Math.max(40, Math.round(Math.sqrt(a / maxAlumnos) * 88))
                  : 40;

                return (
                  <article
                    key={`${idFila}-${ordenCarga}`}
                    className={`overflow-hidden rounded-xl border ${
                      abierto
                        ? dm
                          ? "border-blue-500/50 bg-slate-900/70"
                          : "border-blue-200 bg-blue-50/30"
                        : dm
                        ? "border-slate-800 bg-slate-900/40"
                        : "border-slate-200/80 bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={abierto}
                      aria-label={`${abierto ? "Ocultar" : "Ver"} detalles de ${nombreDe(d)}, ${a} estudiantes`}
                      onClick={() => setExpandido(abierto ? null : idFila)}
                      className="w-full p-4 text-left"
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-3">
                          <AvatarDocente
                            docente={d}
                            index={i}
                            nombreCompleto={nombreDe(d)}
                            tam="h-10 w-10"
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold">
                              {nombreDe(d)}
                            </span>
                            <span className={`block truncate text-[11px] ${tema.secundario}`}>
                              {d.departamento || "Sistemas e Informática"}
                            </span>
                          </span>
                        </span>
                        <span
                          className={`grid shrink-0 place-content-center rounded-full text-center ring-4 ${
                            dm
                              ? "bg-blue-500/15 text-blue-200 ring-blue-400/10"
                              : "bg-blue-50 text-blue-700 ring-blue-50"
                          }`}
                          style={{ width: diametro, height: diametro }}
                          role="img"
                          aria-label={`${a} ${a === 1 ? "alumno" : "alumnos"} asignados`}
                        >
                          <span className="text-xl font-extrabold leading-none tabular-nums">{a}</span>
                          <span className="mt-0.5 text-[9px] font-semibold">
                            {a === 1 ? "alumno" : "alumnos"}
                          </span>
                        </span>
                      </span>

                      <span className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-700">
                        <span className={`min-w-0 truncate text-[11px] font-semibold ${tema.secundario}`}>
                          {modulosDoc[0]}
                          {modulosDoc.length > 1 ? ` +${modulosDoc.length - 1}` : ""}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            dm ? "bg-rose-500/15 text-rose-200" : "bg-rose-50 text-[#881337]"
                          }`}
                        >
                          {parte}% del total
                        </span>
                      </span>
                    </button>

                    {abierto && (
                      <div
                        className={`flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 ${
                          dm ? "border-slate-800" : "border-slate-200/80"
                        }`}
                      >
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <span className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${tema.suave} ${tema.secundario}`}>
                            {d.horas || 160} h asignadas
                          </span>
                          {modulosDoc.slice(0, 3).map((m, idxMod) => (
                            <span
                              key={m}
                              className={`max-w-[190px] truncate rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                                idxMod === 0 ? tema.chip : tema.chipNegro
                              }`}
                            >
                              {m}
                            </span>
                          ))}
                          <span className={`inline-flex items-center gap-1 text-xs ${tema.secundario}`}>
                            <Mail size={12} /> {d.correo || "Sin correo"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {botonFicha(d)}
                          {botonAsignar(d)}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {docentes.length > 6 && (
            <button
              type="button"
              onClick={() => setVerTodosCarga((v) => !v)}
              className={`mt-4 text-xs font-bold cursor-pointer hover:underline ${
                dm ? "text-rose-300" : "text-[#881337]"
              }`}
            >
              {verTodosCarga ? "Ver menos" : `Ver los ${docentes.length} docentes`}
            </button>
          )}
        </div>

        {/* Dona interactiva y animada: Docentes por módulo */}
        <div className={`rounded-2xl p-6 ${tema.card} ${tema.sombra}`}>
          <h2 className="text-lg font-extrabold">Docentes por módulo</h2>
          <p className={`mt-0.5 text-xs ${tema.secundario}`}>
            El anillo resume la distribución; selecciona un módulo para filtrar.
          </p>

          {datosModulos.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <div className={`pd-float rounded-xl p-3.5 ${tema.suave} ${tema.secundario}`}>
                <BookOpen size={22} />
              </div>
              <p className={`mt-3 text-xs sm:text-sm ${tema.secundario}`}>
                Aún no hay módulos con docentes asignados.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-3">
                <DonaCreativa
                  items={datosModulos}
                  total={totalDocentes}
                  etiqueta="docentes"
                  moduloActivo={modulo !== TODOS_MODULOS ? modulo : null}
                  moduloHover={moduloHover}
                  onHoverModulo={setModuloHover}
                  onSelectModulo={(m) => cambiarFiltro(setModulo, modulo === m ? TODOS_MODULOS : m)}
                  oscuro={dm}
                />
              </div>

              <ul className="mt-4 space-y-3">
                {datosModulos.slice(0, 5).map((it) => {
                  const act = modulo === it.m;
                  const hov = moduloHover === it.m;
                  return (
                    <li
                      key={it.m}
                      onMouseEnter={() => setModuloHover(it.m)}
                      onMouseLeave={() => setModuloHover(null)}
                    >
                      <button
                        type="button"
                        aria-pressed={act}
                        onClick={() => cambiarFiltro(setModulo, act ? TODOS_MODULOS : it.m)}
                        className={`group block w-full rounded-xl p-1.5 text-left outline-none transition-colors duration-150 cursor-pointer ${
                          hov || act ? tema.suave : ""
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                          <span className="flex min-w-0 items-center gap-2">
                            <i
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ background: it.color }}
                            />
                            <span
                              className={`truncate font-semibold transition-all duration-150 ${
                                act || hov ? "translate-x-0.5 font-bold" : ""
                              } ${act ? "underline underline-offset-4" : ""}`}
                            >
                              {it.m}
                            </span>
                          </span>
                          <span className="shrink-0 font-bold tabular-nums">
                            {it.n}{" "}
                            <span className={`text-[11px] font-normal ${tema.secundario}`}>
                              ({it.pct}%)
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </section>

      {/* ---------- Sugerencia: Docentes con menor carga ---------- */}
      <section className={`rounded-2xl p-6 ${tema.card} ${tema.sombra}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                dm ? "bg-rose-500/15 text-rose-300" : "bg-rose-50 text-[#881337]"
              }`}
            >
              <Sparkles size={13} /> Docentes con menor carga
            </span>
            <p className={`mt-2 text-xs sm:text-sm ${tema.secundario}`}>
              Alternativas para distribuir nuevas asignaciones entre quienes tienen menos alumnos.
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              dm ? "bg-zinc-800 text-zinc-200" : "bg-zinc-900 text-white"
            }`}
          >
            Menos asignados
          </span>
        </div>

        {candidatos.length === 0 ? (
          <p className={`mt-4 text-sm ${tema.secundario}`}>
            Cuando registres docentes, aquí verás quién tiene menor carga.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {candidatos.map((d, i) => {
              const a = alumnosDe(d);
              const nombreCompleto = nombreDe(d);
              return (
                <div
                  key={d.id_usuario || d.id || i}
                  className={`flex flex-col justify-between rounded-xl p-4 ${tema.suave} ${
                    dm ? "border border-slate-800" : "border border-slate-200/80"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="shrink-0">
                          <AvatarDocente
                            docente={d}
                            index={i}
                            nombreCompleto={nombreCompleto}
                            tam="h-11 w-11"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold">{nombreCompleto}</p>
                          <p className={`truncate text-xs ${tema.secundario}`}>
                            {d.departamento || "Sistemas e Informática"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-baseline justify-between">
                      <span className="text-2xl font-extrabold tabular-nums">
                        <Num valor={a} />
                      </span>
                      <span className={`text-xs ${tema.secundario}`}>
                        {a === 1 ? "alumno a cargo" : "alumnos a cargo"}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className={`text-[11px] ${tema.secundario}`}>
                        Participación en la carga total
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          dm ? "bg-blue-500/15 text-blue-200" : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {parteDe(a)}%
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => abrirVistaAsignar(d)}
                    className={`group/c mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold shadow-2xs transition-all duration-150 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${tema.accionPrimaria}`}
                  >
                    Asignar a {nombreCompleto.split(" ")[0]}
                    <ArrowRight
                      size={13}
                      className="transition-transform duration-200 group-hover/c:translate-x-1"
                    />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ---------- Listado ---------- */}
      <section className={`overflow-hidden rounded-2xl ${tema.card} ${tema.sombra}`}>
        <div className="flex flex-col gap-4 p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-extrabold">Listado de docentes</h2>
              <p className={`mt-0.5 text-xs ${tema.secundario}`}>
                {vista === "tarjetas"
                  ? "Haz clic en una tarjeta para abrir la ficha del docente."
                  : "Usa Ver ficha para revisar detalles o Asignar para sumar estudiantes."}
              </p>
            </div>
            <span className={`text-xs ${tema.secundario}`}>
              Mostrando <b className={tema.texto}>{filtrados.length}</b> de {totalDocentes} docentes
            </span>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={16}
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${tema.secundario}`}
              />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => cambiarFiltro(setBusqueda, e.target.value)}
                placeholder="Buscar por docente, correo o especialidad..."
                aria-label="Buscar docentes"
                className={`w-full pl-10 pr-4 ${controles}`}
              />
            </div>
            <select
              value={especialidad}
              onChange={(e) => cambiarFiltro(setEspecialidad, e.target.value)}
              aria-label="Filtrar por especialidad"
              className={controles}
            >
              {especialidades.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
            <select
              value={orden}
              onChange={(e) => cambiarFiltro(setOrden, e.target.value)}
              aria-label="Ordenar docentes"
              className={controles}
            >
              {ORDENES.map((o) => (
                <option key={o.v} value={o.v}>
                  Ordenar: {o.t}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Segmentado
              etiqueta="Filtrar por estado"
              oscuro={dm}
              valor={estado}
              onChange={(v) => cambiarFiltro(setEstado, v)}
              opciones={[
                ["todos", "Todos", null, totalDocentes],
                ["sesion", "Asesorando", null, totalEnSesion],
                ["libre", "Sin alumnos", null, totalLibres],
              ]}
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <Segmentado
                etiqueta="Mostrar alumnos o porcentaje"
                oscuro={dm}
                valor={unidad}
                onChange={setUnidad}
                opciones={[
                  ["alumnos", "Alumnos"],
                  ["porcentaje", "%"],
                ]}
              />
              <Segmentado
                etiqueta="Tipo de vista"
                oscuro={dm}
                valor={vista}
                onChange={(v) => cambiarFiltro(setVista, v)}
                opciones={[
                  ["tarjetas", "Tarjetas", LayoutGrid],
                  ["tabla", "Tabla", Table2],
                ]}
              />
            </div>
          </div>

          {conteoModulos.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className={`text-xs font-semibold ${tema.secundario}`}>Módulo formativo:</span>
              {[[TODOS_MODULOS, docentes.length], ...conteoModulos].map(([m, n], idx) => {
                const activo = modulo === m;
                const dotColor = (dm ? MOD_COLORES_OSC : MOD_COLORES)[idx % MOD_COLORES.length];
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={activo}
                    onClick={() =>
                      cambiarFiltro(setModulo, activo && m !== TODOS_MODULOS ? TODOS_MODULOS : m)
                    }
                    className={`inline-flex max-w-[220px] items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                      activo
                        ? `${tema.pillActiva} shadow-2xs`
                        : `${tema.card} ${tema.texto} hover:bg-slate-50 dark:hover:bg-slate-900`
                    }`}
                  >
                    {m !== TODOS_MODULOS && (
                      <i
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ background: activo ? "#ffffff" : dotColor }}
                      />
                    )}
                    <span className="truncate">{m === TODOS_MODULOS ? "Todos" : m}</span>
                    <span
                      className={`rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                        activo ? "bg-white/20 text-white" : "bg-slate-500/10"
                      }`}
                    >
                      {n}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {activos.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={tema.secundario}>Filtros activos:</span>
              {activos.map((f) => (
                <button
                  key={f.k}
                  type="button"
                  onClick={f.quitar}
                  title="Quitar este filtro"
                  className={`pd-pop inline-flex items-center gap-1.5 rounded-full py-1 pl-3 pr-2 font-semibold transition-all duration-150 hover:scale-105 cursor-pointer ${tema.chip}`}
                >
                  {f.t}
                  <X size={12} />
                </button>
              ))}
              <button
                type="button"
                onClick={limpiarFiltros}
                className={`ml-1 font-bold cursor-pointer hover:underline ${
                  dm ? "text-rose-300" : "text-[#881337]"
                }`}
              >
                Limpiar todo
              </button>
            </div>
          )}
        </div>

        {/* Estados de carga, error, vacío o listado */}
        {cargando && visibles.length === 0 ? (
          <div
            className="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2 xl:grid-cols-3"
            role="status"
            aria-label="Cargando plantel docente"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="pd-skel h-64 rounded-2xl"
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))}
          </div>
        ) : error ? (
          <p className="px-6 py-12 text-center text-sm font-medium text-rose-500">{error}</p>
        ) : visibles.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <div className={`pd-float rounded-full p-3.5 ${tema.suave} ${tema.secundario}`}>
              <UserX size={24} />
            </div>
            <p className="mt-3 text-sm font-bold">No se encontraron docentes</p>
            <p className={`mt-1 text-xs ${tema.secundario}`}>
              {activos.length > 0
                ? "Ningún docente coincide con los filtros actuales."
                : "Todavía no hay docentes registrados."}
            </p>
            {activos.length > 0 && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className={`mt-3 text-xs font-bold cursor-pointer hover:underline ${
                  dm ? "text-rose-300" : "text-[#881337]"
                }`}
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : vista === "tarjetas" ? (
          <div className="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2 xl:grid-cols-3">
            {visibles.map((docente, index) => {
              const nombreCompleto = nombreDe(docente);
              const alumnos = alumnosDe(docente);
              const parte = parteDe(alumnos);
              const modulosDoc =
                docente.modulos && docente.modulos.length > 0
                  ? docente.modulos
                  : [docente.modulo || "Módulo EFSRT"];
              const idUnico = docente.id_usuario || docente.id || index;

              return (
                <article
                  key={idUnico}
                  onClick={() => onVerFicha?.(docente)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.target === e.currentTarget) onVerFicha?.(docente);
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Abrir la ficha de ${nombreCompleto}`}
                  style={{ animationDelay: `${index * 55}ms` }}
                  className={`pd-up group flex cursor-pointer flex-col justify-between rounded-2xl p-5 outline-none transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${tema.card} ${tema.sombra}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-2">
                          <AvatarDocente
                            docente={docente}
                            index={index}
                            nombreCompleto={nombreCompleto}
                            tam="h-11 w-11"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold">{nombreCompleto}</p>
                          <p className={`truncate text-xs ${tema.secundario}`}>
                            {docente.departamento || "Sistemas e Informática"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <a
                      href={docente.correo ? `mailto:${docente.correo}` : undefined}
                      onClick={(e) => e.stopPropagation()}
                      className={`mt-3 flex items-center gap-1.5 truncate text-xs hover:underline ${tema.secundario}`}
                    >
                      <Mail size={12} className="shrink-0" />
                      {docente.correo || "Sin correo"}
                    </a>

                    <div className="mt-4 flex items-end justify-between gap-3">
                      <button
                        type="button"
                        title="Cambiar entre cantidad y porcentaje"
                        onClick={(e) => {
                          e.stopPropagation();
                          setUnidad((u) => (u === "alumnos" ? "porcentaje" : "alumnos"));
                        }}
                        className="text-left transition-transform duration-150 hover:scale-105 cursor-pointer"
                      >
                        <span className="block text-2xl font-extrabold leading-none tabular-nums">
                          {unidad === "alumnos" ? alumnos : `${parte}%`}
                        </span>
                        <span className={`mt-1 block text-[11px] ${tema.secundario}`}>
                          {unidad === "alumnos"
                            ? alumnos === 1
                              ? "alumno a cargo"
                              : "alumnos a cargo"
                            : "del plantel"}
                        </span>
                      </button>

                      <dl className="flex gap-4 text-right">
                        <div>
                          <dd className="text-xs font-extrabold tabular-nums">{modulosDoc.length}</dd>
                          <dt className={`text-[11px] ${tema.secundario}`}>Módulos</dt>
                        </div>
                        <div>
                          <dd className="text-xs font-extrabold tabular-nums">
                            {docente.horas || 160}h
                          </dd>
                          <dt className={`text-[11px] ${tema.secundario}`}>Horas</dt>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {modulosDoc.slice(0, 2).map((m, idxMod) => (
                        <span
                          key={m}
                          className={`max-w-[165px] truncate rounded-lg px-2.5 py-1 text-[10px] font-semibold ${
                            idxMod === 0 ? tema.chip : tema.chipNegro
                          }`}
                        >
                          {m}
                        </span>
                      ))}
                      {modulosDoc.length > 2 && (
                        <span
                          className={`rounded-lg px-2 py-1 text-[10px] font-semibold ${tema.suave} ${tema.secundario}`}
                        >
                          +{modulosDoc.length - 2}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 pt-2">
                    {botonFicha(docente)}
                    {botonAsignar(docente)}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto px-4 pb-4">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className={tema.encabezado}>
                <tr>
                  <th className="rounded-l-xl px-4 py-3 text-xs font-bold uppercase tracking-wide">
                    Docente / Asesor
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide">
                    Área / Módulo
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide">
                    Alumnos a cargo
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide">
                    Horas
                  </th>
                  <th className="rounded-r-xl px-4 py-3 text-right text-xs font-bold uppercase tracking-wide">
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibles.map((docente, index) => {
                  const nombreCompleto = nombreDe(docente);
                  const alumnos = alumnosDe(docente);

                  return (
                    <tr
                      key={docente.id_usuario || docente.id || index}
                      onClick={() => onVerFicha?.(docente)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onVerFicha?.(docente);
                        }
                      }}
                      tabIndex={0}
                      style={{ animationDelay: `${index * 45}ms` }}
                      className={`pd-up cursor-pointer outline-none transition-colors ${tema.cebra} ${tema.hover}`}
                    >
                      <td className="rounded-l-xl px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <AvatarDocente
                            docente={docente}
                            index={index}
                            nombreCompleto={nombreCompleto}
                            tam="h-9 w-9"
                          />
                          <div>
                            <p className="text-xs sm:text-sm font-bold">{nombreCompleto}</p>
                            <p className={`text-xs ${tema.secundario}`}>
                              {docente.correo || "Sin correo"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="text-xs sm:text-sm font-semibold">
                          {docente.departamento || "Sistemas e Informática"}
                        </p>
                        <p className={`text-xs ${tema.secundario}`}>
                          {docente.modulo || "Módulo EFSRT"}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold tabular-nums">
                            {alumnos} {alumnos === 1 ? "alumno" : "alumnos"}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                              dm ? "bg-blue-500/15 text-blue-200" : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            {parteDe(alumnos)}%
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="text-xs sm:text-sm font-bold tabular-nums">
                          {docente.horas || 160} hrs
                        </p>
                        <p className={`text-xs ${tema.secundario}`}>
                          {docente.detalle || "Supervisado"}
                        </p>
                      </td>

                      <td className="rounded-r-xl px-4 py-3.5">
                        <div className="flex justify-end gap-2">
                          {botonFicha(docente)}
                          {botonAsignar(docente)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer y Paginación */}
        <footer
          className={`flex flex-col items-start justify-between gap-3 border-t px-6 py-4 text-xs sm:flex-row sm:items-center ${tema.borde} ${tema.secundario}`}
        >
          <p>
            Mostrando {filtrados.length === 0 ? 0 : inicio + 1} –{" "}
            {Math.min(inicio + porPagina, filtrados.length)} de {filtrados.length} docentes
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={paginaActual === 1}
              onClick={() => setPagina((p) => Math.max(1, p - 1))}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold transition-all duration-150 active:scale-95 disabled:opacity-40 cursor-pointer ${tema.suave} ${tema.inactivo}`}
            >
              <ChevronLeft size={14} />
              Anterior
            </button>

            {Array.from({ length: totalPaginas }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPaginas || Math.abs(p - paginaActual) <= 1)
              .map((p, i, arr) => (
                <span key={p} className="contents">
                  {i > 0 && arr[i - 1] !== p - 1 && <span className="px-1">...</span>}
                  <button
                    type="button"
                    onClick={() => setPagina(p)}
                    className={`min-w-[32px] rounded-lg px-2.5 py-1.5 font-bold transition-all duration-150 active:scale-95 cursor-pointer ${
                      paginaActual === p
                        ? `${tema.pillActiva}`
                        : `${tema.suave} ${tema.inactivo}`
                    }`}
                  >
                    {p}
                  </button>
                </span>
              ))}

            <button
              type="button"
              disabled={paginaActual === totalPaginas}
              onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold transition-all duration-150 active:scale-95 disabled:opacity-40 cursor-pointer ${tema.suave} ${tema.inactivo}`}
            >
              Siguiente
              <ChevronRight size={14} />
            </button>
          </div>
        </footer>
      </section>
    </main>
  );
}
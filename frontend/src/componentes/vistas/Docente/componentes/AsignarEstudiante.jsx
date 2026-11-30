import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useDeferredValue,
} from "react";
import {
  ArrowLeft,
  Search,
  Users,
  GraduationCap,
  UserCheck,
  Loader2,
  AlertCircle,
  Plus,
  Minus,
  ChevronsRight,
  ChevronsLeft,
  Inbox,
  ArrowRightLeft,
  Building2,
  CalendarDays,
  Calendar,
  Save,
  CheckCircle2,
  Briefcase,
  X,
  ChevronDown,
  GripVertical,
  Undo2,
  LayoutGrid,
  Table as TableIcon,
  PanelRightOpen,
} from "lucide-react";
import api, { getCachedData, invalidateApiCache } from "../../../../api/axios";
import { resolverUrlFotoUsuario } from "../../../../utils/fotoUsuario.js";
import AvatarEstudiante from "../../../AvatarEstudiante.jsx";

// ============================================================================
// 1. CONSTANTES Y EXTRACTORES DE RELACIONES / MODELOS (BD POSTGRESQL)
// ============================================================================

const k = (id) => String(id);

const obtenerIdDocente = (d) => d?.id_docente ?? d?.id ?? d?.id_usuario;

const obtenerIdEstudiante = (e) =>
  e?.id_estudiante ??
  e?.estudiante_id ??
  e?.alumno_id ??
  e?.estudiante?.id_estudiante ??
  e?.estudiante?.id ??
  e?.alumno?.id_estudiante ??
  e?.alumno?.id ??
  e?.id ??
  e?.id_usuario;

const obtenerIdModulo = (m) => m?.id_modulo ?? m?.id;
const obtenerIdEmpresa = (emp) => emp?.id_empresa ?? emp?.id;

const MODULOS_BASE_EFSRT = [
  { id_modulo: "1", numero_modulo: 1, nombre: "Módulo I", orden: 1 },
  { id_modulo: "2", numero_modulo: 2, nombre: "Módulo II", orden: 2 },
  { id_modulo: "3", numero_modulo: 3, nombre: "Módulo III", orden: 3 },
];

const detectarNumeroModulo = (raw, fallbackNum = 1) => {
  const directo = Number(raw?.numero_modulo ?? raw?.numero ?? raw?.orden);
  if ([1, 2, 3].includes(directo)) return directo;

  const texto = String(
    raw?.nombre ??
      raw?.nombre_modulo ??
      raw?.modulo ??
      raw?.titulo ??
      raw?.descripcion ??
      ""
  ).toLowerCase();

  if (/\b(3|iii|3°)\b/i.test(texto)) return 3;
  if (/\b(2|ii|2°)\b/i.test(texto)) return 2;
  if (/\b(1|i|1°)\b/i.test(texto)) return 1;

  const idNum = Number(raw?.id_modulo ?? raw?.modulo_id ?? raw?.id);
  if ([1, 2, 3].includes(idNum)) return idNum;

  return [1, 2, 3].includes(fallbackNum) ? fallbackNum : 1;
};

const normalizarModulosCon123 = (arreglo = []) => {
  const lista = Array.isArray(arreglo) ? arreglo : [];
  if (lista.length === 0) return MODULOS_BASE_EFSRT;

  const enriquecidos = lista.map((m, idx) => {
    const rawNombre = String(
      m?.nombre ??
        m?.nombre_modulo ??
        m?.modulo ??
        m?.titulo ??
        m?.descripcion ??
        ""
    ).trim();
    const numDetectado = detectarNumeroModulo(m, idx + 1);

    const etiqueta =
      rawNombre ||
      (numDetectado === 1
        ? "Módulo I"
        : numDetectado === 2
        ? "Módulo II"
        : numDetectado === 3
        ? "Módulo III"
        : `Módulo ${numDetectado}`);

    return {
      ...m,
      id_modulo: obtenerIdModulo(m) ?? String(numDetectado),
      numero_modulo: numDetectado,
      nombre: etiqueta,
      _orden: numDetectado,
    };
  });

  [1, 2, 3].forEach((n) => {
    if (!enriquecidos.some((item) => item._orden === n)) {
      enriquecidos.push({
        id_modulo: String(n),
        numero_modulo: n,
        nombre: n === 1 ? "Módulo I" : n === 2 ? "Módulo II" : "Módulo III",
        _orden: n,
      });
    }
  });

  return enriquecidos.sort((a, b) => a._orden - b._orden);
};

const nombreModuloDe = (m) =>
  m?.nombre ?? m?.nombre_modulo ?? m?.modulo ?? m?.titulo ?? m?.descripcion ?? "";

const nombreEmpresaDe = (emp) =>
  emp?.razon_social ??
  emp?.nombre_comercial ??
  emp?.nombre ??
  emp?.empresa ??
  "";

const ubicacionEmpresaDe = (emp) =>
  emp?.direccion ??
  emp?.ubicacion ??
  emp?.distrito ??
  emp?.provincia ??
  emp?.region ??
  "";

const basePersonaDe = (p) => p?.estudiante || p?.alumno || p || {};
const nombresDe = (p) => basePersonaDe(p)?.nombres || basePersonaDe(p)?.nombre || "";
const apellidosDe = (p) => basePersonaDe(p)?.apellidos || "";
const nombreDe = (p) => `${nombresDe(p)} ${apellidosDe(p)}`.trim();

const especialidadDocenteDe = (d) =>
  d?.especialidad ||
  d?.programa_estudios ||
  d?.departamento ||
  d?.cargo ||
  "Asesor EFSRT";

const dniDe = (e) => basePersonaDe(e).dni || basePersonaDe(e).numero_documento || "Sin DNI";
const programaDe = (e) =>
  basePersonaDe(e).programa_estudios || basePersonaDe(e).programa || basePersonaDe(e).especialidad || "";
const correoDe = (e) => basePersonaDe(e).correo || basePersonaDe(e).email || "";

const iniciales = (texto = "") =>
  texto
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase() || "?";

const AvatarDocenteAsignacion = ({ docente, nombre, activa, className }) => {
  const foto = resolverUrlFotoUsuario(docente);
  return (
    <span
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold ${
        activa ? "bg-blue-600 text-white" : className
      }`}
    >
      <span>{iniciales(nombre)}</span>
      {foto && (
        <img
          src={foto}
          alt=""
          loading="lazy"
          decoding="async"
          onError={(event) => event.currentTarget.remove()}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </span>
  );
};

const hoyISO = () => {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const coincide = (est, q) =>
  !q ||
  [nombreDe(est), dniDe(est), correoDe(est), programaDe(est)]
    .join(" ")
    .toLowerCase()
    .includes(q);

const extraerLista = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  const rutas = [
    payload?.data,
    payload?.data?.data,
    payload?.data?.estudiantes,
    payload?.data?.asignaciones,
    payload?.estudiantes,
    payload?.asignaciones,
    payload?.alumnos,
    payload?.docentes,
    payload?.empresas,
    payload?.modulos,
  ];
  return rutas.find(Array.isArray) || [];
};

const extraerDocenteDeEstudiante = (est) =>
  est?.id_docente ??
  est?.docente_id ??
  est?.id_docente_asesor ??
  est?.id_asesor ??
  est?.asesor_id ??
  est?.asignacion?.id_docente ??
  est?.asignacion?.docente_id ??
  null;

const extraerModuloDeEstudiante = (est) =>
  est?.id_modulo ??
  est?.modulo_id ??
  est?.modulo ??
  est?.asignacion?.id_modulo ??
  est?.asignacion?.modulo_id ??
  null;

const extraerDocenteDeModulo = (mod) =>
  mod?.id_docente ??
  mod?.docente_id ??
  mod?.id_asesor ??
  mod?.asesor_id ??
  mod?.docente?.id_docente ??
  mod?.docente?.id ??
  null;

// ============================================================================
// 2. RESPALDO LOCAL DE EXPEDIENTES Y EVENTOS EN TIEMPO REAL
// ============================================================================

const clavesExpediente = (idEst, idMod, numMod) => [
  `expediente_efsrt_${idEst}_${idMod}`,
  `expediente_efsrt_${idEst}_m${numMod}`,
  `expediente_efsrt_${idEst}_${numMod}`,
  `asignacion_efsrt_${idEst}_${idMod}`,
  `asignacion_efsrt_${idEst}_m${numMod}`,
  `asignacion_efsrt_${idEst}_${numMod}`,
];

const leerRegistroLocalModulo = (idEst, idMod, numMod) => {
  for (const clave of clavesExpediente(idEst, idMod, numMod)) {
    try {
      const raw = sessionStorage.getItem(clave) ?? localStorage.getItem(clave);
      if (raw) return JSON.parse(raw);
    } catch {
      /* ignorar almacenamiento no disponible */
    }
  }
  return null;
};

const guardarRegistroLocalModulo = (idEst, idMod, numMod, obj) => {
  const serialized = JSON.stringify(obj);
  clavesExpediente(idEst, idMod, numMod).forEach((clave) => {
    try {
      sessionStorage.setItem(clave, serialized);
      localStorage.setItem(clave, serialized);
    } catch {
      /* ignorar almacenamiento no disponible */
    }
  });
};

const CANAL_SYNC_EMPRESAS = "efsrt_empresas_asignadas_sync_v1";
const KEY_SNAPSHOT_EMPRESAS_REALTIME = "efsrt_empresas_realtime_snapshot_v1";

const emitirEventoTiempoRealEmpresas = (detalle) => {
  const payload = { ...detalle, timestamp: Date.now() };
  try {
    sessionStorage.setItem(KEY_SNAPSHOT_EMPRESAS_REALTIME, JSON.stringify(payload));
  } catch {
    /* ignorar */
  }
  try {
    window.dispatchEvent(
      new CustomEvent("empresas:asignacion-tiempo-real", { detail: payload })
    );
    window.dispatchEvent(
      new CustomEvent("expediente:actualizado", { detail: payload })
    );
  } catch {
    /* ignorar */
  }
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel(CANAL_SYNC_EMPRESAS);
      bc.postMessage(payload);
      bc.close();
    }
  } catch {
    /* ignorar */
  }
};

// ============================================================================
// 3. CACHÉ EN MEMORIA Y CONSULTAS A LA API LARAVEL
// ============================================================================

const MEM = { docentes: null, estudiantes: null, modulos: null, empresas: null };
const ASIG_MEM = new Map();
const EN_VUELO = new Map();
const FRESCO_MS = 10000;
const PAGINA_DISP = 50;

const pedir = (clave, fn) => {
  if (EN_VUELO.has(clave)) return EN_VUELO.get(clave);
  const p = fn().finally(() => EN_VUELO.delete(clave));
  EN_VUELO.set(clave, p);
  return p;
};

const cabeceraAuth = () => {
  const token =
    localStorage.getItem("access_token") || localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const leerMejorCacheEstudiantes = () => {
  const candidatos = [
    extraerLista(
      getCachedData("/estudiantes", { all: true, todos: 1, per_page: 1000 })
    ),
    extraerLista(getCachedData("/estudiantes?all=true")),
    extraerLista(getCachedData("/estudiantes")),
  ];
  return candidatos.reduce(
    (mejor, actual) => (actual.length > mejor.length ? actual : mejor),
    []
  );
};

const traerAsignadosApi = async (docId, modId, anioV) => {
  const clave = `A::${modId || "all"}::${docId || "none"}::${anioV || "all"}`;
  return pedir(clave, async () => {
    const headers = cabeceraAuth();
    if (docId) {
      const res = await api.get(`/docentes/${docId}/estudiantes`, {
        params: {
          ...(modId ? { id_modulo: modId } : {}),
          ...(anioV ? { periodo_academico: `${anioV}-II` } : {}),
        },
        headers,
      });
      return extraerLista(res.data);
    }

    const resModulo = await api.get(`/modulos-profesionales/${modId}/estudiantes`, {
      params: {
        ...(anioV ? { anio: anioV, periodo_academico: `${anioV}-II` } : {}),
      },
      headers,
    });
    return extraerLista(resModulo.data);
  });
};

const normalizarIdApi = (valor) =>
  valor === "" || valor == null
    ? null
    : Number.isNaN(Number(valor))
    ? valor
    : Number(valor);

// ============================================================================
// 4. COMPONENTE PRINCIPAL: DOCENTE ASESOR POR MÓDULO Y EXPEDIENTE
// ============================================================================

export default function AsignarEstudiantes({
  onVolver,
  docentes: docentesProp = [],
  docenteInicial = null,
  estudiantes: estudiantesProp = [],
  modulos: modulosProp = [],
  empresas: empresasProp = [],
  anioDefecto = String(new Date().getFullYear()),
  darkMode = false,
  onGuardadoExitoso,
}) {
  const inicialDocentes = useMemo(() => {
    const desdeCache = extraerLista(getCachedData("/docentes"));
    if (Array.isArray(docentesProp) && docentesProp.length > 0) {
      return docentesProp.length >= desdeCache.length ? docentesProp : desdeCache;
    }
    return MEM.docentes?.length ? MEM.docentes : desdeCache;
  }, [docentesProp]);

  const inicialEstudiantes = useMemo(() => {
    const desdeCache = leerMejorCacheEstudiantes();
    if (Array.isArray(estudiantesProp) && estudiantesProp.length > 0) {
      return estudiantesProp.length >= desdeCache.length
        ? estudiantesProp
        : desdeCache;
    }
    return MEM.estudiantes?.length ? MEM.estudiantes : desdeCache;
  }, [estudiantesProp]);

  const inicialModulos = useMemo(() => {
    if (Array.isArray(modulosProp) && modulosProp.length > 0) {
      return normalizarModulosCon123(modulosProp);
    }
    return MEM.modulos?.length
      ? MEM.modulos
      : normalizarModulosCon123(
          extraerLista(getCachedData("/modulos-profesionales"))
        );
  }, [modulosProp]);

  const inicialEmpresas = useMemo(() => {
    const desdeCache = extraerLista(getCachedData("/empresas"));
    if (Array.isArray(empresasProp) && empresasProp.length > 0) {
      return empresasProp.length >= desdeCache.length ? empresasProp : desdeCache;
    }
    return MEM.empresas?.length ? MEM.empresas : desdeCache;
  }, [empresasProp]);

  // Catálogos y contexto de módulo / asesor / año
  const [docentes, setDocentes] = useState(inicialDocentes);
  const [busquedaDocente, setBusquedaDocente] = useState("");
  const [listaModulos, setListaModulos] = useState(inicialModulos);
  const [listaEstudiantes, setListaEstudiantes] = useState(inicialEstudiantes);
  const [listaEmpresas, setListaEmpresas] = useState(inicialEmpresas);

  const [moduloId, setModuloId] = useState(() => {
    const primero = inicialModulos[0];
    return primero ? k(obtenerIdModulo(primero)) : "1";
  });
  const [anio, setAnio] = useState(String(anioDefecto || "2026"));

  const [docentePorModulo, setDocentePorModulo] = useState(() => {
    const mapaInicial = {};
    inicialModulos.forEach((m) => {
      const idM = obtenerIdModulo(m);
      const idD = extraerDocenteDeModulo(m);
      if (idM != null && idD != null) mapaInicial[k(idM)] = k(idD);
    });
    return mapaInicial;
  });

  const [docenteSeleccionadoId, setDocenteSeleccionadoId] = useState(() => {
    const base = docenteInicial || inicialDocentes[0] || null;
    return base ? k(obtenerIdDocente(base)) : "";
  });

  const [empresaBaseId, setEmpresaBaseId] = useState("");

  // Filtros, vista (tarjetas/tabla) y paginación de listas
  const [busquedaDisp, setBusquedaDisp] = useState("");
  const [busquedaAsig, setBusquedaAsig] = useState("");
  const busquedaDispDif = useDeferredValue(busquedaDisp);
  const busquedaAsigDif = useDeferredValue(busquedaAsig);
  const [limiteDisp, setLimiteDisp] = useState(PAGINA_DISP);
  const [programaEstudio, setProgramaEstudio] = useState("Todos");
  const [vista, setVista] = useState("asignados");
  const [modoPresentacion, setModoPresentacion] = useState("tarjetas");
  const [filtroPracticas, setFiltroPracticas] = useState("todos");

  // Estado de barra lateral deslizable al asignar estudiantes
  const [drawerAbierto, setDrawerAbierto] = useState(false);

  // Estado de asignación actual vs snapshot inicial
  const [seleccionados, setSeleccionados] = useState([]);
  const [idsIniciales, setIdsIniciales] = useState([]);
  const [objetosAsignados, setObjetosAsignados] = useState([]);

  const [fechasInicio, setFechasInicio] = useState({});
  const [fechasInicioIniciales, setFechasInicioIniciales] = useState({});
  const [empresasPorEstudiante, setEmpresasPorEstudiante] = useState({});
  const [empresasIniciales, setEmpresasIniciales] = useState({});
  const [representantesPorEstudiante, setRepresentantesPorEstudiante] = useState({});
  const [representantesIniciales, setRepresentantesIniciales] = useState({});

  // Estado de red y retroalimentación visual
  const [cargandoEstudiantes, setCargandoEstudiantes] = useState(
    () => inicialEstudiantes.length === 0
  );
  const [cargandoAsignados, setCargandoAsignados] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");

  const seleccionManualDocenteRef = useRef(false);
  const inicializoDocentePropRef = useRef(false);
  const listaEstRef = useRef(listaEstudiantes);
  listaEstRef.current = listaEstudiantes;
  const hayCambiosRef = useRef(false);
  const cacheAsignacionesRef = useRef(ASIG_MEM);

  const aniosDisponibles = useMemo(() => {
    const actual = Number(anioDefecto) || new Date().getFullYear();
    return [
      String(actual - 1),
      String(actual),
      String(actual + 1),
      String(actual + 2),
    ];
  }, [anioDefecto]);

  useEffect(() => {
    if (Array.isArray(docentesProp) && docentesProp.length > 0) {
      setDocentes((prev) =>
        docentesProp.length >= prev.length ? docentesProp : prev
      );
    }
  }, [docentesProp]);

  useEffect(() => {
    if (Array.isArray(estudiantesProp) && estudiantesProp.length > 0) {
      setListaEstudiantes((prev) =>
        estudiantesProp.length >= prev.length ? estudiantesProp : prev
      );
      setCargandoEstudiantes(false);
    }
  }, [estudiantesProp]);

  useEffect(() => {
    if (Array.isArray(modulosProp) && modulosProp.length > 0) {
      setListaModulos(normalizarModulosCon123(modulosProp));
    }
  }, [modulosProp]);

  useEffect(() => {
    if (Array.isArray(empresasProp) && empresasProp.length > 0) {
      setListaEmpresas((prev) =>
        empresasProp.length >= prev.length ? empresasProp : prev
      );
    }
  }, [empresasProp]);

  useEffect(() => {
    const refrescarEmpresasDesdeEvento = (ev) => {
      const empNueva = ev?.detail?.empresa || ev?.detail;
      if (empNueva && obtenerIdEmpresa(empNueva) != null) {
        const idN = k(obtenerIdEmpresa(empNueva));
        setListaEmpresas((prev) => {
          const existe = prev.some((x) => k(obtenerIdEmpresa(x)) === idN);
          return existe
            ? prev.map((x) =>
                k(obtenerIdEmpresa(x)) === idN ? { ...x, ...empNueva } : x
              )
            : [empNueva, ...prev];
        });
      }
      invalidateApiCache("/empresas");
      api
        .get("/empresas", {
          params: { per_page: 500, todos: 1, all: true },
          headers: cabeceraAuth(),
        })
        .then((res) => {
          const l = extraerLista(res.data);
          if (l.length > 0) {
            MEM.empresas = l;
            setListaEmpresas(l);
          }
        })
        .catch(() => {});
    };

    window.addEventListener("empresas:actualizada", refrescarEmpresasDesdeEvento);
    return () =>
      window.removeEventListener(
        "empresas:actualizada",
        refrescarEmpresasDesdeEvento
      );
  }, []);

  useEffect(() => {
    let activo = true;
    const headers = cabeceraAuth();

    pedir("L::/docentes", () =>
      api.get("/docentes", {
        params: { per_page: 500, todos: 1, all: true },
        headers,
      })
    )
      .then((res) => {
        const d = extraerLista(res.data);
        if (d.length > 0) {
          MEM.docentes = d;
          if (activo) {
            setDocentes((prev) => (d.length >= prev.length ? d : prev));
          }
        }
      })
      .catch(() => {});

    if (listaEstRef.current.length === 0) setCargandoEstudiantes(true);
    pedir("L::/estudiantes?all=true", () =>
      api.get("/estudiantes", {
        params: { per_page: 1000, todos: 1, all: true },
        headers,
      })
    )
      .then((res) => {
        const l = extraerLista(res.data);
        if (l.length > 0) {
          MEM.estudiantes = l;
          if (activo) {
            setListaEstudiantes((prev) => (l.length >= prev.length ? l : prev));
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (activo) setCargandoEstudiantes(false);
      });

    if (!Array.isArray(modulosProp) || modulosProp.length === 0) {
      pedir("L::/modulos-profesionales", () =>
        api.get("/modulos-profesionales", { headers })
      )
        .then((res) => {
          const modsNorm = normalizarModulosCon123(extraerLista(res.data));
          MEM.modulos = modsNorm;
          if (activo) setListaModulos(modsNorm);
        })
        .catch(() => {});
    }

    pedir("L::/empresas", () =>
      api.get("/empresas", {
        params: { per_page: 500, todos: 1, all: true },
        headers,
      })
    )
      .then((res) => {
        const l = extraerLista(res.data);
        if (l.length > 0) {
          MEM.empresas = l;
          if (activo) {
            setListaEmpresas((prev) => (l.length >= prev.length ? l : prev));
          }
        }
      })
      .catch(() => {});

    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (seleccionManualDocenteRef.current) return;

    if (docenteInicial && !inicializoDocentePropRef.current) {
      const idProp = obtenerIdDocente(docenteInicial);
      if (idProp != null) {
        inicializoDocentePropRef.current = true;
        setDocenteSeleccionadoId(k(idProp));
        return;
      }
    }

    if (!docenteSeleccionadoId && docentes.length > 0) {
      setDocenteSeleccionadoId(k(obtenerIdDocente(docentes[0])));
    }
  }, [docenteInicial, docentes, docenteSeleccionadoId]);

  const moduloActual = useMemo(
    () =>
      listaModulos.find((m) => k(obtenerIdModulo(m)) === k(moduloId)) ||
      listaModulos[0] ||
      null,
    [listaModulos, moduloId]
  );

  const numModuloActual = useMemo(
    () => detectarNumeroModulo(moduloActual, 1),
    [moduloActual]
  );

  const docenteActual = useMemo(
    () =>
      docentes.find(
        (d) => k(obtenerIdDocente(d)) === k(docenteSeleccionadoId)
      ) || null,
    [docentes, docenteSeleccionadoId]
  );

  const fechaPorDefectoAnio = `${anio || new Date().getFullYear()}-${hoyISO().slice(5)}`;

  const limpiarAvisos = () => {
    setError("");
    setMensajeExito("");
  };

  const manejarCambioModulo = (nuevoModuloId) => {
    limpiarAvisos();
    setModuloId(nuevoModuloId);

    const encargadoDelModulo = docentePorModulo[k(nuevoModuloId)];
    if (encargadoDelModulo) {
      setDocenteSeleccionadoId(k(encargadoDelModulo));
    }
  };

  const manejarCambioDocenteDelModulo = (nuevoDocenteId) => {
    seleccionManualDocenteRef.current = true;
    limpiarAvisos();
    setDocenteSeleccionadoId(nuevoDocenteId ? k(nuevoDocenteId) : "");
  };

  const aplicarSnapshotAsignacion = (snap) => {
    setSeleccionados(snap.ids);
    setIdsIniciales(snap.ids);
    setObjetosAsignados(snap.objetos);
    setFechasInicio(snap.fechas);
    setFechasInicioIniciales(snap.fechas);
    setEmpresasPorEstudiante(snap.empresas);
    setEmpresasIniciales(snap.empresas);
    setRepresentantesPorEstudiante(snap.representantes || {});
    setRepresentantesIniciales(snap.representantes || {});
  };

  const construirSnapshotDesdeLocal = (
    docId = docenteSeleccionadoId,
    modId = moduloId
  ) => {
    const modObj =
      listaModulos.find((m) => k(obtenerIdModulo(m)) === k(modId)) || null;
    const numMod = detectarNumeroModulo(modObj, 1);

    const previosDelDocente = listaEstRef.current.filter((est) => {
      const idDocEst = extraerDocenteDeEstudiante(est);
      if (!docId || idDocEst == null) return false;
      if (k(idDocEst) !== k(docId)) return false;

      const idModEst = extraerModuloDeEstudiante(est);
      return !modId || idModEst == null || k(idModEst) === k(modId);
    });

    const ids = previosDelDocente
      .map((e) => obtenerIdEstudiante(e))
      .filter((id) => id != null)
      .map(k);

    const mapaFechas = {};
    const mapaEmpresas = {};
    const mapaRepresentantes = {};

    ids.forEach((idKey) => {
      const est = previosDelDocente.find(
        (item) => k(obtenerIdEstudiante(item)) === idKey
      );
      const guardada = leerRegistroLocalModulo(idKey, modId || "1", numMod);

      mapaFechas[idKey] =
        est?.fecha_inicio ||
        est?.pivot?.fecha_inicio ||
        guardada?.fecha_inicio ||
        fechaPorDefectoAnio;

      const empId =
        est?.id_empresa ??
        est?.empresa_id ??
        est?.pivot?.id_empresa ??
        guardada?.id_empresa ??
        empresaBaseId ??
        "";
      mapaEmpresas[idKey] = empId ? k(empId) : "";

      const representanteId =
        est?.id_representante_empresa ??
        est?.representante_empresa_id ??
        guardada?.id_representante_empresa ??
        "";
      mapaRepresentantes[idKey] = representanteId ? k(representanteId) : "";
    });

    return {
      ids,
      objetos: previosDelDocente,
      fechas: mapaFechas,
      empresas: mapaEmpresas,
      representantes: mapaRepresentantes,
    };
  };

  const armarSnapshot = (localSnap, listaApi) => {
    const combinadosMap = new Map();
    localSnap.objetos.forEach((est) => {
      const idEst = obtenerIdEstudiante(est);
      if (idEst != null) combinadosMap.set(k(idEst), est);
    });

    listaApi.forEach((item) => {
      const raw = typeof item === "object" && item !== null ? item : { id: item };
      const baseAlumno = raw?.estudiante || raw?.alumno || raw;
      const idEst = obtenerIdEstudiante(raw);
      if (idEst == null) return;

      const idKey = k(idEst);
      const previo = combinadosMap.get(idKey) || {};
      const tieneEmpresaEnRespuesta =
        Object.prototype.hasOwnProperty.call(raw, "id_empresa");
      const tieneRepresentanteEnRespuesta =
        Object.prototype.hasOwnProperty.call(raw, "id_representante_empresa");

      combinadosMap.set(idKey, {
        ...previo,
        ...baseAlumno,
        id_estudiante: idEst,
        fecha_inicio:
          raw?.fecha_inicio ??
          raw?.pivot?.fecha_inicio ??
          baseAlumno?.fecha_inicio ??
          previo?.fecha_inicio,
        id_empresa: tieneEmpresaEnRespuesta
          ? raw.id_empresa
          : raw?.empresa_id ??
            raw?.pivot?.id_empresa ??
            baseAlumno?.id_empresa ??
            previo?.id_empresa,
        id_representante_empresa: tieneRepresentanteEnRespuesta
          ? raw.id_representante_empresa
          : raw?.representante_empresa_id ??
            baseAlumno?.id_representante_empresa ??
            previo?.id_representante_empresa,
      });
    });

    const ids = Array.from(combinadosMap.keys());
    const mapaFechas = { ...localSnap.fechas };
    const mapaEmpresas = { ...localSnap.empresas };
    const mapaRepresentantes = { ...localSnap.representantes };

    ids.forEach((idKey) => {
      const item = combinadosMap.get(idKey);
      if (!mapaFechas[idKey]) {
        mapaFechas[idKey] =
          item?.fecha_inicio || item?.pivot?.fecha_inicio || fechaPorDefectoAnio;
      }
      if (Object.prototype.hasOwnProperty.call(item || {}, "id_empresa")) {
        mapaEmpresas[idKey] = item.id_empresa ? k(item.id_empresa) : "";
      } else if (!mapaEmpresas[idKey]) {
        const empId =
          item?.id_empresa ??
          item?.empresa_id ??
          item?.pivot?.id_empresa ??
          empresaBaseId ??
          "";
        mapaEmpresas[idKey] = empId ? k(empId) : "";
      }
      if (item?.id_representante_empresa != null) {
        mapaRepresentantes[idKey] = k(item.id_representante_empresa);
      } else if (
        Object.prototype.hasOwnProperty.call(item || {}, "id_representante_empresa")
      ) {
        mapaRepresentantes[idKey] = "";
      }
    });

    return {
      ids,
      objetos: Array.from(combinadosMap.values()),
      fechas: mapaFechas,
      empresas: mapaEmpresas,
      representantes: mapaRepresentantes,
      _t: Date.now(),
    };
  };

  useEffect(() => {
    if (!docenteSeleccionadoId && !moduloId) {
      aplicarSnapshotAsignacion({
        ids: [],
        objetos: [],
        fechas: {},
        empresas: {},
        representantes: {},
      });
      return;
    }

    const claveCache = `${moduloId || "all"}::${k(
      docenteSeleccionadoId || "none"
    )}::${anio || "all"}`;

    const cachedSnap = cacheAsignacionesRef.current.get(claveCache);
    if (cachedSnap && cachedSnap.ids.length > 0) {
      aplicarSnapshotAsignacion(cachedSnap);
      setCargandoAsignados(false);
      if (Date.now() - (cachedSnap._t || 0) < FRESCO_MS) return;
    } else {
      const snapInstantaneo = construirSnapshotDesdeLocal();
      aplicarSnapshotAsignacion(snapInstantaneo);
      setCargandoAsignados(snapInstantaneo.ids.length === 0);
    }

    let activo = true;
    traerAsignadosApi(docenteSeleccionadoId, moduloId, anio)
      .then((listaApi) => {
        if (!activo) return;
        const snapFinal = armarSnapshot(construirSnapshotDesdeLocal(), listaApi);
        cacheAsignacionesRef.current.set(claveCache, snapFinal);
        if (!hayCambiosRef.current) {
          aplicarSnapshotAsignacion(snapFinal);
        }
      })
      .catch(() => {
        if (!activo || cachedSnap) return;
        cacheAsignacionesRef.current.set(claveCache, {
          ...construirSnapshotDesdeLocal(),
          _t: Date.now(),
        });
      })
      .finally(() => {
        if (activo) setCargandoAsignados(false);
      });

    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docenteSeleccionadoId, moduloId, anio]);

  useEffect(() => {
    if (!docenteSeleccionadoId && !moduloId) return;
    const clave = `${moduloId || "all"}::${k(
      docenteSeleccionadoId || "none"
    )}::${anio || "all"}`;
    if (cacheAsignacionesRef.current.has(clave) || hayCambiosRef.current) return;
    aplicarSnapshotAsignacion(construirSnapshotDesdeLocal());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listaEstudiantes]);

  const docentesFiltrados = useMemo(() => {
    const q = busquedaDocente.trim().toLowerCase();
    if (!q) return docentes;
    return docentes.filter((d) =>
      [nombreDe(d), especialidadDocenteDe(d), correoDe(d)]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [docentes, busquedaDocente]);

  const mapa = useMemo(() => {
    const m = new Map();
    listaEstudiantes.forEach((e) => m.set(k(obtenerIdEstudiante(e)), e));
    objetosAsignados.forEach((e) => {
      const idKey = k(obtenerIdEstudiante(e));
      m.set(idKey, { ...(m.get(idKey) || {}), ...e });
    });
    return m;
  }, [listaEstudiantes, objetosAsignados]);

  const mapaEmpresas = useMemo(() => {
    const m = new Map();
    listaEmpresas.forEach((emp) => m.set(k(obtenerIdEmpresa(emp)), emp));
    return m;
  }, [listaEmpresas]);

  const programasEstudio = useMemo(
    () => [
      "Todos",
      ...Array.from(
        new Set(listaEstudiantes.map(programaDe).filter(Boolean))
      ).sort(),
    ],
    [listaEstudiantes]
  );

  const setSel = useMemo(() => new Set(seleccionados.map(k)), [seleccionados]);
  const setIni = useMemo(() => new Set(idsIniciales.map(k)), [idsIniciales]);
  const totalEstudiantesRegistrados = listaEstudiantes.length;

  const indiceBusqueda = useMemo(() => {
    const m = new Map();
    listaEstudiantes.forEach((est) => {
      m.set(
        k(obtenerIdEstudiante(est)),
        [nombreDe(est), dniDe(est), correoDe(est), programaDe(est)]
          .join(" ")
          .toLowerCase()
      );
    });
    return m;
  }, [listaEstudiantes]);

  const estudiantesElegibles = useMemo(
    () =>
      listaEstudiantes.filter(
        (est) =>
          !setSel.has(k(obtenerIdEstudiante(est))) &&
          est?.practica_activa !== true
      ),
    [listaEstudiantes, setSel]
  );

  const totalDisponibles = estudiantesElegibles.length;

  const disponibles = useMemo(() => {
    const q = busquedaDispDif.trim().toLowerCase();
    return estudiantesElegibles.filter((est) => {
      const texto = indiceBusqueda.get(k(obtenerIdEstudiante(est))) ?? "";
      return (
        (!q || texto.includes(q)) &&
        (programaEstudio === "Todos" || programaDe(est) === programaEstudio)
      );
    });
  }, [estudiantesElegibles, indiceBusqueda, busquedaDispDif, programaEstudio]);

  const asignados = useMemo(() => {
    const q = busquedaAsigDif.trim().toLowerCase();
    return seleccionados
      .map((id) => mapa.get(k(id)) || { id, nombres: `Estudiante #${id}` })
      .filter((est) => coincide(est, q));
  }, [seleccionados, mapa, busquedaAsigDif]);

  const idsAsignadosConEmpresa = useMemo(
    () =>
      new Set(
        asignados
          .filter((est) => {
            const id = k(obtenerIdEstudiante(est));
            const empresaId = Object.prototype.hasOwnProperty.call(
              empresasPorEstudiante,
              id
            )
              ? empresasPorEstudiante[id]
              : est.id_empresa ?? est.empresa_id ?? est.pivot?.id_empresa ?? "";
            return Boolean(empresaId);
          })
          .map((est) => k(obtenerIdEstudiante(est)))
      ),
    [asignados, empresasPorEstudiante]
  );

  const asignadosConEmpresa = useMemo(
    () =>
      asignados.filter((est) =>
        idsAsignadosConEmpresa.has(k(obtenerIdEstudiante(est)))
      ),
    [asignados, idsAsignadosConEmpresa]
  );

  const asignadosSinEmpresa = useMemo(
    () =>
      asignados.filter(
        (est) => !idsAsignadosConEmpresa.has(k(obtenerIdEstudiante(est)))
      ),
    [asignados, idsAsignadosConEmpresa]
  );

  const agregados = seleccionados.filter((id) => !setIni.has(k(id))).length;
  const quitados = idsIniciales.filter((id) => !setSel.has(k(id))).length;
  const detallesModificados = seleccionados.filter(
    (id) =>
      setIni.has(k(id)) &&
      ((fechasInicio[k(id)] || "") !== (fechasInicioIniciales[k(id)] || "") ||
        (empresasPorEstudiante[k(id)] || "") !==
          (empresasIniciales[k(id)] || "") ||
        (representantesPorEstudiante[k(id)] || "") !==
          (representantesIniciales[k(id)] || ""))
  ).length;
  const hayCambios = agregados + quitados + detallesModificados > 0;
  hayCambiosRef.current = hayCambios;

  useEffect(() => {
    setFiltroPracticas("todos");
  }, [docenteSeleccionadoId, moduloId, anio]);

  useEffect(() => {
    setLimiteDisp(PAGINA_DISP);
  }, [busquedaDispDif, programaEstudio]);

  // ==========================================================================
  // 5. ACCIONES DE ASIGNACIÓN, EMPRESA, CONTACTO Y GUARDADO EN API
  // ==========================================================================

  const construirFilasDetalle = (
    idsLista,
    mapaEmp,
    mapaFech,
    mapaRep = representantesPorEstudiante
  ) => {
    const nombreMod = nombreModuloDe(moduloActual) || `Módulo ${moduloId || 1}`;
    const nombreDoc = nombreDe(docenteActual) || "Asesor EFSRT";
    const idModNormalizado = normalizarIdApi(moduloId);
    const idDocNormalizado = normalizarIdApi(docenteSeleccionadoId);

    return idsLista.map((id) => {
      const key = k(id);
      const estObj = mapa.get(key) || { id_estudiante: id };
      const empIdStr = mapaEmp[key] ?? empresaBaseId ?? "";
      const empObj = empIdStr ? mapaEmpresas.get(k(empIdStr)) : null;
      const representanteId = mapaRep[key] || "";
      const representante = empObj?.representantes?.find(
        (item) => k(item.id_representante_empresa) === k(representanteId)
      );

      return {
        id_estudiante: normalizarIdApi(id),
        nombres: nombresDe(estObj) || nombreDe(estObj) || `Estudiante #${id}`,
        apellidos: apellidosDe(estObj),
        dni: dniDe(estObj),
        programa_estudios: programaDe(estObj),
        id_docente: idDocNormalizado,
        id_docente_asesor: idDocNormalizado,
        docente_responsable: nombreDoc,
        id_modulo: idModNormalizado,
        numero_modulo: numModuloActual,
        nombre_modulo: nombreMod,
        id_empresa: normalizarIdApi(empIdStr),
        empresa_nombre: empObj ? nombreEmpresaDe(empObj) : "",
        empresa_institucion: empObj ? nombreEmpresaDe(empObj) : "",
        ubicacion: empObj ? ubicacionEmpresaDe(empObj) : "",
        id_representante_empresa: normalizarIdApi(representanteId),
        representante_empresa_nombre: representante?.nombre || "",
        representante_empresa_cargo: representante?.cargo || "",
        representante_empresa_telefono: representante?.telefono || "",
        representante_empresa_correo: representante?.correo || "",
        fecha_inicio: mapaFech[key] || fechaPorDefectoAnio,
        periodo_academico: `${anio}-II`,
        anio: Number(anio),
      };
    });
  };

  const notificarTiempoReal = (
    idsLista,
    mapaEmp,
    mapaFech,
    confirmadoServidor = false,
    mapaRep = representantesPorEstudiante
  ) => {
    const alcanceKey = `${k(docenteSeleccionadoId || "none")}::${k(
      moduloId || "1"
    )}::${anio}`;

    emitirEventoTiempoRealEmpresas({
      alcanceKey,
      id_docente: docenteSeleccionadoId || null,
      docente_responsable: nombreDe(docenteActual) || "Asesor EFSRT",
      id_modulo: moduloId || null,
      numero_modulo: numModuloActual,
      nombre_modulo: nombreModuloDe(moduloActual) || `Módulo ${moduloId || 1}`,
      anio: Number(anio),
      confirmadoServidor,
      asignaciones: construirFilasDetalle(idsLista, mapaEmp, mapaFech, mapaRep),
    });
  };

  const agregar = (id) => {
    const key = k(id);
    if (setSel.has(key)) return;
    limpiarAvisos();

    const fechaAsignada = fechasInicio[key] || fechaPorDefectoAnio;
    const empresaAsignada =
      empresasPorEstudiante[key] !== undefined && empresasPorEstudiante[key] !== ""
        ? k(empresasPorEstudiante[key])
        : empresaBaseId
        ? k(empresaBaseId)
        : "";

    const nextIds = [...seleccionados, key];
    const nextFechas = { ...fechasInicio, [key]: fechaAsignada };
    const nextEmpresas = { ...empresasPorEstudiante, [key]: empresaAsignada };

    setSeleccionados(nextIds);
    setFechasInicio(nextFechas);
    setEmpresasPorEstudiante(nextEmpresas);
    setDrawerAbierto(true);
    notificarTiempoReal(nextIds, nextEmpresas, nextFechas, false);
  };

  const quitar = (id) => {
    const key = k(id);
    limpiarAvisos();
    const nextIds = seleccionados.filter((x) => k(x) !== key);
    setSeleccionados(nextIds);
    notificarTiempoReal(nextIds, empresasPorEstudiante, fechasInicio, false);
  };

  const cambiarFechaEstudiante = (id, nuevaFecha) => {
    const key = k(id);
    limpiarAvisos();
    const nextFechas = { ...fechasInicio, [key]: nuevaFecha };
    setFechasInicio(nextFechas);
    if (setSel.has(key)) {
      notificarTiempoReal(seleccionados, empresasPorEstudiante, nextFechas, false);
    }
  };

  const cambiarEmpresaEstudiante = (id, nuevaEmpresaId) => {
    const key = k(id);
    limpiarAvisos();
    const nextEmpresas = { ...empresasPorEstudiante, [key]: nuevaEmpresaId };
    const empresaNueva = nuevaEmpresaId ? mapaEmpresas.get(k(nuevaEmpresaId)) : null;
    const representanteActual = representantesPorEstudiante[key];
    const contactoSigueVinculado = empresaNueva?.representantes?.some(
      (item) => k(item.id_representante_empresa) === k(representanteActual)
    );
    const nextRepresentantes = {
      ...representantesPorEstudiante,
      [key]: contactoSigueVinculado ? representanteActual : "",
    };

    setEmpresasPorEstudiante(nextEmpresas);
    setRepresentantesPorEstudiante(nextRepresentantes);
    if (setSel.has(key)) {
      notificarTiempoReal(
        seleccionados,
        nextEmpresas,
        fechasInicio,
        false,
        nextRepresentantes
      );
    }
  };

  const cambiarRepresentanteEstudiante = (id, nuevoRepresentanteId) => {
    const key = k(id);
    limpiarAvisos();
    const nextRepresentantes = {
      ...representantesPorEstudiante,
      [key]: nuevoRepresentanteId,
    };
    setRepresentantesPorEstudiante(nextRepresentantes);
    if (setSel.has(key)) {
      notificarTiempoReal(
        seleccionados,
        empresasPorEstudiante,
        fechasInicio,
        false,
        nextRepresentantes
      );
    }
  };

  const aplicarEmpresaBaseATodos = (empId) => {
    limpiarAvisos();
    setEmpresaBaseId(empId);
    const nextEmpresas = { ...empresasPorEstudiante };
    const nextRepresentantes = { ...representantesPorEstudiante };
    const empresaNueva = empId ? mapaEmpresas.get(k(empId)) : null;

    seleccionados.forEach((id) => {
      const key = k(id);
      nextEmpresas[key] = empId;
      const actual = nextRepresentantes[key];
      const valido = empresaNueva?.representantes?.some(
        (item) => k(item.id_representante_empresa) === k(actual)
      );
      if (!valido) nextRepresentantes[key] = "";
    });

    setEmpresasPorEstudiante(nextEmpresas);
    setRepresentantesPorEstudiante(nextRepresentantes);
    if (seleccionados.length > 0) {
      notificarTiempoReal(
        seleccionados,
        nextEmpresas,
        fechasInicio,
        false,
        nextRepresentantes
      );
    }
  };

  const aplicarFechaBaseATodos = (nuevaFecha) => {
    if (!nuevaFecha) return;
    limpiarAvisos();
    const nextFechas = { ...fechasInicio };
    seleccionados.forEach((id) => {
      nextFechas[k(id)] = nuevaFecha;
    });
    setFechasInicio(nextFechas);
    if (seleccionados.length > 0) {
      notificarTiempoReal(seleccionados, empresasPorEstudiante, nextFechas, false);
    }
  };

  const agregarVisibles = () => {
    if (disponibles.length === 0) return;
    limpiarAvisos();

    const ya = new Set(seleccionados.map(k));
    const nuevosIds = disponibles
      .map((est) => k(obtenerIdEstudiante(est)))
      .filter((idKey) => !ya.has(idKey));
    if (nuevosIds.length === 0) return;

    const nextIds = [...seleccionados, ...nuevosIds];
    const nextFechas = { ...fechasInicio };
    const nextEmpresas = { ...empresasPorEstudiante };
    const nextRepresentantes = { ...representantesPorEstudiante };

    nuevosIds.forEach((idKey) => {
      if (!nextFechas[idKey]) nextFechas[idKey] = fechaPorDefectoAnio;
      if (!nextEmpresas[idKey]) {
        nextEmpresas[idKey] = empresaBaseId ? k(empresaBaseId) : "";
      }
      if (!nextRepresentantes[idKey]) nextRepresentantes[idKey] = "";
    });

    setSeleccionados(nextIds);
    setFechasInicio(nextFechas);
    setEmpresasPorEstudiante(nextEmpresas);
    setRepresentantesPorEstudiante(nextRepresentantes);
    setDrawerAbierto(true);
    notificarTiempoReal(nextIds, nextEmpresas, nextFechas, false, nextRepresentantes);
  };

  const quitarVisibles = () => {
    if (asignados.length === 0) return;
    limpiarAvisos();
    const idsAQuitar = new Set(asignados.map((e) => k(obtenerIdEstudiante(e))));
    const nextIds = seleccionados.filter((id) => !idsAQuitar.has(k(id)));
    setSeleccionados(nextIds);
    notificarTiempoReal(nextIds, empresasPorEstudiante, fechasInicio, false);
  };

  const guardarAsignacion = async () => {
    if (!moduloId) {
      setError("Selecciona el módulo (Módulo I, II o III) antes de guardar.");
      return;
    }
    if (!docenteSeleccionadoId) {
      setError("Selecciona el docente asesor encargado de este módulo.");
      return;
    }
    if (!anio) {
      setError("Selecciona el año de la asignación.");
      return;
    }

    const sinFecha = seleccionados.find((id) => !fechasInicio[k(id)]);
    if (sinFecha) {
      const estSinFecha = mapa.get(k(sinFecha));
      setError(
        `Define la fecha en que comienza ${
          nombreDe(estSinFecha) || "el estudiante"
        }.`
      );
      return;
    }

    setGuardando(true);
    limpiarAvisos();

    try {
      const headers = cabeceraAuth();
      const nombreMod = nombreModuloDe(moduloActual) || `Módulo ${moduloId}`;
      const nombreDoc = nombreDe(docenteActual) || "Asesor EFSRT";
      const idModNum = normalizarIdApi(moduloId);
      const idDocNum = normalizarIdApi(docenteSeleccionadoId);

      const asignacionesDetalladas = construirFilasDetalle(
        seleccionados,
        empresasPorEstudiante,
        fechasInicio,
        representantesPorEstudiante
      );

      const payload = {
        id_modulo: idModNum,
        numero_modulo: numModuloActual,
        nombre_modulo: nombreMod,
        id_docente: idDocNum,
        id_docente_asesor: idDocNum,
        id_empresa: normalizarIdApi(empresaBaseId),
        periodo_academico: `${anio}-II`,
        anio: Number(anio),
        estudiantes: seleccionados.map(normalizarIdApi),
        asignaciones: asignacionesDetalladas,
      };

      await api.post(
        `/docentes/${docenteSeleccionadoId}/asignar-estudiantes`,
        payload,
        { headers }
      );

      setDocentePorModulo((prev) => ({
        ...prev,
        [k(moduloId)]: k(docenteSeleccionadoId),
      }));

      for (const keyCache of Array.from(cacheAsignacionesRef.current.keys())) {
        if (keyCache.includes(`::${k(docenteSeleccionadoId)}::`)) {
          cacheAsignacionesRef.current.delete(keyCache);
        }
      }

      const claveCache = `${moduloId}::${k(docenteSeleccionadoId)}::${anio}`;
      cacheAsignacionesRef.current.set(claveCache, {
        ids: [...seleccionados],
        objetos: seleccionados.map((id) => mapa.get(k(id)) || { id }),
        fechas: { ...fechasInicio },
        empresas: { ...empresasPorEstudiante },
        representantes: { ...representantesPorEstudiante },
        _t: Date.now(),
      });

      asignacionesDetalladas.forEach((item) => {
        guardarRegistroLocalModulo(
          item.id_estudiante,
          k(item.id_modulo),
          item.numero_modulo,
          {
            ...item,
            estado_registro: "Por verificar",
            actualizado_en: new Date().toISOString(),
          }
        );
      });

      invalidateApiCache("/asignaciones-asesores");
      invalidateApiCache("/empresas");

      emitirEventoTiempoRealEmpresas({
        alcanceKey: `${k(docenteSeleccionadoId)}::${k(moduloId)}::${anio}`,
        id_modulo: moduloId,
        numero_modulo: numModuloActual,
        nombre_modulo: nombreMod,
        id_docente: docenteSeleccionadoId,
        docente_responsable: nombreDoc,
        anio: Number(anio),
        confirmadoServidor: true,
        asignaciones: asignacionesDetalladas,
      });

      setIdsIniciales([...seleccionados]);
      setFechasInicioIniciales({ ...fechasInicio });
      setEmpresasIniciales({ ...empresasPorEstudiante });
      setRepresentantesIniciales({ ...representantesPorEstudiante });
      setDrawerAbierto(false);
      setMensajeExito(
        `Expediente, empresa, representante y asesor guardados para ${nombreMod} (${anio}) · Asesor: ${nombreDoc}.`
      );
      await onGuardadoExitoso?.();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar la asignación del módulo y expediente."
      );
    } finally {
      setGuardando(false);
    }
  };

  // ==========================================================================
  // 6. TEMA Y SUBCOMPONENTES VISUALES
  // ==========================================================================

  const t = darkMode
    ? {
        card: "bg-[#1e293b] border-slate-700 text-slate-100",
        borde: "border-slate-700",
        panel: "bg-[#0f172a]/50",
        suave: "bg-slate-800/70",
        texto2: "text-slate-400",
        hover: "hover:bg-slate-800/80",
        campo:
          "bg-[#0f172a] border-slate-700 text-slate-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
        boton:
          "bg-[#1e293b] border-slate-700 text-slate-200 hover:bg-slate-800",
        avatar: "bg-blue-950 text-blue-300 border border-blue-800/50",
        divide: "divide-slate-700",
        th: "bg-slate-800/90 text-slate-300",
      }
    : {
        card: "bg-white border-slate-200 text-slate-800",
        borde: "border-slate-200",
        panel: "bg-[#f8fafc]",
        suave: "bg-[#f8fafc]",
        texto2: "text-slate-500",
        hover: "hover:bg-slate-50",
        campo:
          "bg-white border-slate-200 text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
        boton:
          "bg-white border-slate-200 text-slate-600 hover:bg-slate-50",
        avatar: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/10",
        divide: "divide-slate-200",
        th: "bg-[#f8fafc] text-slate-500",
      };

  const aRomano = (n) => ["", "I", "II", "III"][n] || String(n);

  const [hdrMontado, setHdrMontado] = useState(false);
  useEffect(() => {
    const tm = setTimeout(() => setHdrMontado(true), 150);
    return () => clearTimeout(tm);
  }, []);

  const idxModulo = Math.max(
    0,
    listaModulos.findIndex((m) => k(obtenerIdModulo(m)) === k(moduloId))
  );

  const [colapsados, setColapsados] = useState({});
  const [docentesAbierto, setDocentesAbierto] = useState(true);
  const alternarGrupo = (clave) =>
    setColapsados((prev) => ({ ...prev, [clave]: !prev[clave] }));

  const tieneEmpresa = (id) => {
    const key = k(id);
    const est = mapa.get(key) || {};
    const valor = Object.prototype.hasOwnProperty.call(empresasPorEstudiante, key)
      ? empresasPorEstudiante[key]
      : est.id_empresa ?? est.empresa_id ?? est.pivot?.id_empresa ?? "";
    return Boolean(valor);
  };
  const totalAsig = seleccionados.length;
  const totalConEmpresa = seleccionados.filter(tieneEmpresa).length;
  const totalSinEmpresa = totalAsig - totalConEmpresa;
  const pctCobertura = totalAsig ? Math.round((totalConEmpresa / totalAsig) * 100) : 0;

  const modulosDeDocente = (idDoc) =>
    listaModulos
      .filter((m) => docentePorModulo[k(obtenerIdModulo(m))] === k(idDoc))
      .map((m) => detectarNumeroModulo(m, 1));

  const descartarCambios = () => {
    limpiarAvisos();
    setSeleccionados(idsIniciales);
    setFechasInicio(fechasInicioIniciales);
    setEmpresasPorEstudiante(empresasIniciales);
    setRepresentantesPorEstudiante(representantesIniciales);
    notificarTiempoReal(
      idsIniciales,
      empresasIniciales,
      fechasInicioIniciales,
      false,
      representantesIniciales
    );
  };

  const campoBusqueda = (valor, cambiar, placeholder) => (
    <div
      className={`flex flex-1 items-center rounded-xl border px-3 py-2 transition ${t.campo}`}
    >
      <Search className={`mr-2 h-4 w-4 shrink-0 ${t.texto2}`} />
      <input
        type="text"
        value={valor}
        onChange={(e) => cambiar(e.target.value)}
        placeholder={placeholder}
        className="w-full border-none bg-transparent text-sm text-current outline-none placeholder:text-slate-400 focus:ring-0"
      />
      {valor && (
        <button
          type="button"
          onClick={() => cambiar("")}
          aria-label="Limpiar búsqueda"
          className={`ml-1 ${t.texto2} hover:text-current`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  const vacio = (Icono, titulo, texto) => (
    <div
      className={`flex min-h-[240px] flex-col items-center justify-center px-6 py-10 text-center ${t.texto2}`}
    >
      <div className="mb-3 rounded-2xl bg-blue-500/10 p-3.5 text-blue-600">
        <Icono className="h-6 w-6" />
      </div>
      <p className="text-sm font-semibold text-current">{titulo}</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed">{texto}</p>
    </div>
  );

  const etiquetaCampo = (Icono, color, texto) => (
    <span
      className={`mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold ${t.texto2}`}
    >
      <Icono className={`h-3.5 w-3.5 ${color}`} />
      {texto}
    </span>
  );

  const [arrastrando, setArrastrando] = useState(false);

  const bonito = (s = "") =>
    s
      .toLocaleLowerCase("es")
      .replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toLocaleUpperCase("es"));

  const aFecha = (iso) => new Date(`${iso}T00:00:00`);
  const sumarDias = (n) => {
    const d = aFecha(hoyISO());
    d.setDate(d.getDate() + n);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
  };
  const proximoLunes = () => sumarDias(((8 - aFecha(hoyISO()).getDay()) % 7) || 7);
  const fmtFecha = (iso) => {
    if (!iso) return "Sin fecha";
    const d = aFecha(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("es-PE", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };
  const relativoFecha = (iso) => {
    if (!iso) return "Elige una fecha";
    const dif = Math.round((aFecha(iso) - aFecha(hoyISO())) / 86400000);
    if (Number.isNaN(dif)) return "";
    if (dif === 0) return "Es hoy";
    if (dif === 1) return "Mañana";
    if (dif === -1) return "Ayer";
    return dif > 0 ? `Dentro de ${dif} días` : `Hace ${-dif} días`;
  };

  const empresasFrecuentes = (() => {
    const conteo = {};
    seleccionados.forEach((id) => {
      const e = empresasPorEstudiante[k(id)];
      if (e) conteo[e] = (conteo[e] || 0) + 1;
    });
    if (empresaBaseId) conteo[k(empresaBaseId)] = (conteo[k(empresaBaseId)] || 0) + 1;
    return Object.entries(conteo)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([idEmp]) => mapaEmpresas.get(idEmp))
      .filter(Boolean);
  })();

  const nuevosIds = seleccionados.filter((id) => !setIni.has(k(id)));

  // Tarjeta de estudiante asignado
  const tarjetaAsignado = (est) => {
    const id = obtenerIdEstudiante(est);
    const key = k(id);
    const nombre = bonito(nombreDe(est) || "Estudiante");
    const esNuevo = !setIni.has(key);
    const fechaEst = fechasInicio[key] || fechaPorDefectoAnio;
    const empEst = empresasPorEstudiante[key] ?? "";
    const empContactoId = empEst || empresaBaseId;
    const empresaContacto = empContactoId
      ? mapaEmpresas.get(k(empContactoId))
      : null;
    const empresaSel = empEst ? mapaEmpresas.get(k(empEst)) : null;
    const contactosEmpresa = empresaContacto?.representantes || [];
    const representanteEst = representantesPorEstudiante[key] ?? "";

    const pasos = [
      { txt: "Empresa", ok: Boolean(empEst) },
      {
        txt: "Contacto",
        ok:
          Boolean(representanteEst) ||
          (Boolean(empEst) && contactosEmpresa.length === 0),
      },
      { txt: "Inicio", ok: Boolean(fechaEst) },
    ];
    const completo = pasos.every((p) => p.ok);
    const atajosFecha = [
      ["Hoy", hoyISO()],
      ["Próx. lunes", proximoLunes()],
      ["En 1 semana", sumarDias(7)],
    ];

    return (
      <li
        key={key}
        className={`flex flex-col justify-between overflow-hidden rounded-2xl border border-l-4 transition hover:shadow-sm ${t.card} ${
          completo
            ? "border-l-emerald-500"
            : empEst
            ? "border-l-blue-600"
            : "border-l-blue-500"
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-3 px-4 pt-4">
            <div className="flex min-w-0 items-center gap-3">
              <AvatarEstudiante
                estudiante={est}
                className="h-10 w-10 shrink-0 rounded-full text-xs font-bold"
                fallbackClassName={t.avatar}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="truncate text-sm font-bold">{nombre}</p>
                  {esNuevo && (
                    <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                      Nuevo
                    </span>
                  )}
                </div>
                <p className={`truncate text-xs ${t.texto2}`}>
                  <span className="font-mono">{dniDe(est)}</span>
                  {programaDe(est) ? ` · ${bonito(programaDe(est))}` : ""}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <ol className="hidden items-center gap-1 sm:flex" aria-label="Progreso">
                {pasos.map((p) => (
                  <li
                    key={p.txt}
                    title={p.txt}
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      p.ok
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-slate-500/10 text-slate-500"
                    }`}
                  >
                    {p.ok ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <span className="h-2 w-2 rounded-full border border-current" />
                    )}
                    <span>{p.txt}</span>
                  </li>
                ))}
              </ol>

              <button
                type="button"
                disabled={guardando}
                onClick={() => quitar(id)}
                aria-label={`Quitar ${nombre}`}
                title="Quitar del módulo"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className={`mt-3.5 space-y-3 border-t px-4 pb-4 pt-3.5 ${t.borde}`}>
            <div>
              {etiquetaCampo(Building2, "text-blue-600", "1 · Empresa de prácticas")}
              {empresaSel ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/60 px-3 py-2 dark:border-blue-800/40 dark:bg-blue-950/30">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                    {iniciales(nombreEmpresaDe(empresaSel))}
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-xs font-bold">
                      {nombreEmpresaDe(empresaSel)}
                    </span>
                    <span className={`block truncate text-[11px] ${t.texto2}`}>
                      {ubicacionEmpresaDe(empresaSel) || "Sin ubicación registrada"}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => cambiarEmpresaEstudiante(id, "")}
                    aria-label="Cambiar empresa"
                    title="Cambiar empresa"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-blue-500/10 hover:text-blue-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <select
                    value={empEst}
                    disabled={guardando}
                    onChange={(e) => cambiarEmpresaEstudiante(id, e.target.value)}
                    aria-label={`Empresa de ${nombre}`}
                    className={`w-full cursor-pointer truncate rounded-xl border px-3 py-2 text-xs font-semibold outline-none transition ${t.campo}`}
                  >
                    <option value="">Seleccionar empresa...</option>
                    {listaEmpresas.map((emp) => {
                      const idEmp = obtenerIdEmpresa(emp);
                      return (
                        <option key={k(idEmp)} value={k(idEmp)}>
                          {nombreEmpresaDe(emp) || `Empresa #${idEmp}`}
                        </option>
                      );
                    })}
                  </select>
                  {empresasFrecuentes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {empresasFrecuentes.map((emp) => (
                        <button
                          key={k(obtenerIdEmpresa(emp))}
                          type="button"
                          disabled={guardando}
                          onClick={() =>
                            cambiarEmpresaEstudiante(id, k(obtenerIdEmpresa(emp)))
                          }
                          className="inline-flex max-w-[165px] items-center gap-1 rounded-full border border-blue-200 bg-blue-50/70 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white dark:border-blue-800 dark:bg-blue-950/40"
                        >
                          <Building2 className="h-3 w-3 shrink-0" />
                          <span className="truncate">{nombreEmpresaDe(emp)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                {etiquetaCampo(UserCheck, "text-blue-600", "2 · Contacto")}
                {contactosEmpresa.length === 0 ? (
                  <p
                    className={`flex min-h-[42px] items-center rounded-xl border px-3 py-2 text-[11px] ${t.borde} ${t.suave} ${t.texto2}`}
                  >
                    {empEst
                      ? "Sin contactos registrados"
                      : "Elige empresa primero"}
                  </p>
                ) : (
                  <select
                    value={representanteEst}
                    disabled={guardando}
                    onChange={(e) => cambiarRepresentanteEstudiante(id, e.target.value)}
                    aria-label={`Representante de empresa para ${nombre}`}
                    className={`w-full cursor-pointer truncate rounded-xl border px-3 py-2 text-xs font-semibold outline-none transition ${t.campo}`}
                  >
                    <option value="">Elegir contacto...</option>
                    {contactosEmpresa.map((contacto) => (
                      <option
                        key={contacto.id_representante_empresa}
                        value={k(contacto.id_representante_empresa)}
                      >
                        {contacto.nombre}
                        {contacto.cargo ? ` · ${contacto.cargo}` : ""}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="min-w-0">
                {etiquetaCampo(CalendarDays, "text-emerald-600", "3 · Inicio")}
                <div
                  className={`relative flex items-center gap-2 rounded-xl border px-3 py-1.5 ${t.campo}`}
                >
                  <CalendarDays className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-xs font-bold">
                      {fmtFecha(fechaEst)}
                    </span>
                    <span className={`block text-[10px] ${t.texto2}`}>
                      {relativoFecha(fechaEst)}
                    </span>
                  </span>
                  <input
                    type="date"
                    value={fechaEst}
                    disabled={guardando}
                    onChange={(e) => cambiarFechaEstudiante(id, e.target.value)}
                    onClick={(e) => {
                      try {
                        e.currentTarget.showPicker?.();
                      } catch {
                        /* fallback */
                      }
                    }}
                    aria-label={`Fecha de inicio de ${nombre}`}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={`flex flex-wrap items-center gap-1.5 border-t px-4 py-2.5 ${t.borde} ${t.suave}`}>
          <span className={`mr-1 text-[10px] font-semibold ${t.texto2}`}>Inicio rápido:</span>
          {atajosFecha.map(([txt, valor]) => (
            <button
              key={txt}
              type="button"
              disabled={guardando}
              onClick={() => cambiarFechaEstudiante(id, valor)}
              className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
                fechaEst === valor
                  ? "border-blue-600 bg-blue-600 text-white"
                  : `${t.card} ${t.texto2} ${t.hover}`
              }`}
            >
              {txt}
            </button>
          ))}
        </div>
      </li>
    );
  };

  // Tabla compacta de estudiantes asignados
  const tablaAsignados = (lista) => (
    <div className={`mt-3 overflow-x-auto rounded-2xl border ${t.card}`}>
      <table className="w-full min-w-[780px] border-collapse text-left text-xs">
        <thead>
          <tr className={`border-b text-[11px] font-semibold uppercase tracking-wider ${t.borde} ${t.th}`}>
            <th className="px-4 py-3">Estudiante</th>
            <th className="px-3 py-3">Empresa de prácticas</th>
            <th className="px-3 py-3">Contacto / Representante</th>
            <th className="px-3 py-3">Inicio de prácticas</th>
            <th className="px-3 py-3 text-right">Acción</th>
          </tr>
        </thead>
        <tbody className={`divide-y ${t.divide}`}>
          {lista.map((est) => {
            const id = obtenerIdEstudiante(est);
            const key = k(id);
            const nombre = bonito(nombreDe(est) || "Estudiante");
            const esNuevo = !setIni.has(key);
            const fechaEst = fechasInicio[key] || fechaPorDefectoAnio;
            const empEst = empresasPorEstudiante[key] ?? "";
            const empContactoId = empEst || empresaBaseId;
            const empresaContacto = empContactoId
              ? mapaEmpresas.get(k(empContactoId))
              : null;
            const contactosEmpresa = empresaContacto?.representantes || [];
            const representanteEst = representantesPorEstudiante[key] ?? "";

            return (
              <tr key={key} className={`transition ${t.hover}`}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <AvatarEstudiante
                      estudiante={est}
                      className="h-9 w-9 shrink-0 rounded-full text-xs font-bold"
                      fallbackClassName={t.avatar}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-bold">{nombre}</span>
                        {esNuevo && (
                          <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600">
                            Nuevo
                          </span>
                        )}
                      </div>
                      <p className={`truncate text-[11px] ${t.texto2}`}>
                        <span className="font-mono">{dniDe(est)}</span>
                        {programaDe(est) ? ` · ${bonito(programaDe(est))}` : ""}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-3 py-3">
                  <select
                    value={empEst}
                    disabled={guardando}
                    onChange={(e) => cambiarEmpresaEstudiante(id, e.target.value)}
                    aria-label={`Empresa de ${nombre}`}
                    className={`w-full max-w-[230px] cursor-pointer truncate rounded-xl border px-2.5 py-1.5 text-xs font-semibold outline-none transition ${t.campo}`}
                  >
                    <option value="">Sin empresa...</option>
                    {listaEmpresas.map((emp) => {
                      const idEmp = obtenerIdEmpresa(emp);
                      return (
                        <option key={k(idEmp)} value={k(idEmp)}>
                          {nombreEmpresaDe(emp) || `Empresa #${idEmp}`}
                        </option>
                      );
                    })}
                  </select>
                </td>

                <td className="px-3 py-3">
                  {contactosEmpresa.length === 0 ? (
                    <span className={`text-[11px] ${t.texto2}`}>
                      {empEst ? "Sin contactos" : "—"}
                    </span>
                  ) : (
                    <select
                      value={representanteEst}
                      disabled={guardando}
                      onChange={(e) =>
                        cambiarRepresentanteEstudiante(id, e.target.value)
                      }
                      aria-label={`Contacto de ${nombre}`}
                      className={`w-full max-w-[200px] cursor-pointer truncate rounded-xl border px-2.5 py-1.5 text-xs font-semibold outline-none transition ${t.campo}`}
                    >
                      <option value="">Elegir contacto...</option>
                      {contactosEmpresa.map((contacto) => (
                        <option
                          key={contacto.id_representante_empresa}
                          value={k(contacto.id_representante_empresa)}
                        >
                          {contacto.nombre}
                        </option>
                      ))}
                    </select>
                  )}
                </td>

                <td className="px-3 py-3">
                  <input
                    type="date"
                    value={fechaEst}
                    disabled={guardando}
                    onChange={(e) => cambiarFechaEstudiante(id, e.target.value)}
                    aria-label={`Fecha de inicio de ${nombre}`}
                    className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs font-semibold outline-none transition ${t.campo}`}
                  />
                </td>

                <td className="px-3 py-3 text-right">
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => quitar(id)}
                    aria-label={`Quitar ${nombre}`}
                    title="Quitar del módulo"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  // Tarjeta de estudiante disponible
  const tarjetaDisponible = (est) => {
    const id = obtenerIdEstudiante(est);
    const key = k(id);
    const nombre = bonito(nombreDe(est) || "Estudiante");
    const estabaAsignado = setIni.has(key);

    return (
      <li
        key={key}
        draggable={!guardando}
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", key);
          e.dataTransfer.effectAllowed = "copy";
          setArrastrando(true);
          setDrawerAbierto(true);
        }}
        onDragEnd={() => setArrastrando(false)}
        className={`group flex cursor-grab items-center gap-3 rounded-2xl border px-3.5 py-3 transition hover:border-blue-500/50 hover:shadow-sm active:cursor-grabbing ${t.card}`}
      >
        <GripVertical className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-blue-600" />
        <AvatarEstudiante
          estudiante={est}
          className="h-10 w-10 rounded-full text-xs font-bold"
          fallbackClassName={t.avatar}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{nombre}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-slate-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
              {dniDe(est)}
            </span>
            {programaDe(est) && (
              <span className="max-w-[200px] truncate rounded-md bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600">
                {bonito(programaDe(est))}
              </span>
            )}
            {estabaAsignado && (
              <span className="rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600">
                Se quitará al guardar
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          disabled={guardando}
          onClick={() => agregar(id)}
          aria-label={`Asignar ${nombre}`}
          title="Asignar a este módulo"
          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          Asignar
        </button>
      </li>
    );
  };

  // Barra lateral deslizable (drawer) que aparece al asignar estudiantes,
  // estilo "Por agregar al módulo" y sin bloquear seguir agregando más estudiantes
  const drawerLateral = drawerAbierto && (
    <aside
      role="complementary"
      aria-label="Estudiantes por agregar al módulo"
      onDragOver={(e) => {
        e.preventDefault();
        setArrastrando(true);
      }}
      onDragLeave={() => setArrastrando(false)}
      onDrop={(e) => {
        e.preventDefault();
        const idSoltado = e.dataTransfer.getData("text/plain");
        setArrastrando(false);
        if (idSoltado) agregar(idSoltado);
      }}
      className={`fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-sm flex-col border-l shadow-2xl transition-transform duration-300 ${t.card} ${
        arrastrando ? "ring-2 ring-inset ring-blue-600" : ""
      }`}
    >
      {/* Cabecera estilo "Por agregar al módulo" */}
      <div className={`flex items-center gap-3 border-b px-4 py-4 ${t.borde} ${t.suave}`}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-600 text-white shadow-xs">
          <Users className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-bold">Por agregar al módulo</p>
            <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white">
              {nuevosIds.length}
            </span>
          </div>
          <p className={`truncate text-xs ${t.texto2}`}>
            {nombreModuloDe(moduloActual) || "Módulo seleccionado"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDrawerAbierto(false)}
          aria-label="Ocultar barra lateral"
          title="Ocultar y seguir agregando"
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition ${t.boton}`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Aviso para seguir agregando sin cerrar */}
      <div className="border-b border-blue-200/70 bg-blue-50/70 px-4 py-2.5 text-[11px] text-blue-800 dark:border-blue-800/40 dark:bg-blue-950/30 dark:text-blue-200">
        Puedes seguir pulsando <strong>+ Asignar</strong> o arrastrando estudiantes mientras esta barra está abierta.
      </div>

      {/* Lista de estudiantes agregados en la sesión */}
      <div className="flex-1 overflow-y-auto p-4">
        {nuevosIds.length === 0 ? (
          <div className={`flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-8 text-center ${t.borde} ${t.suave} ${t.texto2}`}>
            <div className="mb-2.5 rounded-xl bg-blue-500/10 p-3 text-blue-600">
              <Inbox className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold text-current">
              {arrastrando ? "Suelta aquí para agregar" : "Sin estudiantes nuevos aún"}
            </p>
            <p className="mt-1 max-w-[230px] text-[11px] leading-relaxed">
              Pulsa <strong>Asignar</strong> en la lista de estudiantes para sumarlos aquí.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {nuevosIds.map((idNuevo) => {
              const estN = mapa.get(k(idNuevo)) || { id: idNuevo };
              return (
                <li
                  key={k(idNuevo)}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition ${t.borde} ${t.suave}`}
                >
                  <AvatarEstudiante
                    estudiante={estN}
                    className="h-9 w-9 shrink-0 rounded-full text-xs font-bold"
                    fallbackClassName={t.avatar}
                  />
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-xs font-bold">
                      {bonito(nombreDe(estN) || `Estudiante #${idNuevo}`)}
                    </span>
                    <span className={`mt-0.5 block font-mono text-[11px] ${t.texto2}`}>
                      {dniDe(estN)}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => quitar(idNuevo)}
                    aria-label={`Quitar a ${nombreDe(estN) || "estudiante"}`}
                    title="Quitar"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Pie fijo con resumen y botón principal */}
      <div className={`space-y-3 border-t p-4 ${t.borde} ${t.suave}`}>
        <div className="flex items-center justify-between text-xs">
          <span className={t.texto2}>Estudiantes por agregar</span>
          <span className="font-bold">{nuevosIds.length}</span>
        </div>

        <button
          type="button"
          onClick={() => {
            setVista("asignados");
            setDrawerAbierto(false);
          }}
          disabled={nuevosIds.length === 0}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-40"
        >
          Configurar empresa y fecha
          <ChevronsRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setDrawerAbierto(false)}
          className={`w-full rounded-xl border px-3 py-2 text-xs font-semibold transition ${t.boton}`}
        >
          Seguir agregando estudiantes
        </button>
      </div>
    </aside>
  );

  const tarjetasResumen = [
    {
      id: "asignados",
      etiqueta: "En el módulo",
      valor: totalAsig,
      icono: Users,
      color: "bg-blue-500/10 text-blue-600",
      activo: vista === "asignados" && filtroPracticas === "todos",
      accion: () => {
        setVista("asignados");
        setFiltroPracticas("todos");
      },
    },
    {
      id: "con",
      etiqueta: "Con empresa",
      valor: totalConEmpresa,
      icono: Building2,
      color: "bg-emerald-500/10 text-emerald-600",
      activo: vista === "asignados" && filtroPracticas === "con-empresa",
      accion: () => {
        setVista("asignados");
        setFiltroPracticas("con-empresa");
      },
    },
    {
      id: "sin",
      etiqueta: "Sin empresa",
      valor: totalSinEmpresa,
      icono: AlertCircle,
      color: "bg-blue-500/10 text-blue-600",
      activo: vista === "asignados" && filtroPracticas === "sin-empresa",
      accion: () => {
        setVista("asignados");
        setFiltroPracticas("sin-empresa");
      },
    },
    {
      id: "disp",
      etiqueta: "Por asignar",
      valor: totalDisponibles,
      icono: Inbox,
      color: "bg-slate-500/10 text-slate-600",
      activo: vista === "disponibles",
      accion: () => setVista("disponibles"),
    },
  ];

  const grupos = [
    {
      clave: "sin-empresa",
      titulo: "Falta asignar empresa",
      ayuda: "Selecciona una empresa para completar su expediente.",
      lista: asignadosSinEmpresa,
      icono: AlertCircle,
      color: "text-blue-600",
      linea: "border-blue-400",
    },
    {
      clave: "con-empresa",
      titulo: "Con empresa asignada",
      ayuda: "Estudiantes con centro de prácticas vinculado.",
      lista: asignadosConEmpresa,
      icono: CheckCircle2,
      color: "text-emerald-600",
      linea: "border-emerald-500",
    },
  ]
    .filter((g) => filtroPracticas === "todos" || filtroPracticas === g.clave)
    .filter((g) => g.lista.length > 0);

  // ==========================================================================
  // 7. RENDERIZADO PRINCIPAL
  // ==========================================================================

  return (
    <div className="space-y-5 pb-24">
      {/* Barra lateral deslizable al asignar */}
      {drawerLateral}

      {/* Botón flotante para reabrir la barra lateral si se ocultó y hay nuevos */}
      {!drawerAbierto && nuevosIds.length > 0 && (
        <button
          type="button"
          onClick={() => setDrawerAbierto(true)}
          className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-blue-700"
        >
          <PanelRightOpen className="h-4 w-4" />
          Por agregar ({nuevosIds.length})
        </button>
      )}

      {/* ───── Encabezado limpio unificado con el sistema ───── */}
      <header className={`relative overflow-hidden rounded-2xl border p-5 sm:p-6 ${t.card}`}>
        <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-blue-600" />

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {onVolver ? (
              <button
                type="button"
                onClick={onVolver}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${t.boton}`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Volver
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={guardarAsignacion}
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60 sm:text-sm"
            >
              {guardando ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {guardando ? "Guardando..." : `Guardar (${seleccionados.length})`}
            </button>
          </div>

          <div className="mt-5 flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blue-600 text-xl font-black text-white shadow-sm sm:h-15 sm:w-15 sm:text-2xl">
              {aRomano(numModuloActual)}
            </span>

            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                Docente asesor · Expediente y prácticas
              </p>
              <h1 className="mt-0.5 truncate text-xl font-bold sm:text-2xl">
                {nombreModuloDe(moduloActual) || "Módulo"}
              </h1>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 font-semibold text-blue-600">
              <UserCheck className="h-3.5 w-3.5" />
              {nombreDe(docenteActual) || "Sin asesor asignado"}
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${t.borde} ${t.texto2}`}>
              <GraduationCap className="h-3.5 w-3.5" />
              {totalEstudiantesRegistrados} estudiantes registrados
            </span>
          </div>

          {/* Selector de módulo + cobertura */}
          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-full overflow-x-auto">
              <div
                role="tablist"
                aria-label="Módulo"
                className={`relative grid w-fit min-w-full gap-0 rounded-xl border p-1.5 lg:min-w-0 ${t.borde} ${t.suave}`}
                style={{ gridTemplateColumns: `repeat(${listaModulos.length || 1}, minmax(175px, 1fr))` }}
              >
                <span
                  aria-hidden
                  className="absolute bottom-1.5 top-1.5 rounded-lg bg-blue-600 shadow-sm transition-transform duration-300"
                  style={{
                    left: 6,
                    width: `calc((100% - 12px) / ${listaModulos.length || 1})`,
                    transform: `translateX(${idxModulo * 100}%)`,
                    transitionTimingFunction: "cubic-bezier(.22,1,.36,1)",
                  }}
                />
                {listaModulos.map((mod, i) => {
                  const idMod = obtenerIdModulo(mod);
                  const activo = k(idMod) === k(moduloId);
                  const asesorId = docentePorModulo[k(idMod)];
                  const asesor = asesorId
                    ? docentes.find((d) => k(obtenerIdDocente(d)) === k(asesorId))
                    : null;
                  return (
                    <button
                      key={k(idMod)}
                      type="button"
                      role="tab"
                      aria-selected={activo}
                      disabled={guardando}
                      onClick={() => manejarCambioModulo(k(idMod))}
                      title={nombreModuloDe(mod) || `Módulo ${idMod}`}
                      className={`relative z-10 flex items-center gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                        activo ? "text-white" : `${t.texto2} hover:text-current`
                      }`}
                    >
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-[10px] font-black ${
                          activo ? "bg-white/20" : "bg-slate-500/10"
                        }`}
                      >
                        {aRomano(i + 1)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-bold">
                          {nombreModuloDe(mod) || `Módulo ${idMod}`}
                        </span>
                        <span
                          className={`block truncate text-[10px] ${
                            activo ? "text-white/80" : "opacity-75"
                          }`}
                        >
                          {asesor ? nombreDe(asesor) : "Sin asesor"}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="w-full lg:w-72">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className={`font-semibold ${t.texto2}`}>Cobertura de prácticas</span>
                <span className="font-bold">
                  {totalAsig ? `${totalConEmpresa} de ${totalAsig} · ${pctCobertura}%` : "Sin estudiantes aún"}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-500/15">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-1000"
                  style={{
                    width: hdrMontado ? `${pctCobertura}%` : "0%",
                    transitionTimingFunction: "cubic-bezier(.22,1,.36,1)",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ───── Avisos ───── */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {mensajeExito && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{mensajeExito}</span>
        </div>
      )}

      {/* ───── Resumen ───── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tarjetasResumen.map(({ id, etiqueta, valor, icono: Icono, color, activo, accion }) => (
          <button
            key={id}
            type="button"
            onClick={accion}
            aria-pressed={activo}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${t.card} ${
              activo ? "border-blue-600 ring-2 ring-blue-600/20" : t.hover
            }`}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${color}`}>
              <Icono className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xl font-bold leading-none">{valor}</span>
              <span className={`mt-1 block truncate text-xs font-medium ${t.texto2}`}>
                {etiqueta}
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* ───── Cuerpo: asesores + estudiantes ───── */}
      <div className="grid items-start gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Docentes */}
        <aside className={`overflow-hidden rounded-2xl border lg:sticky lg:top-4 ${t.card}`}>
          <button
            type="button"
            onClick={() => setDocentesAbierto((v) => !v)}
            aria-expanded={docentesAbierto}
            className={`flex w-full items-center gap-2 px-4 py-3.5 text-left ${t.suave}`}
          >
            <Briefcase className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-bold">Docentes asesores</span>
            <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
              {docentes.length}
            </span>
            <ChevronDown
              className={`ml-auto h-4 w-4 ${t.texto2} ${docentesAbierto ? "rotate-180" : ""}`}
            />
          </button>

          {docentesAbierto && (
            <div className={`border-t ${t.borde}`}>
              <div className="p-3">
                {campoBusqueda(busquedaDocente, setBusquedaDocente, "Buscar docente...")}
                <p className={`mt-2 text-[11px] leading-snug ${t.texto2}`}>
                  Asesor encargado de{" "}
                  <strong className="text-current">
                    {nombreModuloDe(moduloActual) || "este módulo"}
                  </strong>
                  .
                </p>
              </div>

              <div className="max-h-[52vh] overflow-y-auto px-3 pb-3">
                {docentesFiltrados.length === 0 ? (
                  vacio(UserCheck, "Sin docentes", "No se encontraron docentes.")
                ) : (
                  <ul className="space-y-1.5">
                    {docentesFiltrados.map((doc) => {
                      const idDoc = obtenerIdDocente(doc);
                      const activa = k(idDoc) === k(docenteSeleccionadoId);
                      const nombreDoc = nombreDe(doc) || `Docente #${idDoc}`;
                      const mods = modulosDeDocente(idDoc);
                      return (
                        <li key={k(idDoc)}>
                          <button
                            type="button"
                            disabled={guardando}
                            onClick={() => manejarCambioDocenteDelModulo(k(idDoc))}
                            className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                              activa
                                ? "border-blue-600 bg-blue-500/10"
                                : `${t.borde} ${t.hover}`
                            }`}
                          >
                            <AvatarDocenteAsignacion
                              docente={doc}
                              nombre={nombreDoc}
                              activa={activa}
                              className={t.avatar}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-bold">{nombreDoc}</span>
                              <span className={`block truncate text-[11px] ${t.texto2}`}>
                                {especialidadDocenteDe(doc)}
                              </span>
                              {mods.length > 0 && (
                                <span className="mt-1 flex gap-1">
                                  {mods.map((n) => (
                                    <span
                                      key={n}
                                      className="rounded bg-slate-500/10 px-1.5 py-px text-[10px] font-semibold"
                                    >
                                      Mód. {aRomano(n)}
                                    </span>
                                  ))}
                                </span>
                              )}
                            </span>
                            {activa && <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* Estudiantes */}
        <section className={`min-w-0 overflow-hidden rounded-2xl border ${t.card}`}>
          <nav className={`flex flex-wrap items-center gap-1 border-b px-3 ${t.borde}`} role="tablist">
            {[
              ["asignados", "Estudiantes del módulo", totalAsig, Users],
              ["disponibles", "Agregar estudiantes", totalDisponibles, Plus],
            ].map(([clave, etiqueta, cantidad, Icono]) => (
              <button
                key={clave}
                type="button"
                role="tab"
                aria-selected={vista === clave}
                onClick={() => setVista(clave)}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3.5 text-xs font-semibold transition ${
                  vista === clave
                    ? "border-blue-600 text-blue-600"
                    : `border-transparent ${t.texto2} hover:text-current`
                }`}
              >
                <Icono className="h-4 w-4" />
                {etiqueta}
                <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[11px]">
                  {cantidad}
                </span>
              </button>
            ))}

            <div className="my-2 ml-auto flex items-center gap-2">
              {vista === "asignados" && (
                <div
                  className={`inline-flex rounded-xl border p-0.5 ${t.borde} ${t.suave}`}
                  role="group"
                  aria-label="Modo de visualización"
                >
                  <button
                    type="button"
                    onClick={() => setModoPresentacion("tarjetas")}
                    title="Vista en tarjetas"
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      modoPresentacion === "tarjetas"
                        ? "bg-blue-600 text-white shadow-xs"
                        : `${t.texto2} hover:text-current`
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Tarjetas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setModoPresentacion("tabla")}
                    title="Vista en tabla"
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      modoPresentacion === "tabla"
                        ? "bg-blue-600 text-white shadow-xs"
                        : `${t.texto2} hover:text-current`
                    }`}
                  >
                    <TableIcon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Tabla</span>
                  </button>
                </div>
              )}

              <label
                className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${t.borde} ${t.card}`}
              >
                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                <select
                  value={anio}
                  onChange={(e) => {
                    limpiarAvisos();
                    setAnio(e.target.value);
                  }}
                  disabled={guardando}
                  aria-label="Año"
                  className="cursor-pointer border-none bg-transparent p-0 pr-4 text-xs font-bold text-current outline-none focus:ring-0 [&>option]:text-slate-800"
                >
                  {aniosDisponibles.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </nav>

          {vista === "asignados" ? (
            <div>
              <div className={`space-y-3 border-b p-4 ${t.borde} ${t.suave}`}>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  {campoBusqueda(
                    busquedaAsig,
                    setBusquedaAsig,
                    "Buscar por nombre, DNI o programa"
                  )}
                  <label className="flex items-center gap-2 sm:w-64">
                    <Building2 className="h-4 w-4 shrink-0 text-blue-600" />
                    <select
                      value={empresaBaseId}
                      onChange={(e) => aplicarEmpresaBaseATodos(e.target.value)}
                      disabled={guardando}
                      aria-label="Empresa base para todos"
                      className={`w-full cursor-pointer truncate rounded-xl border px-3 py-2 text-xs font-semibold outline-none transition ${t.campo}`}
                    >
                      <option value="">Empresa para todos...</option>
                      {listaEmpresas.map((emp) => {
                        const idEmp = obtenerIdEmpresa(emp);
                        return (
                          <option key={k(idEmp)} value={k(idEmp)}>
                            {nombreEmpresaDe(emp) || `Empresa #${idEmp}`}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  {seleccionados.length > 0 && (
                    <button
                      type="button"
                      onClick={() => aplicarFechaBaseATodos(fechaPorDefectoAnio)}
                      disabled={guardando}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:underline disabled:opacity-40"
                      title="Poner la misma fecha de inicio a todos"
                    >
                      <CalendarDays className="h-3.5 w-3.5" />
                      Misma fecha de inicio para todos
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={quitarVisibles}
                    disabled={asignados.length === 0 || guardando}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline disabled:opacity-40 disabled:no-underline"
                  >
                    <ChevronsLeft className="h-3.5 w-3.5" />
                    Quitar visibles ({asignados.length})
                  </button>
                  {filtroPracticas !== "todos" && (
                    <button
                      type="button"
                      onClick={() => setFiltroPracticas("todos")}
                      className="ml-auto inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-600"
                    >
                      Filtro activo
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className={`space-y-6 p-4 ${t.panel}`}>
                {cargandoAsignados && seleccionados.length === 0 ? (
                  <div className={`flex min-h-[240px] items-center justify-center gap-2 text-xs ${t.texto2}`}>
                    <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                    Cargando estudiantes del docente y módulo...
                  </div>
                ) : seleccionados.length === 0 ? (
                  vacio(
                    Inbox,
                    "Este módulo aún no tiene estudiantes",
                    "Ve a «Agregar estudiantes» y asígnalos a este docente asesor. Después elige su empresa y fecha de inicio."
                  )
                ) : asignados.length === 0 ? (
                  vacio(
                    Search,
                    "Sin resultados",
                    "Ningún estudiante del módulo coincide con la búsqueda."
                  )
                ) : grupos.length === 0 ? (
                  vacio(
                    filtroPracticas === "sin-empresa" ? CheckCircle2 : Building2,
                    filtroPracticas === "sin-empresa"
                      ? "Todos tienen empresa"
                      : "Nadie con empresa todavía",
                    filtroPracticas === "sin-empresa"
                      ? "No quedan estudiantes pendientes en este módulo."
                      : "Asigna una empresa a un estudiante para verlo aquí."
                  )
                ) : (
                  grupos.map(({ clave, titulo, ayuda, lista, icono: Icono, color, linea }) => (
                    <div key={clave}>
                      <button
                        type="button"
                        onClick={() => alternarGrupo(clave)}
                        aria-expanded={!colapsados[clave]}
                        className={`flex w-full items-center gap-2 border-b pb-2.5 text-left ${linea}`}
                      >
                        <Icono className={`h-4 w-4 ${color}`} />
                        <span className={`text-sm font-bold ${color}`}>{titulo}</span>
                        <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[11px] font-semibold">
                          {lista.length}
                        </span>
                        <span className={`hidden text-[11px] sm:inline ${t.texto2}`}>{ayuda}</span>
                        <ChevronDown
                          className={`ml-auto h-4 w-4 ${t.texto2} ${colapsados[clave] ? "-rotate-90" : ""}`}
                        />
                      </button>

                      {!colapsados[clave] &&
                        (modoPresentacion === "tabla" ? (
                          tablaAsignados(lista)
                        ) : (
                          <ul className="mt-3 grid grid-cols-1 gap-3.5 xl:grid-cols-2">
                            {lista.map(tarjetaAsignado)}
                          </ul>
                        ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className={`space-y-3 border-b p-4 ${t.borde} ${t.suave}`}>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  {campoBusqueda(
                    busquedaDisp,
                    setBusquedaDisp,
                    "Buscar por nombre, DNI o correo"
                  )}
                  {programasEstudio.length > 2 && (
                    <select
                      value={programaEstudio}
                      onChange={(e) => setProgramaEstudio(e.target.value)}
                      aria-label="Filtrar por programa de estudios"
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold outline-none transition sm:w-56 ${t.campo}`}
                    >
                      {programasEstudio.map((prog) => (
                        <option key={prog} value={prog}>
                          {prog === "Todos" ? "Todos los programas" : prog}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-[11px] ${t.texto2}`}>
                    {disponibles.length} de {totalEstudiantesRegistrados} estudiantes
                    sin asignar a este módulo
                  </p>
                  <button
                    type="button"
                    onClick={agregarVisibles}
                    disabled={disponibles.length === 0 || guardando}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline disabled:opacity-40 disabled:no-underline"
                  >
                    Asignar todos los visibles ({disponibles.length})
                    <ChevronsRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className={`p-4 ${t.panel}`}>
                {cargandoEstudiantes && listaEstudiantes.length === 0 ? (
                  <div className={`flex min-h-[240px] items-center justify-center gap-2 text-xs ${t.texto2}`}>
                    <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                    Cargando estudiantes...
                  </div>
                ) : listaEstudiantes.length === 0 ? (
                  vacio(
                    GraduationCap,
                    "No hay estudiantes registrados",
                    "Registra estudiantes para poder asignarlos."
                  )
                ) : totalDisponibles === 0 ? (
                  vacio(
                    UserCheck,
                    "Todos asignados",
                    "Todos los estudiantes ya están en este módulo."
                  )
                ) : disponibles.length === 0 ? (
                  vacio(
                    Search,
                    "Sin resultados",
                    "Prueba con otro criterio de búsqueda o de programa."
                  )
                ) : (
                  <>
                    <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                      {disponibles.slice(0, limiteDisp).map(tarjetaDisponible)}
                    </ul>
                    {limiteDisp < disponibles.length && (
                      <button
                        type="button"
                        onClick={() => setLimiteDisp((l) => l + PAGINA_DISP)}
                        className={`mt-4 w-full rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${t.boton}`}
                      >
                        Mostrar {Math.min(PAGINA_DISP, disponibles.length - limiteDisp)} más
                        · {disponibles.length - limiteDisp} restantes
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ───── Barra flotante de cambios sin guardar ───── */}
      {hayCambios && (
        <div
          role="region"
          aria-label="Cambios sin guardar"
          className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-2xl sm:bottom-5"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="flex items-center gap-1.5 font-semibold">
              <ArrowRightLeft className="h-3.5 w-3.5 text-blue-400" />
              Cambios sin guardar
            </span>
            {agregados > 0 && (
              <span className="font-semibold text-emerald-400">+{agregados} nuevos</span>
            )}
            {quitados > 0 && (
              <span className="font-semibold text-rose-400">−{quitados} quitados</span>
            )}
            {detallesModificados > 0 && (
              <span className="font-semibold text-blue-300">
                {detallesModificados} editados
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={descartarCambios}
              disabled={guardando}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Descartar
            </button>
            <button
              type="button"
              onClick={guardarAsignacion}
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
            >
              {guardando ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
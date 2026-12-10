import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Check,
  Search,
  X,
  Users,
  Sparkles,
  RotateCcw,
  Layers,
  Building2,
  Star,
  Eye,
  Briefcase,
  AlertCircle,
  UserRoundPlus,
  UserCheck,
  UserPlus,
} from "lucide-react";
import api, { invalidateApiCache } from "../../../../api/axios";
import { resolverUrlFotoUsuario } from "../../../../utils/fotoUsuario.js";
import { obtenerPeriodoAcademicoConfigurado } from "../../../../utils/periodoAcademico.js";

const ESTADOS_MODULO_COMPLETADO = new Set(["aprobado", "completado", "verificado", "cerrado"]);

/* ============================================================
   Utilidades de datos (aceptan varios nombres de campo)
   ============================================================ */
const avatares = [
  "https://i.pravatar.cc/80?img=47",
  "https://i.pravatar.cc/80?img=12",
  "https://i.pravatar.cc/80?img=44",
  "https://i.pravatar.cc/80?img=13",
  "https://i.pravatar.cc/80?img=49",
];

const COLORES = ["#06b6d4", "#2563eb", "#8b5cf6", "#0ea5e9", "#6366f1", "#14b8a6", "#f59e0b"];
const SIN_SECCION = "Sin sección";

const texto = (v) => {
  if (v == null) return "";
  if (Array.isArray(v)) return texto(v[0]);
  if (typeof v === "object") return String(v.nombre ?? v.nombre_modulo ?? v.descripcion ?? v.titulo ?? "");
  return String(v);
};

const nombreEmpresa = (v) => {
  if (v == null) return "";
  if (typeof v === "object")
    return String(v.razon_social ?? v.nombre_empresa ?? v.nombre ?? v.descripcion ?? "").trim();
  return String(v).trim();
};

const extraerEmpresas = (data) => {
  const candidatos = [
    data,
    data?.data,
    data?.data?.data,
    data?.empresas,
  ];
  return candidatos.find(Array.isArray) ?? null;
};

const extraerAsignaciones = (data) => {
  const candidatos = [data, data?.data, data?.data?.data, data?.asignaciones];
  return candidatos.find(Array.isArray) ?? null;
};

const esVerdadero = (v) =>
  v === true || v === 1 || ["1", "true", "si", "sí", "yes"].includes(String(v ?? "").toLowerCase());

const idDeDocente = (d) => d?.id_usuario ?? d?.id ?? null;
const nombreDeDocente = (d) =>
  d?.nombres && d?.apellidos ? `${d.nombres} ${d.apellidos}` : d?.nombre || "Sin nombre";
const alumnosDeDocente = (d) => Number(d?.alumnos) || 0;

const nombreModulo = (m) =>
  texto(m?.nombre ?? m?.nombre_modulo ?? m?.modulo ?? m?.titulo ?? m?.descripcion);

const iniciales = (nombre) =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

const etiquetaSeccion = (valor) => {
  const t = texto(valor).trim();
  if (!t) return SIN_SECCION;
  return /^[A-Za-z0-9]{1,3}$/.test(t) ? `Sección ${t.toUpperCase()}` : t;
};

const letraSeccion = (etiqueta) => {
  if (etiqueta === SIN_SECCION) return "–";
  const m = etiqueta.match(/^Sección\s+(.+)$/i);
  return (m ? m[1] : etiqueta).slice(0, 2).toUpperCase();
};

const tinte = (color, a = "1a") => `${color}${a}`;

/* ============================================================
   Animaciones
   ============================================================ */
const estilosAnim = `
@keyframes as-up{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
@keyframes as-slide{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}
@keyframes as-pop{0%{opacity:0;transform:scale(.3)}70%{transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
@keyframes as-check{from{stroke-dashoffset:48}to{stroke-dashoffset:0}}
@keyframes as-check-tarde{from{stroke-dashoffset:48}to{stroke-dashoffset:0}}
@keyframes as-ripple{0%{transform:scale(.6);opacity:.5}100%{transform:scale(2.2);opacity:0}}
@keyframes as-bump{0%{transform:scale(1)}40%{transform:scale(1.16)}100%{transform:scale(1)}}
@keyframes as-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes as-spin{to{transform:rotate(360deg)}}
@keyframes as-drawer-r{from{transform:translateX(100%)}to{transform:none}}
@keyframes as-fade{from{opacity:0}to{opacity:1}}
@keyframes as-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@keyframes as-aterriza{0%{opacity:0;transform:translateX(36px) scale(.94)}60%{opacity:1;transform:translateX(-4px) scale(1.02)}100%{opacity:1;transform:none}}
@keyframes as-bag{0%{transform:scale(1) rotate(0)}30%{transform:scale(1.18) rotate(-8deg)}60%{transform:scale(.96) rotate(5deg)}100%{transform:scale(1) rotate(0)}}
@keyframes as-confetti{0%{opacity:1;transform:translate3d(0,0,0) rotate(0)}80%{opacity:1}100%{opacity:0;transform:translate3d(var(--dx),var(--dy),0) rotate(var(--rot))}}
.as-up{animation:as-up .5s cubic-bezier(.22,1,.36,1) backwards}
.as-slide{animation:as-slide .45s cubic-bezier(.22,1,.36,1) backwards}
.as-pop{animation:as-pop .38s cubic-bezier(.22,1,.36,1) backwards}
.as-check{stroke-dasharray:48;animation:as-check .7s cubic-bezier(.22,1,.36,1) .25s backwards}
.as-check-tarde{stroke-dasharray:48;animation:as-check-tarde .5s cubic-bezier(.22,1,.36,1) var(--d,0ms) backwards}
.as-ripple{animation:as-ripple 1.8s ease-out infinite}
.as-bump{animation:as-bump .35s ease-out}
.as-float{animation:as-float 5s ease-in-out infinite}
.as-spin{animation:as-spin .8s linear infinite}
.as-drawer-r{animation:as-drawer-r .38s cubic-bezier(.22,1,.36,1)}
.as-fade{animation:as-fade .25s ease-out}
.as-rise{animation:as-rise .5s cubic-bezier(.22,1,.36,1) backwards}
.as-aterriza{animation:as-aterriza .6s cubic-bezier(.22,1,.36,1) var(--d,0ms) both}
.as-bag{animation:as-bag .55s cubic-bezier(.22,1,.36,1)}
.as-confetti{animation:as-confetti 1.7s cubic-bezier(.15,.7,.3,1) forwards}
.as-brand-bg{background-color:var(--color-system-action)!important}
.as-brand-soft{background-color:var(--color-system-action-soft)!important}
.as-brand-text{color:var(--color-system-action-text)!important}
.as-brand-ring{--tw-ring-color:var(--color-system-action-focus)!important}
@media (prefers-reduced-motion:reduce){.as-up,.as-slide,.as-pop,.as-check,.as-check-tarde,.as-ripple,.as-bump,.as-float,.as-spin,.as-drawer-r,.as-fade,.as-rise,.as-aterriza,.as-bag,.as-confetti{animation:none!important}.as-check,.as-check-tarde{stroke-dashoffset:0}.as-confetti{opacity:0}}
`;

const useContador = (objetivo, ms = 600) => {
  const [valor, setValor] = useState(0);
  const previo = useRef(0);
  useEffect(() => {
    const meta = Number(objetivo) || 0;
    const desde = previo.current;
    let raf;
    const inicio = performance.now();
    const paso = (ahora) => {
      const p = Math.min((ahora - inicio) / ms, 1);
      const v = desde + (meta - desde) * (1 - Math.pow(1 - p, 3));
      previo.current = v;
      setValor(v);
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [objetivo, ms]);
  return valor;
};
const Num = ({ valor }) => <>{Math.round(useContador(valor))}</>;

/* ============================================================
   Piezas pequeñas
   ============================================================ */
const FotoDocente = ({ docente, index = 0, tam = "h-14 w-14" }) => {
  const fallback = avatares[index % avatares.length];
  const [src, setSrc] = useState(() => resolverUrlFotoUsuario(docente) || fallback);
  useEffect(() => {
    setSrc(resolverUrlFotoUsuario(docente) || fallback);
  }, [docente, fallback]);
  return (
    <img
      src={src}
      alt={nombreDeDocente(docente)}
      onError={() => setSrc(fallback)}
      className={`${tam} shrink-0 rounded-full object-cover`}
    />
  );
};

const Segmentado = ({ opciones, valor, onChange, oscuro, etiqueta }) => (
  <div
    role="group"
    aria-label={etiqueta}
    className={`inline-flex gap-0.5 rounded-xl p-1 ${oscuro ? "bg-slate-800/70" : "bg-slate-100"}`}
  >
    {opciones.map(([id, nombre]) => {
      const act = valor === id;
      return (
        <button
          key={id}
          type="button"
          aria-pressed={act}
          onClick={() => onChange(id)}
          className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
            act
              ? oscuro
                ? "bg-slate-600 text-white shadow-sm"
                : "bg-slate-900 text-white shadow-sm"
              : oscuro
              ? "text-slate-300 hover:bg-slate-700/60"
              : "text-slate-600 hover:bg-white"
          }`}
        >
          {nombre}
        </button>
      );
    })}
  </div>
);

/* ============================================================
   Componente principal
   ============================================================ */
export default function AsignarEstudiantes({
  onVolver,
  docentes = [],
  docenteInicial = null,
  estudiantes = [],
  modulos = [],
  darkMode = false,
  onGuardadoExitoso,
}) {
  const dm = darkMode;
  const arriba = useRef(null);
  const bolsaRef = useRef(null);
  const bolsaMovilRef = useRef(null);
  const maletaRef = useRef(null);
  const solicitudAsignacionesRef = useRef(0);

  const [paso, setPaso] = useState(docenteInicial ? 2 : 1);
  const [docenteId, setDocenteId] = useState(docenteInicial ? idDeDocente(docenteInicial) : null);
  const [asignaciones, setAsignaciones] = useState(null);
  const [asignacionesCargando, setAsignacionesCargando] = useState(Boolean(docenteInicial));
  const [asignacionesError, setAsignacionesError] = useState("");
  const [busquedaDoc, setBusquedaDoc] = useState("");
  const [seleccion, setSeleccion] = useState({});
  const [empresaPorSeleccion, setEmpresaPorSeleccion] = useState({});
  const [representantePorSeleccion, setRepresentantePorSeleccion] = useState({});
  const [listaEmpresas, setListaEmpresas] = useState([]);
  const [cargandoEmpresas, setCargandoEmpresas] = useState(true);
  const [errorEmpresas, setErrorEmpresas] = useState("");
  const [moduloActivo, setModuloActivo] = useState("");
  const [empresaFiltro, setEmpresaFiltro] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [mostrar, setMostrar] = useState("todos"); // "todos" muestra ya asignados + disponibles
  const [soloRep, setSoloRep] = useState(false);
  const [panel, setPanel] = useState(null);
  const [busquedaPanel, setBusquedaPanel] = useState("");
  const [filtroPanel, setFiltroPanel] = useState("todos"); // "todos" | "disponibles" | "asignados"
  const [tipVisto, setTipVisto] = useState(false);
  const [recientes, setRecientes] = useState({});
  const [bump, setBump] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);

  useEffect(() => {
    arriba.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [paso, exito]);

  useEffect(() => {
    if (!panel) return undefined;
    const alTeclear = (e) => {
      if (e.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [panel]);

  useEffect(() => {
    setBusquedaPanel("");
    setFiltroPanel("todos");
  }, [panel]);

  const cargarEmpresas = useCallback(async (actualizarCarga = true) => {
    if (actualizarCarga) {
      setCargandoEmpresas(true);
      setErrorEmpresas("");
    }
    try {
      const { data } = await api.get("/empresas", {
        params: { per_page: 500, todos: 1 },
        sinCache: true,
      });
      const empresas = extraerEmpresas(data);
      if (!empresas) {
        throw new Error("La respuesta de empresas tiene un formato inesperado.");
      }
      setListaEmpresas(
        empresas.filter((empresa) => (empresa?.id_empresa ?? empresa?.id) != null)
      );
    } catch (err) {
      console.error("Error al cargar empresas para asignaciones:", err);
      setErrorEmpresas(
        err?.response?.data?.message ||
          err.message ||
          "No se pudo cargar la lista de empresas."
      );
    } finally {
      setCargandoEmpresas(false);
    }
  }, []);

  useEffect(() => {
    cargarEmpresas(false);
  }, [cargarEmpresas]);

  /* ---------- Docentes ---------- */
  const docente = useMemo(
    () => docentes.find((d) => String(idDeDocente(d)) === String(docenteId)) || null,
    [docentes, docenteId]
  );

  const cargarAsignaciones = useCallback(async () => {
    const solicitud = ++solicitudAsignacionesRef.current;
    if (docenteId == null) return;
    try {
      const { data } = await api.get(`/docentes/${docenteId}/estudiantes`, {
        params: { periodo_academico: obtenerPeriodoAcademicoConfigurado() },
        sinCache: true,
      });
      const historial = extraerAsignaciones(data);
      if (!historial) {
        throw new Error("El servidor devolvió un historial con formato inesperado.");
      }
      if (solicitud === solicitudAsignacionesRef.current) {
        setAsignaciones(historial);
      }
    } catch (err) {
      console.error("Error al cargar asignaciones del docente:", err);
      if (solicitud === solicitudAsignacionesRef.current) {
        setAsignacionesError(
          err?.response?.data?.message ||
            err?.message ||
            "No se pudo cargar el historial de asignaciones."
        );
      }
    } finally {
      if (solicitud === solicitudAsignacionesRef.current) {
        setAsignacionesCargando(false);
      }
    }
  }, [docenteId]);

  const reintentarAsignaciones = () => {
    setAsignaciones(null);
    setAsignacionesError("");
    setAsignacionesCargando(true);
    cargarAsignaciones();
  };

  useEffect(() => {
    cargarAsignaciones();
    return () => {
      solicitudAsignacionesRef.current += 1;
    };
  }, [cargarAsignaciones]);
  const docentesOrdenados = useMemo(() => {
    const q = busquedaDoc.trim().toLowerCase();
    return [...docentes]
      .filter((d) => `${nombreDeDocente(d)} ${d.departamento || ""} ${d.correo || ""}`.toLowerCase().includes(q))
      .sort(
        (a, b) =>
          alumnosDeDocente(a) - alumnosDeDocente(b) ||
          nombreDeDocente(a).localeCompare(nombreDeDocente(b))
      );
  }, [docentes, busquedaDoc]);

  /* ---------- Módulos y estudiantes normalizados ---------- */
  const { listaModulos, alumnos } = useMemo(() => {
    const lista = [];
    const registrosAsignaciones = Array.isArray(asignaciones) ? asignaciones : [];
    modulos.forEach((m, i) => {
      const nombre = nombreModulo(m);
      if (!nombre || lista.some((x) => x.nombre.toLowerCase() === nombre.toLowerCase())) return;
      lista.push({
        id: String(m?.id_modulo ?? m?.id ?? m?.id_modulo_profesional ?? `m${i}`),
        nombre,
      });
    });

    registrosAsignaciones.forEach((asignacion) => {
      const idModulo = asignacion.id_modulo;
      if (idModulo == null || lista.some((m) => m.id === String(idModulo))) return;
      lista.push({
        id: String(idModulo),
        nombre: texto(asignacion.modulo_nombre) || `Módulo ${idModulo}`,
      });
    });

    if (!Array.isArray(asignaciones)) {
      lista.forEach((m, i) => {
        m.color = COLORES[i % COLORES.length];
      });
      return { listaModulos: lista, alumnos: [] };
    }

    const asignacionesPorPar = new Map();
    const modulosCompletados = new Set();
    registrosAsignaciones.forEach((asignacion) => {
      const idEstudiante = asignacion.id_estudiante;
      const idModulo = asignacion.id_modulo;
      if (idEstudiante == null || idModulo == null) return;
      const clave = `${idEstudiante}|${idModulo}`;
      const estadoModulo = texto(asignacion.estado_efsrt).trim().toLowerCase();
      if (ESTADOS_MODULO_COMPLETADO.has(estadoModulo)) {
        modulosCompletados.add(clave);
      }
      if (!asignacionesPorPar.has(clave)) {
        asignacionesPorPar.set(clave, asignacion);
      }
    });

    const normalizados = [];
    estudiantes.forEach((e) => {
      const idEstudiante = e.id_estudiante ?? e.id;
      if (idEstudiante == null) return;
      lista.forEach((modulo) => {
        const clave = `${idEstudiante}|${modulo.id}`;
        const asignacion = asignacionesPorPar.get(clave);
        const empresaObj = asignacion?.empresa && typeof asignacion.empresa === "object"
          ? asignacion.empresa
          : null;
        const nombre = e.nombres && e.apellidos
          ? `${e.nombres} ${e.apellidos}`
          : e.nombre ?? e.nombre_completo ?? "Sin nombre";

        normalizados.push({
          id: clave,
          estudianteId: idEstudiante,
          nombre,
          dni: e.dni ?? e.documento ?? "",
          correo: e.correo ?? e.email ?? "",
          seccion: etiquetaSeccion(
            e.seccion ?? e["sección"] ?? e.grupo ?? e.aula ?? e.seccion_nombre ?? e.ciclo
          ),
          moduloKey: modulo.id,
          docenteId: asignacion?.id_docente ?? null,
          docenteNombre: asignacion?.docente_nombre ?? null,
          moduloCompletado: modulosCompletados.has(clave),
          empresa: nombreEmpresa(
            asignacion?.empresa_razon_social ??
              asignacion?.empresa ??
              asignacion?.empresa_nombre ??
              asignacion?.nombre_empresa
          ),
          empresaId: asignacion?.id_empresa ?? empresaObj?.id_empresa ?? null,
          representanteId: asignacion?.id_representante_empresa ?? null,
          empresaRep: texto(
            asignacion?.representante_empresa_nombre ??
              asignacion?.representante_empresa ??
              empresaObj?.representante ??
              ""
          ).trim(),
          esRepresentante: esVerdadero(e.es_representante ?? e.es_delegado ?? e.delegado),
        });
      });
    });

    lista.forEach((m, i) => {
      m.color = COLORES[i % COLORES.length];
    });
    normalizados.sort((a, b) => a.nombre.localeCompare(b.nombre));
    return { listaModulos: lista, alumnos: normalizados };
  }, [modulos, estudiantes, asignaciones]);

  useEffect(() => {
    if (listaModulos.length === 0) return;
    if (moduloActivo && listaModulos.some((m) => m.id === moduloActivo)) return;
    const primero = listaModulos.find((m) => alumnos.some((a) => a.moduloKey === m.id)) || listaModulos[0];
    setModuloActivo(primero.id);
  }, [listaModulos, alumnos, moduloActivo]);

  const moduloDe = (key) => listaModulos.find((m) => m.id === key);
  const moduloSel = moduloDe(moduloActivo) || null;
  const empresaIdDeSeleccion = (alumno) =>
    empresaPorSeleccion[alumno.id] ??
    (alumno.empresaId == null ? "" : String(alumno.empresaId));
  const empresaDeSeleccion = (alumno) =>
    listaEmpresas.find(
      (empresa) =>
        String(empresa.id_empresa ?? empresa.id) === empresaIdDeSeleccion(alumno)
    );
  const representantesDeEmpresa = (idEmpresa) => {
    const empresa = listaEmpresas.find(
      (item) => String(item.id_empresa ?? item.id) === String(idEmpresa)
    );
    const representantes = Array.isArray(empresa?.representantes)
      ? empresa.representantes
      : [];
    const principal = empresa?.representantePrincipal;
    const lista = principal ? [...representantes, principal] : representantes;
    const idsIncluidos = new Set();
    return lista.filter((representante) => {
      const id = representante?.id_representante_empresa;
      if (id == null || idsIncluidos.has(String(id))) return false;
      idsIncluidos.add(String(id));
      return true;
    });
  };
  const representanteIdDeSeleccion = (alumno) => {
    const elegido = representantePorSeleccion[alumno.id];
    if (elegido !== undefined) return elegido;
    const previo = alumno.representanteId;
    const representantes = representantesDeEmpresa(empresaIdDeSeleccion(alumno));
    return representantes.some(
      (representante) => String(representante.id_representante_empresa) === String(previo)
    )
      ? String(previo)
      : "";
  };
  const representanteDeSeleccion = (alumno) =>
    representantesDeEmpresa(empresaIdDeSeleccion(alumno)).find(
      (representante) =>
        String(representante.id_representante_empresa) === representanteIdDeSeleccion(alumno)
    ) || null;
  const hayRepresentantes = alumnos.some((a) => a.esRepresentante);

  const esDeEsteDocente = (a) => a.docenteId != null && String(a.docenteId) === String(docenteId);
  const estaAsignado = (a) => a.docenteId != null || a.moduloCompletado;
  const esDisponible = (a) => a.docenteId == null && !a.moduloCompletado;

  const entraEnLista = (a) => {
    if (mostrar === "disponibles") return esDisponible(a);
    if (mostrar === "asignados") return estaAsignado(a);
    return true;
  };

  const nombreDocentePrevio = (a) =>
    a.docenteNombre ||
    nombreDeDocente(docentes.find((d) => String(idDeDocente(d)) === String(a.docenteId))) ||
    "otro docente";

  /* ---------- Conteos ---------- */
  const seleccionados = Object.values(seleccion);
  const total = seleccionados.length;
  const empresasElegidas = seleccionados.filter((alumno) => empresaIdDeSeleccion(alumno)).length;
  const representantesElegidos = seleccionados.filter(
    (alumno) => representanteIdDeSeleccion(alumno)
  ).length;
  const contSelModulo = (key) => seleccionados.filter((a) => a.moduloKey === key).length;
  const reasignados = seleccionados.filter((a) => a.docenteId != null && !esDeEsteDocente(a));

  const disponiblesModulo = (m) => alumnos.filter((a) => a.moduloKey === m.id && esDisponible(a));
  const yaAsignadosModulo = (m) => alumnos.filter((a) => a.moduloKey === m.id && estaAsignado(a));
  const delDocenteModulo = (key) => alumnos.filter((a) => a.moduloKey === key && esDeEsteDocente(a));

  /* ---------- Empresas del módulo ---------- */
  const empresasModulo = useMemo(() => {
    if (!moduloSel) return [];
    const mapa = new Map();
    alumnos
      .filter((a) => a.moduloKey === moduloSel.id && entraEnLista(a) && a.empresa)
      .forEach((a) => mapa.set(a.empresa, (mapa.get(a.empresa) || 0) + 1));
    return [...mapa.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [alumnos, moduloSel, mostrar, docenteId]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- Secciones del módulo elegido ---------- */
  const q = busqueda.trim().toLowerCase();
  const grupos = useMemo(() => {
    if (!moduloSel) return [];
    const delModulo = alumnos.filter(
      (a) =>
        a.moduloKey === moduloSel.id &&
        entraEnLista(a) &&
        (!soloRep || a.esRepresentante) &&
        (!empresaFiltro || a.empresa === empresaFiltro) &&
        (!q ||
          `${a.nombre} ${a.dni} ${a.correo} ${a.empresa} ${a.docenteNombre || ""}`
            .toLowerCase()
            .includes(q))
    );
    const secs = [...new Set(delModulo.map((a) => a.seccion))].sort((a, b) => a.localeCompare(b));
    return secs.map((sec) => {
      const lista = delModulo.filter((a) => a.seccion === sec);
      const disp = lista.filter((a) => esDisponible(a));
      const asig = lista.filter((a) => estaAsignado(a));
      const empresas = [...new Set(lista.map((a) => a.empresa).filter(Boolean))];
      const delegado = lista.find((a) => a.esRepresentante)?.nombre || "";
      const repEmpresa = lista.find((a) => a.empresaRep)?.empresaRep || "";
      return {
        id: `${moduloSel.id}|${sec}`,
        titulo: sec,
        sub: moduloSel.nombre,
        badge: letraSeccion(sec),
        color: moduloSel.color,
        lista,
        disponibles: disp,
        asignados: asig,
        empresas,
        rep: delegado || repEmpresa,
        repOrigen: delegado ? "Delegado de la sección" : repEmpresa ? "De la empresa" : "",
      };
    });
  }, [alumnos, moduloSel, q, mostrar, docenteId, soloRep, empresaFiltro]); // eslint-disable-line react-hooks/exhaustive-deps

  const grupoPanel = useMemo(() => grupos.find((g) => g.id === panel) || null, [grupos, panel]);

  /* ---------- Vuelo hasta la maleta ---------- */
  const marcarRecientes = (lista) => {
    const ids = lista.map((a) => a.id);
    setRecientes((p) => {
      const n = { ...p };
      ids.forEach((id, i) => (n[id] = i));
      return n;
    });
    setTimeout(() => {
      setRecientes((p) => {
        const n = { ...p };
        ids.forEach((id) => delete n[id]);
        return n;
      });
    }, 3200);
  };

  const volar = (origen, lista) => {
    marcarRecientes(lista);
    const sinMovimiento = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const destino =
      (window.innerWidth >= 1024 ? bolsaRef.current : bolsaMovilRef.current) ||
      bolsaRef.current ||
      bolsaMovilRef.current;
    if (sinMovimiento || !origen || !destino || !origen.getBoundingClientRect) {
      setTimeout(() => setBump((n) => n + 1), 120);
      return;
    }
    const o = origen.getBoundingClientRect();
    const d = destino.getBoundingClientRect();
    const tam = 36;
    const muestras = lista.slice(0, 6);
    muestras.forEach((a, i) => {
      const color = moduloDe(a.moduloKey)?.color || "#2563eb";
      const el = document.createElement("div");
      el.textContent = iniciales(a.nombre);
      Object.assign(el.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        width: `${tam}px`,
        height: `${tam}px`,
        borderRadius: "9999px",
        background: color,
        color: "#fff",
        fontSize: "11px",
        fontWeight: "800",
        display: "grid",
        placeItems: "center",
        zIndex: "9999",
        pointerEvents: "none",
        boxShadow: `0 10px 24px -6px ${color}99`,
        willChange: "transform, opacity",
      });
      document.body.appendChild(el);

      const sx = o.left + o.width / 2 - tam / 2 + (i - (muestras.length - 1) / 2) * 10;
      const sy = o.top + o.height / 2 - tam / 2;
      const ex = d.left + d.width / 2 - tam / 2;
      const ey = d.top + d.height / 2 - tam / 2;
      const mx = (sx + ex) / 2;
      const my = Math.min(sy, ey) - 80 - i * 6;

      const anim = el.animate(
        [
          { transform: `translate(${sx}px, ${sy}px) scale(.6)`, opacity: 0 },
          { transform: `translate(${sx}px, ${sy - 14}px) scale(1.15)`, opacity: 1, offset: 0.14 },
          { transform: `translate(${mx}px, ${my}px) scale(1.05)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${ex}px, ${ey}px) scale(.35)`, opacity: 0.25 },
        ],
        { duration: 800, delay: i * 95, easing: "cubic-bezier(.45,.05,.25,1)", fill: "both" }
      );
      anim.onfinish = () => {
        el.remove();
        if (i === muestras.length - 1) setBump((n) => n + 1);
      };
    });
  };

  /* ---------- Acciones ---------- */
  const elegirDocente = (d) => {
    const nuevo = idDeDocente(d);
    if (String(nuevo) !== String(docenteId)) {
      setSeleccion({});
      setEmpresaPorSeleccion({});
      setRepresentantePorSeleccion({});
      setAsignaciones(null);
      setAsignacionesError("");
      setAsignacionesCargando(true);
    }
    setDocenteId(nuevo);
  };

  const alternar = (a, origen) => {
    if (!esDisponible(a)) return;
    const yaEsta = !!seleccion[a.id];
    setSeleccion((prev) => {
      const n = { ...prev };
      if (n[a.id]) delete n[a.id];
      else n[a.id] = a;
      return n;
    });
    if (yaEsta) {
      setEmpresaPorSeleccion((prev) => {
        const n = { ...prev };
        delete n[a.id];
        return n;
      });
      setRepresentantePorSeleccion((prev) => {
        const n = { ...prev };
        delete n[a.id];
        return n;
      });
    }
    if (!yaEsta) volar(origen, [a]);
  };

  const alternarLote = (lista, origen) => {
    const libres = lista.filter(esDisponible);
    const todos = libres.length > 0 && libres.every((a) => seleccion[a.id]);
    const nuevos = todos ? [] : libres.filter((a) => !seleccion[a.id]);
    setSeleccion((prev) => {
      const n = { ...prev };
      libres.forEach((a) => {
        if (todos) delete n[a.id];
        else n[a.id] = a;
      });
      return n;
    });
    if (todos) {
      setEmpresaPorSeleccion((prev) => {
        const n = { ...prev };
        libres.forEach((alumno) => delete n[alumno.id]);
        return n;
      });
      setRepresentantePorSeleccion((prev) => {
        const n = { ...prev };
        libres.forEach((alumno) => delete n[alumno.id]);
        return n;
      });
    }
    if (nuevos.length) volar(origen, nuevos);
  };

  const quitar = (id) => {
    setSeleccion((prev) => {
      const n = { ...prev };
      delete n[id];
      return n;
    });
    setEmpresaPorSeleccion((prev) => {
      const n = { ...prev };
      delete n[id];
      return n;
    });
    setRepresentantePorSeleccion((prev) => {
      const n = { ...prev };
      delete n[id];
      return n;
    });
  };

  const confirmar = async () => {
    if (!docente || total === 0) return;
    if (!Array.isArray(asignaciones)) {
      setError("No se pudo cargar el historial de asignaciones. Actualiza la información antes de guardar.");
      return;
    }
    if (cargandoEmpresas) {
      setError("Espera a que termine de cargar la lista de empresas.");
      return;
    }
    if (errorEmpresas) {
      setError("No se pudo cargar la lista de empresas. Reintenta antes de guardar.");
      return;
    }
    const empresasFaltantes = seleccionados.filter(
      (alumno) => !empresaIdDeSeleccion(alumno)
    );
    if (empresasFaltantes.length > 0) {
      setError("Selecciona una empresa para cada estudiante antes de confirmar.");
      return;
    }
    const empresaNoDisponible = seleccionados.some((alumno) => {
      const empresaId = empresaIdDeSeleccion(alumno);
      return !listaEmpresas.some(
        (empresa) => String(empresa.id_empresa ?? empresa.id) === empresaId
      );
    });
    if (empresaNoDisponible) {
      setError("Una de las empresas seleccionadas ya no está disponible. Actualiza la lista.");
      return;
    }
    const representantesFaltantes = seleccionados.filter(
      (alumno) => !representanteIdDeSeleccion(alumno)
    );
    if (representantesFaltantes.length > 0) {
      setError(
        "Selecciona un supervisor o representante de empresa para cada estudiante. Si no aparece, regístralo en Empresas > Contactos para expedientes."
      );
      return;
    }
    const representanteNoPertenece = seleccionados.some((alumno) =>
      !representantesDeEmpresa(empresaIdDeSeleccion(alumno)).some(
        (representante) =>
          String(representante.id_representante_empresa) === representanteIdDeSeleccion(alumno)
      )
    );
    if (representanteNoPertenece) {
      setError("El contacto seleccionado no pertenece a la empresa elegida para ese estudiante.");
      return;
    }

    setGuardando(true);
    setError(null);
    let gruposGuardados = 0;
    const porModulo = new Map();
    seleccionados.forEach((alumno) => {
      const lista = porModulo.get(alumno.moduloKey) || [];
      lista.push(alumno);
      porModulo.set(alumno.moduloKey, lista);
    });

    try {
      for (const [idModulo, alumnosModulo] of porModulo) {
        const idModuloNumerico = Number(idModulo);
        if (!Number.isInteger(idModuloNumerico)) {
          throw new Error(`El módulo "${moduloDe(idModulo)?.nombre || idModulo}" no tiene un identificador válido.`);
        }
        await api.post(`/docentes/${idDeDocente(docente)}/asignar-estudiantes`, {
          estudiantes: alumnosModulo.map((alumno) => alumno.estudianteId),
          asignaciones: alumnosModulo.map((alumno) => ({
            id_estudiante: alumno.estudianteId,
            id_empresa: Number(empresaIdDeSeleccion(alumno)),
            id_representante_empresa: Number(representanteIdDeSeleccion(alumno)),
          })),
          id_modulo: idModuloNumerico,
          periodo_academico: obtenerPeriodoAcademicoConfigurado(),
        });
        gruposGuardados += 1;
      }

      invalidateApiCache("/docentes");
      invalidateApiCache("/estudiantes");
      invalidateApiCache("/mis-alumnos");
      setExito({
        cantidad: total,
        docente,
        porModulo: listaModulos
          .map((m) => ({ modulo: m, n: contSelModulo(m.id) }))
          .filter((x) => x.n > 0),
      });
      setPanel(null);
      await onGuardadoExitoso?.();
    } catch (err) {
      console.error("Error al asignar estudiantes:", err);
      const mensajeServidor =
        err?.response?.data?.errors &&
        Object.values(err.response.data.errors).flat()[0];
      const mensaje =
        mensajeServidor ||
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "No se pudo guardar la asignación.";

      if (gruposGuardados > 0) {
        invalidateApiCache("/docentes");
        invalidateApiCache("/estudiantes");
        invalidateApiCache("/mis-alumnos");
        await onGuardadoExitoso?.();
        setError(`Se guardaron ${gruposGuardados} de ${porModulo.size} módulos. ${mensaje} Puedes reintentar sin duplicar el historial.`);
      } else {
        setError(mensaje);
      }
    } finally {
      setGuardando(false);
    }
  };

  const reiniciar = () => {
    setExito(null);
    setSeleccion({});
    setEmpresaPorSeleccion({});
    setRepresentantePorSeleccion({});
    setDocenteId(null);
    setAsignaciones(null);
    setAsignacionesError("");
    setAsignacionesCargando(false);
    setModuloActivo("");
    setEmpresaFiltro("");
    setBusqueda("");
    setSoloRep(false);
    setError(null);
    setPaso(1);
  };

  const confeti = useMemo(() => {
    const paleta = ["#2563eb", "#06b6d4", "#8b5cf6", "#60a5fa", "#0f172a", "#14b8a6"];
    return Array.from({ length: 26 }, (_, i) => {
      const ang = (Math.PI * 2 * i) / 26 + Math.random() * 0.4;
      const dist = 110 + Math.random() * 120;
      return {
        id: i,
        dx: Math.cos(ang) * dist,
        dy: Math.sin(ang) * dist + 40,
        rot: `${Math.round((Math.random() - 0.5) * 720)}deg`,
        color: paleta[i % paleta.length],
        tam: 6 + Math.round(Math.random() * 5),
        retraso: Math.round(Math.random() * 180),
        redondo: i % 3 === 0,
      };
    });
  }, []);

  /* ---------- Tema ---------- */
  const t = dm
    ? {
        texto: "text-slate-100",
        sec: "text-slate-400",
        card: "bg-[#1e293b]",
        sombra: "shadow-[0_10px_40px_-20px_rgba(0,0,0,.7)]",
        suave: "bg-slate-800/70",
        hover: "hover:bg-slate-800/70",
        campo:
          "bg-slate-800/60 text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-slate-700 focus:bg-slate-800",
        boton: "bg-slate-700/60 text-slate-100 hover:bg-slate-700",
        chip: "bg-slate-700 text-slate-100",
        dispBadge: "bg-emerald-500/15 text-emerald-300",
        asigBadge: "bg-amber-500/15 text-amber-300",
        anillo: "ring-[#1e293b]",
      }
    : {
        texto: "text-slate-800",
        sec: "text-slate-500",
        card: "bg-white",
        sombra: "shadow-[0_1px_2px_rgba(15,23,42,.05),0_12px_30px_-14px_rgba(15,23,42,.14)]",
        suave: "bg-slate-50",
        hover: "hover:bg-slate-50",
        campo:
          "bg-white text-slate-800 placeholder:text-slate-400 ring-1 ring-inset ring-slate-200 focus:ring-blue-500/50",
        boton: "bg-slate-100 text-slate-700 hover:bg-slate-200",
        chip: "bg-slate-100 text-slate-700",
        dispBadge: "bg-emerald-50 text-emerald-700",
        asigBadge: "bg-amber-50 text-amber-700",
        anillo: "ring-white",
      };

  const campo = `rounded-xl px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/30 ${t.campo}`;
  const btnPrimario =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/25 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";
  const btnSecundario = `inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5 disabled:opacity-50 ${t.boton}`;

  /* ============================================================
     Pantalla de éxito
     ============================================================ */
  if (exito) {
    return (
      <main ref={arriba} className={`min-h-full ${t.texto}`}>
        <style>{estilosAnim}</style>
        <div
          className={`as-up relative mx-auto mt-6 max-w-2xl overflow-hidden rounded-3xl p-10 text-center ${t.card} ${t.sombra}`}
        >
          <div className="relative mx-auto grid h-28 w-28 place-items-center">
            <span className="as-ripple as-brand-soft absolute inset-0 rounded-full" />
            <span
              className="as-ripple as-brand-soft absolute inset-0 rounded-full"
              style={{ animationDelay: ".6s" }}
            />
            <span className="as-pop as-brand-bg relative grid h-24 w-24 place-items-center rounded-full text-white shadow-xl">
              <svg
                viewBox="0 0 24 24"
                className="h-11 w-11"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path className="as-check" d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            {confeti.map((c) => (
              <span
                key={c.id}
                aria-hidden
                className="as-confetti pointer-events-none absolute left-1/2 top-1/2"
                style={{
                  width: c.tam,
                  height: c.redondo ? c.tam : c.tam * 1.6,
                  borderRadius: c.redondo ? "9999px" : "2px",
                  background: c.color,
                  "--dx": `${c.dx}px`,
                  "--dy": `${c.dy}px`,
                  "--rot": c.rot,
                  animationDelay: `${300 + c.retraso}ms`,
                  opacity: 0,
                }}
              />
            ))}
          </div>

          <h1 className="mt-8 text-4xl font-extrabold tracking-tight">¡Asignación lista!</h1>
          <p className={`mx-auto mt-3 max-w-md text-base ${t.sec}`}>
            Se asignaron{" "}
            <b className={t.texto}>
              {exito.cantidad} {exito.cantidad === 1 ? "estudiante" : "estudiantes"}
            </b>{" "}
            a <b className={t.texto}>{nombreDeDocente(exito.docente)}</b>.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {exito.porModulo.map(({ modulo, n }, i) => (
              <span
                key={modulo.id}
                className="as-pop inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold"
                style={{ background: tinte(modulo.color, "1f"), animationDelay: `${300 + i * 90}ms` }}
              >
                <i className="h-2 w-2 rounded-full" style={{ background: modulo.color }} />
                <span className={t.texto}>{modulo.nombre}</span>
                <span className={t.sec}>· {n}</span>
              </span>
            ))}
          </div>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={reiniciar} className={btnSecundario}>
              <RotateCcw size={16} /> Asignar a otro docente
            </button>
            <button type="button" onClick={onVolver} className={btnPrimario}>
              Volver al plantel <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </main>
    );
  }

  const primerNombre = docente ? nombreDeDocente(docente).split(" ")[0] : "";

  /* ---------- Fila de un estudiante (panel lateral) ---------- */
  const filaEstudiante = (a, i) => {
    const color = moduloDe(a.moduloKey)?.color || "#2563eb";
    const propio = esDeEsteDocente(a);
    const marcado = !!seleccion[a.id];
    const conOtro = a.docenteId != null && !propio;

    return (
      <button
        key={a.id}
        type="button"
        disabled={!esDisponible(a)}
        aria-pressed={marcado}
        onClick={(e) => alternar(a, e.currentTarget.querySelector("[data-origen]") || e.currentTarget)}
        style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}
        className={`as-up group flex w-full items-center gap-3 rounded-2xl p-3 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
          !esDisponible(a)
            ? "cursor-not-allowed opacity-65"
            : marcado
            ? "as-brand-soft"
            : t.hover
        }`}
      >
        <span
          className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg transition ${
            marcado || propio
              ? "as-brand-bg text-white"
              : dm
              ? "bg-slate-700 ring-1 ring-slate-600"
              : "bg-white ring-1 ring-slate-300 group-hover:ring-blue-400"
          }`}
        >
          {(marcado || propio) && <Check size={14} strokeWidth={3} className="as-pop" />}
        </span>

        <span
          data-origen
          className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-extrabold"
          style={{ background: tinte(color, "22"), color }}
        >
          {iniciales(a.nombre)}
          {a.esRepresentante && (
            <span
              className={`absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-amber-400 text-white ring-2 ${t.anillo}`}
              title="Representante"
            >
              <Star size={9} fill="currentColor" />
            </span>
          )}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm font-bold">{a.nombre}</span>
          </span>
          <span className={`block truncate text-[11px] ${t.sec}`}>
            {[a.dni && `DNI ${a.dni}`, a.empresa && `Empresa: ${a.empresa}`].filter(Boolean).join(" · ") ||
              a.correo ||
              "Sin datos adicionales"}
          </span>
        </span>

        {a.moduloCompletado ? (
          <span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            Módulo completado
          </span>
        ) : propio ? (
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${t.chip}`}>
            Asignado a este asesor
          </span>
        ) : conOtro ? (
          <span
            className={`max-w-[130px] shrink-0 truncate rounded-full px-2.5 py-1 text-[10px] font-bold ${t.asigBadge}`}
            title={`Ya asignado a ${nombreDocentePrevio(a)}`}
          >
            Asignado a {nombreDocentePrevio(a).split(" ")[0]}
          </span>
        ) : marcado ? (
          <span
            className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold"
            style={{ backgroundColor: "var(--color-system-action-soft)", color: "var(--color-system-action-text)" }}
          >
            Seleccionado
          </span>
        ) : (
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${t.dispBadge}`}>
            Disponible
          </span>
        )}
      </button>
    );
  };

  /* ---------- Tarjeta de una sección ---------- */
  const tarjetaGrupo = (g, i) => {
    const libres = g.lista.filter(esDisponible);
    const marcados = libres.filter((a) => seleccion[a.id]).length;
    const todos = libres.length > 0 && marcados === libres.length;
    const propios = g.lista.filter(esDeEsteDocente).length;
    const ultimaTarjetaIncompleta =
      grupos.length > 2 && grupos.length % 2 === 1 && i === grupos.length - 1;

    return (
      <article
        key={g.id}
        style={{ animationDelay: `${Math.min(i, 10) * 55}ms` }}
        className={`as-up group relative flex flex-col overflow-hidden rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-24px_rgba(15,23,42,.45)] ${t.card} ${t.sombra} ${
          ultimaTarjetaIncompleta ? "md:col-span-2" : ""
        }`}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: tinte(g.color, dm ? "26" : "20"), opacity: marcados > 0 ? 1 : 0.7 }}
        />

        <div className="relative flex items-start gap-3.5">
          <span
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-base font-extrabold transition-transform duration-300 group-hover:scale-105"
            style={{ background: tinte(g.color, "22"), color: g.color }}
          >
            {g.badge}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-extrabold leading-tight">{g.titulo}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span className={`rounded-full px-2 py-0.5 ${t.dispBadge}`}>
                {g.disponibles.length} disponibles
              </span>
              <span className={`rounded-full px-2 py-0.5 ${t.asigBadge}`}>
                {g.asignados.length} ya asignados
              </span>
              {propios > 0 && (
                <span className={`rounded-full px-2 py-0.5 ${t.chip}`}>
                  {propios} asignados a este asesor
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="relative mt-4 space-y-1.5 text-xs">
          <p className={`flex items-center gap-2 ${t.sec}`}>
            <Building2 size={14} className="shrink-0" style={{ color: g.color }} />
            {g.empresas.length > 0 ? (
              <span className="min-w-0 truncate">
                <b className={t.texto}>{g.empresas[0]}</b>
                {g.empresas.length > 1 && <span> y {g.empresas.length - 1} más</span>}
              </span>
            ) : (
              <span>Sin empresa registrada</span>
            )}
          </p>
          <p className={`flex items-center gap-2 ${t.sec}`}>
            <Star
              size={14}
              className="shrink-0 text-amber-500"
              fill={g.rep ? "currentColor" : "none"}
            />
            {g.rep ? (
              <span className="min-w-0 truncate">
                <b className={t.texto}>{g.rep}</b>
                <span> · {g.repOrigen}</span>
              </span>
            ) : (
              <span>Sin representante registrado</span>
            )}
          </p>
        </div>

        <div className={`relative mt-4 rounded-xl p-3 ${t.suave}`}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className={`text-[11px] font-extrabold uppercase tracking-wide ${t.sec}`}>
              Estudiantes de esta sección
            </p>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${t.chip}`}>
              {g.lista.length}
            </span>
          </div>
          <div
            data-origen
            className="max-h-72 space-y-1.5 overflow-y-auto pr-1"
            aria-label={`Todos los estudiantes de ${g.titulo}`}
          >
            {g.lista.map((a, i) => filaEstudiante(a, i))}
          </div>
          <p className={`mt-2 text-[10px] ${t.sec}`}>
            Selecciona los disponibles que deseas asignar. Después elige una empresa para cada uno en la sección inferior; todavía no se guarda nada.
          </p>
        </div>

        <div className="relative mt-5 grid grid-cols-[1fr_auto] gap-2">
          <button
            type="button"
            disabled={libres.length === 0}
            onClick={(e) =>
              alternarLote(
                g.lista,
                e.currentTarget.closest("article")?.querySelector("[data-origen]") || e.currentTarget
              )
            }
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 ${
              todos
                ? dm
                  ? "bg-white text-slate-900"
                  : "bg-slate-900 text-white"
                : "bg-blue-600 text-white shadow-md shadow-blue-600/25 hover:bg-blue-700"
            }`}
          >
            {todos ? (
              <>
                <Check size={16} strokeWidth={3} className="as-pop" /> Quitar selección del módulo
              </>
            ) : (
              <>
                <Briefcase size={16} /> Agregar todos los disponibles ({libres.length})
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setPanel(g.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition hover:-translate-y-0.5 ${t.boton}`}
            title="Abrir filtros y vista detallada"
          >
            <Eye size={16} /> Vista ampliada
          </button>
        </div>
      </article>
    );
  };

  /* ---------- Fila de la maleta ---------- */
  const filaMaleta = (a, tipo) => {
    const color = moduloDe(a.moduloKey)?.color || "#2563eb";
    const llegando = recientes[a.id] !== undefined;
    const retraso = 650 + Math.min(recientes[a.id] ?? 0, 6) * 95;
    return (
      <li
        key={a.id}
        style={{
          ...(llegando ? { "--d": `${retraso}ms` } : {}),
          ...(tipo === "nuevo" ? { backgroundColor: "var(--color-system-action-soft)" } : {}),
        }}
        className={`${llegando ? "as-aterriza" : ""} group flex items-center gap-2.5 rounded-xl px-2.5 py-2 ${tipo === "actual" ? t.suave : ""}`}
      >
        <span
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[10px] font-extrabold"
          style={{ background: tinte(color, "26"), color }}
        >
          {iniciales(a.nombre)}
        </span>
        <div className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-bold leading-tight">{a.nombre}</span>
          <span className={`block truncate text-[11px] ${t.sec}`}>
            {tipo === "nuevo"
              ? [a.seccion, a.dni && `DNI ${a.dni}`].filter(Boolean).join(" · ")
              : [a.seccion, a.empresa].filter(Boolean).join(" · ")}
          </span>
        </div>
        {tipo === "nuevo" ? (
          <>
            <span
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-white"
              style={{ backgroundColor: "var(--color-system-action)" }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  className={llegando ? "as-check-tarde" : ""}
                  style={llegando ? { "--d": `${retraso + 250}ms` } : undefined}
                  d="M5 12.5l4.5 4.5L19 7.5"
                />
              </svg>
            </span>
            <button
              type="button"
              onClick={() => quitar(a.id)}
              aria-label={`Quitar a ${a.nombre}`}
              title="Quitar de la selección"
              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full opacity-0 transition focus-visible:opacity-100 group-hover:opacity-100 ${
                dm ? "hover:bg-slate-600" : "hover:bg-slate-200"
              }`}
            >
              <X size={12} />
            </button>
          </>
        ) : (
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${t.chip}`}
          >
            <Check size={10} strokeWidth={3} /> {a.moduloCompletado ? "Completado" : "Asignado"}
          </span>
        )}
      </li>
    );
  };

  /* ---------- Maleta: barra lateral ---------- */
  const asignadosDocentePorModulo = listaModulos
    .map((m) => ({ m, lista: delDocenteModulo(m.id) }))
    .filter(({ lista }) => lista.length > 0);
  const totalAsignadosDocente = asignadosDocentePorModulo.reduce(
    (totalActual, grupo) => totalActual + grupo.lista.length,
    0
  );
  const porAgregarPorModulo = listaModulos
    .map((m) => ({
      m,
      lista: seleccionados.filter((a) => a.moduloKey === m.id),
    }))
    .filter(({ lista }) => lista.length > 0);

  const seccionAsignadosDocente = (
    <section
      aria-labelledby="estudiantes-asignados-titulo"
      className={`as-up rounded-2xl p-5 ${t.card} ${t.sombra}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="as-brand-soft as-brand-text grid h-11 w-11 shrink-0 place-items-center rounded-xl"
          >
            <UserCheck size={21} />
          </span>
          <div className="min-w-0">
            <p className="as-brand-text text-[10px] font-extrabold uppercase tracking-[0.16em]">
              Estado actual
            </p>
            <h2 id="estudiantes-asignados-titulo" className="text-base font-extrabold">
              Estudiantes asignados actualmente
            </h2>
            <p className={`mt-0.5 text-xs ${t.sec}`}>
              Asignados a {nombreDeDocente(docente)}
            </p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${t.chip}`}>
          {Array.isArray(asignaciones) ? totalAsignadosDocente : "—"} estudiantes
        </span>
      </div>

      <div className="mt-4">
        {asignacionesCargando ? (
          <p className={`rounded-xl px-3 py-3 text-xs ${t.suave} ${t.sec}`} role="status">
            Cargando estudiantes asignados...
          </p>
        ) : asignacionesError ? (
          <div className={`rounded-xl px-3 py-3 text-xs ${t.suave}`}>
            <p className="font-semibold text-red-600">{asignacionesError}</p>
            <button
              type="button"
              onClick={reintentarAsignaciones}
              className="mt-2 font-bold text-red-700 underline underline-offset-2"
            >
              Reintentar
            </button>
          </div>
        ) : asignadosDocentePorModulo.length === 0 ? (
          <p className={`rounded-xl px-3 py-3 text-xs ${t.suave} ${t.sec}`}>
            Aún no tiene estudiantes asignados.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {asignadosDocentePorModulo.map(({ m, lista }, index) => (
              <details
                key={m.id}
                open={m.id === moduloActivo}
                className={`group rounded-xl ${t.suave} ${
                  asignadosDocentePorModulo.length > 2 &&
                  asignadosDocentePorModulo.length % 2 === 1 &&
                  index === asignadosDocentePorModulo.length - 1
                    ? "md:col-span-2"
                    : ""
                }`}
              >
                <summary className="flex cursor-pointer list-none items-center gap-2.5 px-3 py-2.5 text-xs font-bold">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: m.color }} />
                  <span className="min-w-0 flex-1 truncate">{m.nombre}</span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 ${t.chip}`}>
                    {lista.length}
                  </span>
                  <span className={`text-[10px] font-semibold ${t.sec} group-open:hidden`}>
                    Ver estudiantes
                  </span>
                  <span className={`hidden text-[10px] font-semibold ${t.sec} group-open:inline`}>
                    Ocultar
                  </span>
                  <ChevronDown
                    size={14}
                    className={`shrink-0 transition-transform group-open:rotate-180 ${t.sec}`}
                  />
                </summary>
                <ul className="max-h-48 space-y-1.5 overflow-y-auto px-2 pb-2">
                  {lista.map((a) => filaMaleta(a, "actual"))}
                </ul>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  const maleta = (
    <section
      ref={maletaRef}
      aria-labelledby="estudiantes-por-asignar-titulo"
      className={`as-up overflow-hidden rounded-2xl ${t.card} ${t.sombra}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 pb-4">
        <div className="flex min-w-0 items-center gap-4">
          <div
            key={bump}
            ref={bolsaRef}
            className={`${
              bump > 0 ? "as-bag" : ""
            } relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-white shadow-lg`}
            style={{ backgroundColor: "var(--color-system-action)" }}
          >
            <Briefcase size={28} />
            <span className="absolute -right-2 -top-2 grid h-7 min-w-7 place-items-center rounded-full bg-white px-1 text-xs font-extrabold tabular-nums shadow-md">
              <span style={{ color: "var(--color-system-action-text)" }}>
                <Num valor={total} />
              </span>
            </span>
          </div>
          <div className="min-w-0">
            <p className="as-brand-text text-[10px] font-extrabold uppercase tracking-[0.16em]">
              Resumen de selección
            </p>
            <h2 id="estudiantes-por-asignar-titulo" className="text-lg font-extrabold leading-tight">
              Estudiantes por asignar
            </h2>
            <p className={`text-xs ${t.sec}`}>Se asignarán a {nombreDeDocente(docente)}</p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${t.chip}`}>
          {total} seleccionados
        </span>
      </div>

      <div className="space-y-5 px-5 pb-5">
          {moduloSel && (
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                  style={{ background: tinte(moduloSel.color, "22"), color: moduloSel.color }}
                >
                  <Layers size={16} />
                </span>
                <p className="truncate text-sm font-extrabold">{moduloSel.nombre}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${t.dispBadge}`}>
                {Array.isArray(asignaciones) ? `${disponiblesModulo(moduloSel).length} libres` : "— libres"}
              </span>
            </div>
          )}

          <section
            aria-label="Estudiantes seleccionados para asignar"
            className={`rounded-xl p-4 ${t.suave}`}
          >
            <p
              className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wide"
              style={{ color: "var(--color-system-action-text)" }}
            >
              <span>Estudiantes seleccionados para asignar</span>
              <span className="tabular-nums">{total}</span>
            </p>
            {total === 0 ? (
              <div
                className={`flex flex-col items-center rounded-2xl px-4 py-7 text-center ${t.suave}`}
              >
                <Briefcase size={28} className="as-float" style={{ color: "var(--color-system-action-text)" }} />
                <p className="mt-2 text-sm font-bold">Aún no agregas estudiantes</p>
                <p className={`mt-1 text-xs leading-relaxed ${t.sec}`}>
                  Agrega estudiantes disponibles para asignarlos a {primerNombre}.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {porAgregarPorModulo.map(({ m, lista }) => (
                  <div key={m.id} className={`rounded-xl p-2 ${t.suave}`}>
                    <p className="mb-1.5 flex items-center gap-2 px-1 text-[11px] font-bold">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: m.color }} />
                      <span className="min-w-0 flex-1 truncate">{m.nombre}</span>
                      <span className={t.sec}>{lista.length}</span>
                    </p>
                    <ul className="max-h-48 space-y-1.5 overflow-y-auto">
                      {lista.map((a) => filaMaleta(a, "nuevo"))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section
            aria-labelledby="empresa-practicas-titulo"
            className="as-up as-brand-soft rounded-2xl p-4"
          >
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3
                    id="empresa-practicas-titulo"
                    className="as-brand-text flex items-center gap-2 text-xs font-extrabold"
                  >
                    <Building2 size={16} />
                    Empresa y supervisor
                  </h3>
                  <p className="as-brand-text mt-1 text-[10px] font-extrabold uppercase tracking-[0.14em]">
                    Asignación por estudiante
                  </p>
                  <p className={`mt-1 text-[11px] leading-relaxed ${t.sec}`}>
                    Elige la empresa y su supervisor para cada estudiante. El asesor EFSRT seleccionado también quedará vinculado al confirmar.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${t.chip}`}>
                    {empresasElegidas}/{total} empresas
                  </span>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${t.chip}`}>
                    {representantesElegidos}/{total} supervisores
                  </span>
                </div>
              </div>

              <div
                aria-label="Así quedará vinculada la asignación"
                aria-live="polite"
                className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]"
              >
                <div
                  className={`as-up flex items-center gap-3 rounded-xl p-3 ${t.card}`}
                  style={{ animationDelay: "0ms" }}
                >
                  <span className={`as-pop grid h-9 w-9 shrink-0 place-items-center rounded-xl ${t.dispBadge}`}>
                    <Users size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className={`text-[10px] font-bold uppercase ${t.sec}`}>01 · Estudiante</p>
                    <p className="truncate text-xs font-extrabold">
                      {total > 0 ? `${total} seleccionados` : "Selecciona estudiantes arriba"}
                    </p>
                  </div>
                </div>
                <ArrowRight className={`as-float hidden self-center xl:block ${t.sec}`} size={18} />
                <div
                  className={`as-up flex items-center gap-3 rounded-xl p-3 ${t.card}`}
                  style={{ animationDelay: "90ms" }}
                >
                  <span className="as-pop as-brand-soft as-brand-text grid h-9 w-9 shrink-0 place-items-center rounded-xl">
                    <Building2 size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className={`text-[10px] font-bold uppercase ${t.sec}`}>02 · Empresa</p>
                    <p className="truncate text-xs font-extrabold">
                      {total > 0 ? `${empresasElegidas} de ${total} elegidas` : "Una empresa por estudiante"}
                    </p>
                  </div>
                </div>
                <ArrowRight className={`as-float hidden self-center xl:block ${t.sec}`} size={18} />
                <div
                  className={`as-up flex items-center gap-3 rounded-xl p-3 ${t.card}`}
                  style={{ animationDelay: "180ms" }}
                >
                  <span className="as-pop as-brand-soft as-brand-text grid h-9 w-9 shrink-0 place-items-center rounded-xl">
                    <UserRoundPlus size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className={`text-[10px] font-bold uppercase ${t.sec}`}>03 · Supervisor de empresa</p>
                    <p className="truncate text-xs font-extrabold">
                      {total > 0 ? `${representantesElegidos} de ${total} asignados` : "El contacto de la empresa"}
                    </p>
                  </div>
                </div>
                <ArrowRight className={`as-float hidden self-center xl:block ${t.sec}`} size={18} />
                <div
                  className={`as-up flex items-center gap-3 rounded-xl p-3 ${t.card}`}
                  style={{ animationDelay: "270ms" }}
                >
                  <span className="as-pop as-brand-soft as-brand-text grid h-9 w-9 shrink-0 place-items-center rounded-xl">
                    <UserCheck size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className={`text-[10px] font-bold uppercase ${t.sec}`}>04 · Asesor EFSRT</p>
                    <p className="truncate text-xs font-extrabold">{nombreDeDocente(docente)}</p>
                  </div>
                </div>
              </div>

              {cargandoEmpresas ? (
                <p className={`rounded-xl px-3 py-3 text-xs ${t.suave} ${t.sec}`} role="status">
                  Cargando empresas...
                </p>
              ) : errorEmpresas ? (
                <div role="alert" className="rounded-xl bg-red-500/10 px-3 py-2.5 text-xs text-red-700 dark:text-red-300">
                  <p>No se pudo cargar la lista de empresas: {errorEmpresas}</p>
                  <button
                    type="button"
                    onClick={() => cargarEmpresas()}
                    className="mt-1.5 font-bold underline underline-offset-2"
                  >
                    Reintentar
                  </button>
                </div>
              ) : listaEmpresas.length === 0 ? (
                <p role="status" className={`rounded-xl px-3 py-2.5 text-xs ${t.suave} ${t.sec}`}>
                  No hay empresas registradas. Registra una en Empresas para poder asignar estudiantes.
                </p>
              ) : total === 0 ? (
                <p className={`rounded-xl px-3 py-3 text-xs ${t.suave} ${t.sec}`}>
                  Primero agrega estudiantes; después podrás elegir la empresa de prácticas para cada uno.
                </p>
              ) : (
                <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                  {porAgregarPorModulo.map(({ m, lista }) => (
                    <div key={`empresa-${m.id}`}>
                      <p className="mb-1.5 flex items-center gap-2 px-1 text-[10px] font-bold uppercase tracking-wide">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: m.color }} />
                        <span className="min-w-0 flex-1 truncate">{m.nombre}</span>
                        <span className={t.sec}>{lista.length}</span>
                      </p>
                      <ul className="space-y-1.5">
                        {lista.map((alumno) => {
                          const idEmpresa = empresaIdDeSeleccion(alumno);
                          const representantes = representantesDeEmpresa(idEmpresa);
                          return (
                            <li
                              key={`empresa-${alumno.id}`}
                              className={`flex items-start gap-3 rounded-xl border p-3 ${
                                dm ? "border-slate-700 bg-slate-800/70" : "border-slate-200 bg-slate-50"
                              }`}
                            >
                              <span
                                className="mt-5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-[10px] font-extrabold"
                                style={{
                                  background: tinte(m.color, "26"),
                                  color: m.color,
                                }}
                              >
                                {iniciales(alumno.nombre)}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="mb-2 truncate text-xs font-extrabold">
                                  {alumno.nombre}
                                </p>
                                <div className="grid gap-2 sm:grid-cols-2">
                                  <label className="min-w-0">
                                    <span className={`mb-1 block text-[10px] font-bold ${t.sec}`}>
                                      1. Empresa de práctica
                                    </span>
                                    <select
                                      aria-label={`Empresa de práctica para ${alumno.nombre}`}
                                      value={idEmpresa}
                                      onChange={(event) => {
                                        const nuevaEmpresa = event.target.value;
                                        const contactos = representantesDeEmpresa(nuevaEmpresa);
                                        setEmpresaPorSeleccion((prev) => ({
                                          ...prev,
                                          [alumno.id]: nuevaEmpresa,
                                        }));
                                        setRepresentantePorSeleccion((prev) => ({
                                          ...prev,
                                          [alumno.id]:
                                            contactos.length === 1
                                              ? String(contactos[0].id_representante_empresa)
                                              : "",
                                        }));
                                      }}
                                      className={`w-full rounded-lg px-2.5 py-2 text-[11px] outline-none transition focus:ring-2 ${t.campo}`}
                                    >
                                      <option value="">Selecciona la empresa</option>
                                      {listaEmpresas.map((empresa) => (
                                        <option
                                          key={empresa.id_empresa ?? empresa.id}
                                          value={String(empresa.id_empresa ?? empresa.id)}
                                        >
                                          {nombreEmpresa(empresa) || "Empresa sin nombre"}
                                        </option>
                                      ))}
                                    </select>
                                  </label>
                                  <label className="min-w-0">
                                    <span className={`mb-1 block text-[10px] font-bold ${t.sec}`}>
                                      2. Responsable / asesor de empresa
                                    </span>
                                    <select
                                      aria-label={`Supervisor de empresa para ${alumno.nombre}`}
                                      value={representanteIdDeSeleccion(alumno)}
                                      disabled={!idEmpresa || representantes.length === 0}
                                      onChange={(event) =>
                                        setRepresentantePorSeleccion((prev) => ({
                                          ...prev,
                                          [alumno.id]: event.target.value,
                                        }))
                                      }
                                      className={`w-full rounded-lg px-2.5 py-2 text-[11px] outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${t.campo}`}
                                    >
                                      <option value="">
                                        {!idEmpresa
                                          ? "Primero selecciona una empresa"
                                          : representantes.length
                                            ? "Selecciona un contacto"
                                            : "No hay contactos registrados"}
                                      </option>
                                      {representantes.map((representante) => (
                                        <option
                                          key={representante.id_representante_empresa}
                                          value={String(representante.id_representante_empresa)}
                                        >
                                          {representante.nombre}
                                          {representante.cargo ? ` · ${representante.cargo}` : ""}
                                        </option>
                                      ))}
                                    </select>
                                  </label>
                                </div>
                                {idEmpresa && representantes.length === 0 && (
                                  <p className="mt-1.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                                  Registra primero un contacto en Empresas → Contactos para expedientes.
                                  </p>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
          </section>
      </div>

        <div className={`space-y-3 p-5 pt-4 ${dm ? "bg-slate-900/30" : "bg-slate-50/80"}`}>
          <div className="flex items-end justify-between gap-3">
            <p className={`text-xs leading-snug ${t.sec}`}>
              Después tendrá
              {reasignados.length > 0 && (
                <>
                  <br />
                  <span className="font-semibold">{reasignados.length} cambian de docente</span>
                </>
              )}
            </p>
            <p className="text-right">
              <span className="text-3xl font-extrabold tabular-nums">
                {Array.isArray(asignaciones) ? totalAsignadosDocente + total : "—"}
              </span>
              <span className={`ml-1 text-xs font-semibold ${t.sec}`}>alumnos</span>
            </p>
          </div>
          <button
            type="button"
            disabled={total === 0 || !Array.isArray(asignaciones)}
            onClick={() => setPaso(3)}
            className={`${btnPrimario} w-full`}
          >
            Revisar y confirmar <ArrowRight size={16} />
          </button>
          {total > 0 && (
            <button
              type="button"
              onClick={() => {
                setSeleccion({});
                setEmpresaPorSeleccion({});
                setRepresentantePorSeleccion({});
              }}
              className={`w-full text-center text-xs font-bold hover:underline ${t.sec}`}
            >
              Vaciar selección
            </button>
          )}
        </div>
    </section>
  );

  return (
    <main ref={arriba} className={`min-h-full space-y-7 ${t.texto}`}>
      <style>{estilosAnim}</style>

      {/* ---------- Encabezado ---------- */}
      <header className="flex items-start gap-4">
        <button
          type="button"
          onClick={onVolver}
          aria-label="Volver al plantel docente"
          title="Volver al plantel docente"
          className={`mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full transition hover:-translate-x-0.5 ${t.card} ${t.sombra} ${t.hover}`}
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <p className={`text-xs ${t.sec}`}>
            Gestión académica <span className="mx-1">/</span> Plantel docente{" "}
            <span className="mx-1">/</span>{" "}
            <span className={`font-medium ${dm ? "text-slate-300" : "text-slate-600"}`}>
              Asignar estudiantes
            </span>
          </p>
          <h1
            className={`mt-2 text-4xl font-extrabold tracking-tight ${
              dm ? "text-white" : "text-slate-900"
            }`}
          >
            Asignar estudiantes
          </h1>
          <p className={`mt-2 text-sm ${t.sec}`}>
            Revisa los asignados, agrega estudiantes y define la empresa y su supervisor; el asesor EFSRT quedará vinculado al confirmar.
          </p>
        </div>
      </header>

      <nav aria-label="Progreso de asignación" className={`rounded-2xl p-3 ${t.card} ${t.sombra}`}>
        <ol className="grid gap-2 sm:grid-cols-3">
          {[
            ["Elegir docente", "Consulta su carga actual"],
            ["Seleccionar estudiantes", "Elige módulo y prepara la asignación"],
            ["Revisar y confirmar", "Verifica empresa, supervisor y asesor"],
          ].map(([titulo, descripcion], index) => {
            const numero = index + 1;
            const activo = paso === numero;
            const completado = paso > numero;
            const habilitado =
              numero === 1 ||
              (numero === 2 && Boolean(docente)) ||
              (numero === 3 && Boolean(docente) && total > 0 && Array.isArray(asignaciones));
            return (
              <li key={titulo}>
                <button
                  type="button"
                  disabled={!habilitado}
                  aria-current={activo ? "step" : undefined}
                  onClick={() => setPaso(numero)}
                  className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    activo
                      ? "as-brand-soft"
                      : completado
                      ? t.suave
                      : "bg-transparent"
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-extrabold ${
                      activo || completado
                        ? "as-brand-bg text-white"
                        : `${t.suave} ${t.sec}`
                    }`}
                  >
                    {completado ? <Check size={15} strokeWidth={3} /> : numero}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-extrabold">{titulo}</span>
                    <span className={`mt-0.5 block truncate text-[10px] ${t.sec}`}>
                      {descripcion}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* ============ PASO 1: ELEGIR DOCENTE ============ */}
      {paso === 1 && (
        <section key="p1" className="as-slide space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold">¿A qué docente asignarás estudiantes?</h2>
              <p className={`mt-1 text-sm ${t.sec}`}>
                Mostramos primero a quienes tienen menos alumnos, para repartir mejor la carga.
              </p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search size={17} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${t.sec}`} />
              <input
                type="search"
                value={busquedaDoc}
                onChange={(e) => setBusquedaDoc(e.target.value)}
                placeholder="Buscar docente..."
                aria-label="Buscar docente"
                className={`w-full pl-10 pr-4 ${campo}`}
              />
            </div>
          </div>

          {docentesOrdenados.length === 0 ? (
            <p className={`rounded-2xl py-16 text-center text-sm ${t.card} ${t.sombra} ${t.sec}`}>
              No encontramos docentes con esa búsqueda.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {docentesOrdenados.map((d, i) => {
                const elegido = String(idDeDocente(d)) === String(docenteId);
                const a = alumnosDeDocente(d);
                const recomendado = i === 0 && !busquedaDoc;
                return (
                  <button
                    key={idDeDocente(d) ?? i}
                    type="button"
                    aria-pressed={elegido}
                    onClick={() => elegirDocente(d)}
                    style={{ animationDelay: `${i * 60}ms` }}
                    className={`as-up group relative flex flex-col overflow-hidden rounded-2xl p-6 text-left outline-none transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-24px_rgba(37,99,235,.45)] focus-visible:ring-2 focus-visible:ring-blue-500/40 ${t.sombra} ${
                      elegido ? "as-brand-soft" : t.card
                    }`}
                  >
                    <span
                      aria-hidden
                      className="as-brand-soft pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-70 blur-2xl"
                    />
                    {elegido ? (
                      <span className="as-pop absolute right-5 top-5 inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-extrabold text-white">
                        <Check size={11} strokeWidth={3} /> Elegido
                      </span>
                    ) : (
                      recomendado && (
                        <span
                          className={`absolute right-5 top-5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                            dm ? "bg-blue-500/20 text-blue-200" : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          <Sparkles size={11} /> Menos carga
                        </span>
                      )
                    )}
                    <div className="relative flex items-center gap-4">
                      <span className="transition-transform duration-300 group-hover:scale-105">
                        <FotoDocente docente={d} index={i} tam="h-16 w-16" />
                      </span>
                      <div className="min-w-0 pr-20">
                        <p className="truncate text-base font-extrabold leading-tight">
                          {nombreDeDocente(d)}
                        </p>
                        <p className={`mt-0.5 truncate text-xs ${t.sec}`}>
                          {d.departamento || "Sistemas e Informática"}
                        </p>
                      </div>
                    </div>
                    <div className="relative mt-6 flex items-end justify-between">
                      <p className="text-4xl font-extrabold leading-none tabular-nums">
                        <Num valor={a} />
                      </p>
                      <p className={`pb-0.5 text-right text-[11px] font-semibold ${t.sec}`}>
                        {a === 1 ? "alumno" : "alumnos"}
                        <br />
                        actuales
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <p className={`text-sm ${t.sec}`}>
              {docente ? (
                <>
                  Elegiste a <b className={t.texto}>{nombreDeDocente(docente)}</b>.
                </>
              ) : (
                "Toca una tarjeta para elegir al docente."
              )}
            </p>
            <button type="button" disabled={!docente} onClick={() => setPaso(2)} className={btnPrimario}>
              Continuar <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}

      {/* ============ PASO 2: ASIGNADOS, ESTUDIANTES Y EMPRESAS ============ */}
      {paso === 2 && docente && (
        <section key="p2" className="as-slide space-y-6">
          <div className="min-w-0 space-y-6">
            {/* Docente elegido */}
            <div className={`flex items-center gap-4 rounded-2xl p-4 pr-5 ${t.card} ${t.sombra}`}>
              <FotoDocente docente={docente} tam="h-12 w-12" />
              <div className="min-w-0 flex-1">
                <p className={`text-[11px] font-semibold uppercase tracking-wide ${t.sec}`}>
                  Asignando a
                </p>
                <p className="truncate text-base font-extrabold leading-tight">
                  {nombreDeDocente(docente)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaso(1)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition hover:-translate-y-0.5 ${t.boton}`}
              >
                Cambiar docente
              </button>
            </div>

            <section
              aria-labelledby="guia-asignacion-titulo"
              className={`rounded-2xl p-4 ${t.suave}`}
            >
              <div className="flex items-start gap-3">
                <span className="as-brand-soft as-brand-text grid h-9 w-9 shrink-0 place-items-center rounded-xl">
                  <Layers size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id="guia-asignacion-titulo" className="text-sm font-extrabold">
                    Guía rápida para asignar
                  </h2>
                  <p className={`mt-0.5 text-xs ${t.sec}`}>
                    Sigue estos pasos para evitar duplicados y completar la práctica.
                  </p>
                </div>
              </div>
              <ol className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  ["1", "Elige módulo", "Revisa cuántos están disponibles y cuántos ya tienen asesor."],
                  ["2", "Agrega estudiantes", "Busca por nombre o DNI, o agrega a todos los disponibles de una sección."],
                  ["3", "Completa y confirma", "Elige empresa y supervisor; el asesor EFSRT seleccionado quedará vinculado al expediente."],
                ].map(([numero, titulo, descripcion]) => (
                  <li key={numero} className={`rounded-xl p-3 ${t.card}`}>
                    <span className="as-brand-text text-[10px] font-extrabold">{numero.padStart(2, "0")}</span>
                    <p className="mt-1 text-xs font-extrabold">{titulo}</p>
                    <p className={`mt-1 text-[11px] leading-relaxed ${t.sec}`}>{descripcion}</p>
                  </li>
                ))}
              </ol>
              <div className={`mt-3 flex flex-wrap gap-x-4 gap-y-2 pt-3 text-[10px] ${t.sec}`}>
                <span className="inline-flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-emerald-500" />
                  Disponible: puede agregarse
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-amber-500" />
                  Ya asignado: consulta su asesor
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-slate-400" />
                  Completado: no se reasigna
                </span>
              </div>
            </section>

            {seccionAsignadosDocente}

            <section
              aria-labelledby="agregar-estudiantes-titulo"
              className={`space-y-4 rounded-2xl p-5 ${t.card} ${t.sombra}`}
            >
              <div className="flex items-start gap-3">
                <span className="as-brand-soft as-brand-text grid h-10 w-10 shrink-0 place-items-center rounded-xl">
                  <UserPlus size={19} />
                </span>
                <div>
                  <p className="as-brand-text text-[10px] font-extrabold uppercase tracking-[0.16em]">
                    Nueva asignación
                  </p>
                  <h2 id="agregar-estudiantes-titulo" className="text-lg font-extrabold">
                    Agregar estudiantes
                  </h2>
                  <p className={`mt-1 text-sm ${t.sec}`}>
                    Elige un módulo y agrega los estudiantes disponibles para {nombreDeDocente(docente)}.
                  </p>
                </div>
              </div>

            {/* Selección de módulo */}
            <div>
              <p className="mb-3 flex items-center gap-2.5 text-sm font-extrabold">
                Elige un módulo para consultar estudiantes
              </p>
              {listaModulos.length === 0 ? (
                <div
                  className={`flex flex-col items-center rounded-2xl py-12 text-center ${t.card} ${t.sombra}`}
                >
                  <Users size={28} className={t.sec} />
                  <p className="mt-3 font-bold">Aún no hay módulos ni estudiantes</p>
                  <p className={`mt-1 text-sm ${t.sec}`}>
                    Cuando haya estudiantes registrados, aparecerán aquí por módulo.
                  </p>
                </div>
              ) : (
                <div
                  className={`grid gap-3 ${
                    listaModulos.length > 1 ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"
                  }`}
                  role="tablist"
                  aria-label="Módulos"
                >
                  {listaModulos.map((m, i) => {
                    const act = m.id === moduloActivo;
                    const sel = contSelModulo(m.id);
                    const disp = Array.isArray(asignaciones) ? disponiblesModulo(m).length : null;
                    const asig = Array.isArray(asignaciones) ? yaAsignadosModulo(m).length : null;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="tab"
                        aria-selected={act}
                        onClick={() => {
                          setModuloActivo(m.id);
                          setEmpresaFiltro("");
                          setPanel(null);
                        }}
                        style={{ animationDelay: `${i * 60}ms`, "--c": tinte(m.color, "66") }}
                        className={`as-up group relative flex items-center gap-3.5 rounded-2xl p-4 text-left outline-none transition duration-300 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-blue-500/40 ${t.sombra} ${
                          act
                            ? `${dm ? "bg-slate-700/60" : "bg-white"} shadow-[0_18px_36px_-18px_var(--c)] ring-2 as-brand-ring`
                            : t.card
                        }`}
                      >
                        <span
                          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-105"
                          style={
                            act
                              ? { background: m.color, color: "#fff" }
                              : { background: tinte(m.color, "22"), color: m.color }
                          }
                        >
                          <Layers size={22} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-extrabold">{m.nombre}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                            <span className={`rounded-full px-2 py-0.5 ${t.dispBadge}`}>
                              {disp == null ? "— disp." : `${disp} disp.`}
                            </span>
                            <span className={`rounded-full px-2 py-0.5 ${t.asigBadge}`}>
                              {asig == null ? "— asign." : `${asig} asign.`}
                            </span>
                          </span>
                        </span>
                        {sel > 0 ? (
                          <span
                            key={sel}
                            className="as-bump as-brand-bg rounded-full px-2 py-1 text-[11px] font-extrabold text-white"
                          >
                            +{sel}
                          </span>
                        ) : act ? (
                          <span
                            className="as-pop grid h-6 w-6 place-items-center rounded-full text-white"
                            style={{ background: m.color }}
                          >
                            <Check size={13} strokeWidth={3} />
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Secciones del módulo */}
            {moduloSel && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2.5 text-sm font-extrabold">
                    <span className="as-brand-bg grid h-6 w-6 place-items-center rounded-full text-[11px] text-white">
                      2
                    </span>
                    Estudiantes en <span style={{ color: moduloSel.color }}>{moduloSel.nombre}</span>
                  </p>
                  {grupos.length > 0 &&
                    (() => {
                      const todos = grupos.flatMap((g) => g.lista);
                      const libres = todos.filter(esDisponible);
                      const lleno = libres.length > 0 && libres.every((a) => seleccion[a.id]);
                      return (
                        <button
                          type="button"
                          disabled={libres.length === 0}
                          onClick={(e) => alternarLote(todos, e.currentTarget)}
                          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition hover:-translate-y-0.5 disabled:opacity-40 ${
                            lleno ? "bg-blue-600 text-white" : t.boton
                          }`}
                        >
                          <Briefcase size={14} />{" "}
                          {lleno
                            ? "Quitar seleccionados del módulo"
                            : `Agregar disponibles de este módulo (${libres.length})`}
                        </button>
                      );
                    })()}
                </div>

                {/* Resumen rápido del módulo: Ya asignados vs Disponibles */}
                <div className={`grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-3 ${t.card} ${t.sombra}`}>
                  <div className={`flex items-center gap-3 rounded-xl p-3 ${t.suave}`}>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${t.asigBadge}`}>
                      <UserCheck size={18} />
                    </span>
                    <div>
                      <p className={`text-[11px] font-bold uppercase ${t.sec}`}>Ya asignados</p>
                      <p className="text-lg font-extrabold tabular-nums">
                        {Array.isArray(asignaciones) ? yaAsignadosModulo(moduloSel).length : "—"}
                      </p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-3 rounded-xl p-3 ${t.suave}`}>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${t.dispBadge}`}>
                      <UserPlus size={18} />
                    </span>
                    <div>
                      <p className={`text-[11px] font-bold uppercase ${t.sec}`}>Disponibles</p>
                      <p className="text-lg font-extrabold tabular-nums">
                        {Array.isArray(asignaciones) ? disponiblesModulo(moduloSel).length : "—"}
                      </p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-3 rounded-xl p-3 ${t.suave}`}>
                    <span className="as-brand-soft as-brand-text grid h-9 w-9 shrink-0 place-items-center rounded-xl">
                      <Briefcase size={18} />
                    </span>
                    <div>
                      <p className={`text-[11px] font-bold uppercase ${t.sec}`}>Seleccionados</p>
                      <p className="text-lg font-extrabold tabular-nums">
                        {contSelModulo(moduloSel.id)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className={`space-y-4 rounded-2xl p-4 ${t.card} ${t.sombra}`}>
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    <div className="relative flex-1">
                      <Search
                        size={17}
                        className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${t.sec}`}
                      />
                      <input
                        type="search"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por nombre, DNI, correo, empresa o docente..."
                        aria-label="Buscar estudiantes"
                        className={`w-full pl-10 pr-4 ${campo}`}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Segmentado
                        etiqueta="Qué estudiantes mostrar"
                        oscuro={dm}
                        valor={mostrar}
                        onChange={setMostrar}
                        opciones={[
                          ["todos", "Todos"],
                          ["disponibles", "Disponibles"],
                          ["asignados", "Ya asignados"],
                        ]}
                      />
                      {hayRepresentantes && (
                        <button
                          type="button"
                          aria-pressed={soloRep}
                          onClick={() => setSoloRep((v) => !v)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition hover:-translate-y-0.5 ${
                            soloRep
                              ? "bg-amber-400 text-slate-900 shadow-md shadow-amber-400/30"
                              : `${t.suave} ${dm ? "text-slate-300" : "text-slate-600"}`
                          }`}
                        >
                          <Star size={14} fill={soloRep ? "currentColor" : "none"} /> Solo
                          representantes
                        </button>
                      )}
                    </div>
                  </div>

                  {empresasModulo.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-bold ${t.sec}`}>Filtrar por empresa actual:</span>
                      {[
                        ["", "Todas", empresasModulo.reduce((s, [, n]) => s + n, 0)],
                        ...empresasModulo.map(([n, c]) => [n, n, c]),
                      ].map(([valor, nombre, c]) => {
                        const act = empresaFiltro === valor;
                        return (
                          <button
                            key={valor || "todas"}
                            type="button"
                            aria-pressed={act}
                            onClick={() => setEmpresaFiltro(valor)}
                            className={`inline-flex max-w-[220px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition hover:-translate-y-0.5 ${
                              act
                                ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                                : `${t.suave} ${dm ? "text-slate-300" : "text-slate-600"}`
                            }`}
                          >
                            {valor && <Building2 size={12} className="shrink-0" />}
                            <span className="truncate">{nombre}</span>
                            <span
                              className={`rounded px-1 text-[10px] tabular-nums ${
                                act ? "bg-white/20" : "bg-slate-500/10"
                              }`}
                            >
                              {c}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {!tipVisto && grupos.length > 0 && (
                  <div
                    className="as-up as-brand-soft flex items-start gap-3 rounded-2xl p-4"
                  >
                    <span className="as-brand-bg grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white">
                      <Sparkles size={17} />
                    </span>
                    <p className="as-brand-text flex-1 text-sm leading-relaxed">
                      Cada tarjeta incluye la lista completa de estudiantes. Marca a quienes estén{" "}
                      <b>disponibles</b> y quieras asignar; luego elige una empresa para cada uno.
                      Los ya asignados y los módulos completados aparecen identificados y no se
                      pueden volver a agregar.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTipVisto(true)}
                      aria-label="Cerrar pista"
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition ${t.hover}`}
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}

                {!Array.isArray(asignaciones) ? (
                  <div
                    className={`rounded-2xl border p-6 ${t.card} ${t.sombra} ${
                      dm ? "border-slate-700" : "border-slate-200"
                    }`}
                    role={asignacionesCargando ? "status" : "alert"}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        asignacionesCargando
                          ? "bg-blue-500/10 text-blue-600"
                          : "bg-amber-500/10 text-amber-700"
                      }`}>
                        {asignacionesCargando ? <Users size={19} /> : <AlertCircle size={19} />}
                      </span>
                      <div>
                        <p className="font-extrabold">
                          {asignacionesCargando
                            ? "Consultando el historial de asignaciones"
                            : "No se pudo cargar el historial"}
                        </p>
                        <p className={`mt-1 text-sm leading-relaxed ${t.sec}`}>
                          {asignacionesCargando
                            ? "Estamos comprobando quién ya tiene asesor para mostrarte únicamente las opciones correctas."
                            : asignacionesError || "Vuelve a intentarlo para consultar el historial."}
                        </p>
                        {!asignacionesCargando && (
                          <p className={`mt-2 text-xs font-semibold ${t.sec}`}>
                            Por seguridad, la asignación permanece bloqueada hasta verificar estos datos y evitar duplicados.
                          </p>
                        )}
                      </div>
                    </div>
                    {!asignacionesCargando && (
                      <button
                        type="button"
                        onClick={reintentarAsignaciones}
                        className="mt-4 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700"
                      >
                        Reintentar historial
                      </button>
                    )}
                  </div>
                ) : grupos.length === 0 ? (
                  <div
                    className={`flex flex-col items-center rounded-2xl py-14 text-center ${t.card} ${t.sombra}`}
                  >
                    <Search size={28} className={t.sec} />
                    <p className="mt-3 font-bold">No hay estudiantes para mostrar</p>
                    <p className={`mt-1 max-w-sm text-sm ${t.sec}`}>
                      Prueba cambiando el filtro de estado o buscando por otro nombre o DNI.
                    </p>
                  </div>
                ) : (
                  <div className={`grid grid-cols-1 gap-4 ${grupos.length > 1 ? "md:grid-cols-2" : ""}`}>
                    {grupos.map((g, gi) => tarjetaGrupo(g, gi))}
                  </div>
                )}
              </div>
            )}
            </section>
          </div>

          {maleta}
        </section>
      )}

      {/* Barra compacta para pantallas pequeñas */}
      {paso === 2 && docente && (
        <div className="as-rise sticky bottom-4 z-30 lg:hidden">
          <div className="flex items-center gap-3 rounded-2xl bg-slate-900 p-3 pl-4 text-white shadow-[0_22px_50px_-16px_rgba(15,23,42,.7)]">
            <div
              key={bump}
              ref={bolsaMovilRef}
              className={`${
                bump > 0 ? "as-bag" : ""
              } relative grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white`}
              style={{ backgroundColor: "var(--color-system-action)" }}
            >
              <Briefcase size={20} />
              <span
                className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[10px] font-extrabold tabular-nums"
                style={{ color: "var(--color-system-action-text)" }}
              >
                {total}
              </span>
            </div>
            <p className="min-w-0 flex-1 truncate text-sm font-bold">
              {total === 0 ? "Selección vacía" : `${total} ${total === 1 ? "elegido" : "elegidos"}`}
            </p>
            <button
              type="button"
              onClick={() => maletaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="rounded-xl px-3 py-2 text-xs font-bold text-slate-300 transition hover:text-white"
            >
              Ver selección
            </button>
            <button
              type="button"
              disabled={total === 0}
              onClick={() => setPaso(3)}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-blue-500 disabled:opacity-40"
            >
              Confirmar
            </button>
          </div>
        </div>
      )}

      {/* ============ PASO 3: CONFIRMAR ============ */}
      {paso === 3 && docente && (
        <section key="p3" className="as-slide mx-auto max-w-3xl space-y-5">
          <div className={`rounded-2xl p-7 ${t.card} ${t.sombra}`}>
            <p className={`text-[11px] font-semibold uppercase tracking-wide ${t.sec}`}>
              Resumen de la asignación
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-3">
                <FotoDocente docente={docente} tam="h-16 w-16" />
                <div>
                  <p className="text-lg font-extrabold leading-tight">{nombreDeDocente(docente)}</p>
                  <p className={`text-xs ${t.sec}`}>{docente.departamento || "Sistemas e Informática"}</p>
                </div>
              </div>
              <ArrowRight size={22} className={`as-float ${t.sec}`} />
              <div className="flex items-end gap-2">
                <span className="text-6xl font-extrabold leading-none tabular-nums">
                  <Num valor={total} />
                </span>
                <span className={`pb-1 text-sm font-semibold ${t.sec}`}>
                  {total === 1 ? "estudiante" : "estudiantes"}
                </span>
              </div>
            </div>
            <p className={`mt-5 text-sm leading-relaxed ${t.sec}`}>
              Después de confirmar, <b className={t.texto}>{nombreDeDocente(docente)}</b> pasará a
              tener <b className={t.texto}>{alumnosDeDocente(docente) + total}</b>{" "}
              {alumnosDeDocente(docente) + total === 1 ? "alumno" : "alumnos"}.
            </p>
            {reasignados.length > 0 && (
              <p
                className={`mt-4 flex items-start gap-2 rounded-2xl p-4 text-sm leading-relaxed ${t.suave} ${t.sec}`}
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                {reasignados.length}{" "}
                {reasignados.length === 1 ? "estudiante deja" : "estudiantes dejan"} a su docente
                actual para pasar con {primerNombre}.
              </p>
            )}
          </div>

          {total === 0 ? (
            <div className={`rounded-2xl py-14 text-center ${t.card} ${t.sombra}`}>
              <p className="font-bold">Quitaste a todos los estudiantes.</p>
              <button
                type="button"
                onClick={() => setPaso(2)}
                className={`mt-4 rounded-xl px-5 py-2.5 text-sm font-bold ${t.boton}`}
              >
                Volver a elegir
              </button>
            </div>
          ) : (
            listaModulos
              .map((m) => ({ m, lista: seleccionados.filter((a) => a.moduloKey === m.id) }))
              .filter((x) => x.lista.length > 0)
              .map(({ m, lista }, gi) => {
                const secs = [...new Set(lista.map((a) => a.seccion))].sort((a, b) =>
                  a.localeCompare(b)
                );
                return (
                  <div
                    key={m.id}
                    className={`as-up overflow-hidden rounded-2xl ${t.card} ${t.sombra}`}
                    style={{ animationDelay: `${gi * 80}ms` }}
                  >
                    <div
                      className="flex items-center gap-3 px-6 py-4"
                      style={{ background: tinte(m.color, dm ? "26" : "12") }}
                    >
                      <span
                        className="grid h-9 w-9 place-items-center rounded-xl"
                        style={{ background: tinte(m.color, "30"), color: m.color }}
                      >
                        <Layers size={18} />
                      </span>
                      <p className="min-w-0 flex-1 truncate font-extrabold">{m.nombre}</p>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                          dm ? "bg-slate-900/60 text-white" : "bg-white text-slate-800"
                        }`}
                      >
                        {lista.length}
                      </span>
                    </div>
                    <div className="space-y-4 p-6">
                      {secs.map((sec) => (
                        <div key={sec}>
                          <p className={`mb-2 text-xs font-bold ${t.sec}`}>{sec}</p>
                          <div className="flex flex-wrap gap-2">
                            {lista
                              .filter((a) => a.seccion === sec)
                              .map((a) => (
                                <span
                                  key={a.id}
                                  className={`as-pop inline-flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-2 text-xs font-bold ${t.suave}`}
                                >
                                  <span
                                    className="grid h-6 w-6 place-items-center rounded-full text-[10px] font-extrabold"
                                    style={{ background: tinte(m.color, "22"), color: m.color }}
                                  >
                                    {iniciales(a.nombre)}
                                  </span>
                                  <span className="truncate">{a.nombre}</span>
                                  <span className={`max-w-64 truncate text-[10px] font-medium ${t.sec}`}>
                                    {nombreEmpresa(empresaDeSeleccion(a)) || "Sin empresa"} ·{" "}
                                    {representanteDeSeleccion(a)?.nombre || "Sin supervisor"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => quitar(a.id)}
                                    aria-label={`Quitar a ${a.nombre}`}
                                    title="Quitar de la asignación"
                                    className={`grid h-5 w-5 place-items-center rounded-full transition ${
                                      dm ? "hover:bg-slate-600" : "hover:bg-slate-200"
                                    }`}
                                  >
                                    <X size={12} />
                                  </button>
                                </span>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
          )}

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600"
            >
              <AlertCircle size={17} className="mt-0.5 shrink-0" /> {error}
            </p>
          )}

          {(empresasElegidas < total || representantesElegidos < total) && total > 0 && (
            <p
              role="status"
              className={`rounded-2xl p-4 text-sm ${t.suave} ${t.sec}`}
            >
              Antes de confirmar, vuelve a la sección anterior y asigna una empresa y un responsable de empresa a cada estudiante.
            </p>
          )}

          <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => setPaso(2)}
              disabled={guardando}
              className={btnSecundario}
            >
              <ArrowLeft size={16} /> Seguir editando
            </button>
            <button
              type="button"
              onClick={confirmar}
              disabled={
                guardando ||
                total === 0 ||
                empresasElegidas !== total ||
                representantesElegidos !== total
              }
              className={btnPrimario}
            >
              {guardando ? (
                <>
                  <span className="as-spin h-4 w-4 rounded-full border-2 border-current border-t-transparent" />{" "}
                  Guardando...
                </>
              ) : (
                <>
                  <UserRoundPlus size={17} /> Confirmar asignación
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* ============ PANEL LATERAL DERECHO: ya asignados y disponibles de la sección ============ */}
      {grupoPanel &&
        paso === 2 &&
        (() => {
          const g = grupoPanel;
          const libres = g.lista.filter(esDisponible);
          const marcados = libres.filter((a) => seleccion[a.id]).length;
          const todos = libres.length > 0 && marcados === libres.length;
          const asignadosAlDocente = g.lista.filter(
            (a) => !a.moduloCompletado && esDeEsteDocente(a),
          );
          const asignadosAOtros = g.lista.filter(
            (a) =>
              !a.moduloCompletado &&
              a.docenteId != null &&
              !esDeEsteDocente(a),
          );
          const modulosCompletados = g.lista.filter((a) => a.moduloCompletado);
          const qp = busquedaPanel.trim().toLowerCase();

          const listaFiltrada = g.lista.filter((a) => {
            const coincideTexto =
              !qp ||
              `${a.nombre} ${a.dni} ${a.correo} ${a.empresa} ${a.docenteNombre || ""}`
                .toLowerCase()
                .includes(qp);
            if (!coincideTexto) return false;
            if (filtroPanel === "disponibles") return esDisponible(a);
            if (filtroPanel === "asignados") return estaAsignado(a);
            return true;
          });
          const seccionesPorEstado = [
            {
              id: "docente-actual",
              titulo: `Asignados a ${primerNombre || "este docente"}`,
              lista: listaFiltrada.filter(
                (a) => !a.moduloCompletado && esDeEsteDocente(a),
              ),
              estilo: t.asigBadge,
            },
            {
              id: "otros-docentes",
              titulo: "Asignados a otro docente",
              lista: listaFiltrada.filter(
                (a) =>
                  !a.moduloCompletado &&
                  a.docenteId != null &&
                  !esDeEsteDocente(a),
              ),
              estilo: t.asigBadge,
            },
            {
              id: "completados",
              titulo: "Módulo completado",
              lista: listaFiltrada.filter((a) => a.moduloCompletado),
              estilo: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
            },
            {
              id: "disponibles",
              titulo: "Disponibles para asignar",
              lista: listaFiltrada.filter(esDisponible),
              estilo: t.dispBadge,
            },
          ];
          const seccionesPanel = seccionesPorEstado
            .filter((seccion) =>
              filtroPanel === "disponibles"
                ? seccion.id === "disponibles"
                : filtroPanel === "asignados"
                  ? seccion.id !== "disponibles"
                  : true,
            )
            .filter((seccion) => seccion.lista.length > 0);

          return (
            <div
              className="fixed inset-0 z-[60]"
              role="dialog"
              aria-modal="true"
              aria-label={`Estudiantes de ${g.titulo}`}
            >
              <button
                type="button"
                aria-label="Cerrar panel"
                onClick={() => setPanel(null)}
                className="as-fade absolute inset-0 cursor-default bg-slate-900/30 backdrop-blur-[1px]"
              />
              <aside
                className={`as-drawer-r absolute inset-y-0 right-0 flex w-full max-w-md flex-col shadow-2xl ${t.card} ${t.texto}`}
              >
                <div className="flex items-start gap-3.5 p-5 pb-3">
                  <span
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-base font-extrabold"
                    style={{ background: tinte(g.color, "22"), color: g.color }}
                  >
                    {g.badge}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-extrabold leading-tight">{g.titulo}</p>
                    <p className={`truncate text-xs ${t.sec}`}>{g.sub}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                      <span className={`rounded-full px-2 py-0.5 ${t.dispBadge}`}>
                        {libres.length} disponibles
                      </span>
                      <span className={`rounded-full px-2 py-0.5 ${t.chip}`}>
                        {asignadosAlDocente.length} con {primerNombre || "este docente"}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 ${t.asigBadge}`}>
                        {asignadosAOtros.length} con otros docentes
                      </span>
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                        {modulosCompletados.length} completados
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPanel(null)}
                    aria-label="Cerrar"
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition ${t.boton}`}
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="space-y-3 px-5 pb-3">
                  <Segmentado
                    etiqueta="Filtrar en sección"
                    oscuro={dm}
                    valor={filtroPanel}
                    onChange={setFiltroPanel}
                    opciones={[
                      ["todos", `Todos (${g.lista.length})`],
                      ["disponibles", `Disponibles (${g.disponibles.length})`],
                      ["asignados", `Asignados (${g.asignados.length})`],
                    ]}
                  />

                  <div className="relative">
                    <Search
                      size={16}
                      className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${t.sec}`}
                    />
                    <input
                      type="search"
                      value={busquedaPanel}
                      onChange={(e) => setBusquedaPanel(e.target.value)}
                      placeholder="Buscar en esta lista..."
                      aria-label="Buscar en la lista"
                      className={`w-full pl-10 pr-4 ${campo}`}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={libres.length === 0}
                    onClick={(e) => alternarLote(g.lista, e.currentTarget)}
                    className={`w-full rounded-xl px-4 py-2.5 text-sm font-bold transition hover:-translate-y-0.5 disabled:opacity-40 ${
                      todos
                        ? dm
                          ? "bg-white text-slate-900"
                          : "bg-slate-900 text-white"
                        : "bg-blue-600 text-white shadow-md shadow-blue-600/25 hover:bg-blue-700"
                    }`}
                  >
                    {todos
                      ? "Quitar selección del módulo"
                      : `Agregar todos los disponibles (${libres.length})`}
                  </button>
                </div>

                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 pb-3">
                  {listaFiltrada.length === 0 ? (
                    <p className={`py-12 text-center text-sm ${t.sec}`}>
                      Nadie coincide con ese filtro o búsqueda.
                    </p>
                  ) : (
                    seccionesPanel.map((seccion) => (
                      <section key={seccion.id} aria-label={`${seccion.titulo}: ${seccion.lista.length}`}>
                        <div
                          className={`sticky top-0 z-10 mb-1 flex items-center justify-between gap-3 px-3 py-2 ${t.card}`}
                        >
                          <h2 className="text-xs font-extrabold">{seccion.titulo}</h2>
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${seccion.estilo}`}>
                            {seccion.lista.length}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {seccion.lista.map((a, i) => filaEstudiante(a, i))}
                        </div>
                      </section>
                    ))
                  )}
                </div>

                <div className="p-5 pt-3">
                  <button
                    type="button"
                    onClick={() => setPanel(null)}
                    className={`${btnPrimario} w-full`}
                  >
                    Listo{marcados > 0 ? ` · ${marcados} seleccionados` : ""}
                  </button>
                </div>
              </aside>
            </div>
          );
        })()}
    </main>
  );
}
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Search,
  ClipboardCheck,
  CheckCircle2,
  Users,
  FileText,
  Upload,
  Paperclip,
  Eye,
  ExternalLink,
  ChevronRight,
  AlertCircle,
  Image as ImageIcon,
  CheckSquare,
  Square,
  RefreshCcw,
  Layers,
  FolderOpen,
  ListChecks,
  Camera,
  X,
  Trash2,
} from "lucide-react";

import { tema, foco } from "../Docente/componentes/DocenteComun.jsx";
import api, { invalidateApiCache } from "../../../api/axios.js";
import { copiarImagenesEfsrtAlFileManager } from "../../../utils/fileManagerEfsrt.js";
import AvatarEstudiante from "../../AvatarEstudiante.jsx";

const TIPOS = [
  {
    id: "Bitácora semanal",
    corto: "Bitácora",
    ayuda: "Registro semanal de las actividades realizadas en prácticas.",
  },
  {
    id: "Informe parcial",
    corto: "Parcial",
    ayuda: "Avance técnico y entregables a mitad del módulo EFSRT.",
  },
  {
    id: "Actividades con foto",
    corto: "Actividades",
    ayuda: "Fotografías que muestran las actividades realizadas durante las prácticas.",
  },
];

const PESTANAS = [
  { id: "evaluacion", label: "Evaluación", icono: ListChecks },
  { id: "evidencias", label: "Evidencias", icono: FolderOpen },
  { id: "resultados", label: "Actividades", icono: ClipboardCheck },
];

const colorEstadoEvidencia = (estado, oscuro) =>
  ({
    "Sin registrar": oscuro ? "#8b939b" : "#64748b",
    "Por revisar": oscuro ? "#fecdd3" : "#7f1d1d",
    Observada: oscuro ? "#fda4af" : "#9f2637",
    Conforme: oscuro ? "#a8b8ad" : "#15803d",
  })[estado] ?? (oscuro ? "#8b939b" : "#64748b");

const CACHE_ALUMNOS_MEM = {
  clave: "",
  lista: null,
};
const LISTA_VACIA = Object.freeze([]);

const obtenerTokenActual = () =>
  localStorage.getItem("access_token") ||
  localStorage.getItem("token") ||
  sessionStorage.getItem("access_token") ||
  sessionStorage.getItem("token") ||
  "";

const obtenerClaveSesion = () => {
  const token = obtenerTokenActual();
  let userId = "";
  try {
    const rawUser = localStorage.getItem("user") || sessionStorage.getItem("user");
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      const u = parsed?.user || parsed?.usuario || parsed;
      userId = String(u?.id ?? u?.id_usuario ?? u?.correo ?? u?.email ?? "");
    }
  } catch {
    /* ignorar */
  }
  return `${userId}::${token.slice(-16)}`;
};

const leerStorage = (clave, inicial) => {
  try {
    const datos = sessionStorage.getItem(clave) ?? localStorage.getItem(clave);
    return datos ? JSON.parse(datos) : inicial;
  } catch {
    return inicial;
  }
};

const guardarStorage = (clave, valor) => {
  try {
    const serialized = JSON.stringify(valor);
    sessionStorage.setItem(clave, serialized);
    localStorage.setItem(clave, serialized);
  } catch {
    /* ignorar error de storage */
  }
};

const extraerLista = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.alumnos)) return payload.alumnos;
  if (Array.isArray(payload?.estudiantes)) return payload.estudiantes;
  if (Array.isArray(payload?.evidencias)) return payload.evidencias;
  return [];
};

const urlArchivoEvidencia = (ruta = "") => {
  const valor = String(ruta || "").trim();
  if (!valor || /^(https?:|data:|blob:)/i.test(valor)) return valor;
  const base = String(api.defaults.baseURL || "").replace(/\/api\/?$/, "");
  const path = valor.startsWith("/storage/")
    ? valor
    : `/storage/${valor.replace(/^\/+/, "")}`;
  return `${base}${path}`;
};

const limpiarModulo = (txt = "") =>
  String(txt || "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\bpalicaciones\b/gi, "Aplicaciones")
    .replace(/\bmoviles\b/gi, "Móviles")
    .replace(/\bintegracion\b/gi, "Integración");

const canonModulo = (txt = "") =>
  limpiarModulo(txt)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const normalizarRegistro = (item = {}, idx = 0) => {
  const est = item.estudiante || item.alumno || item;
  const nombres = est.nombres || item.nombres || "";
  const apellidos = est.apellidos || item.apellidos || "";
  const nombreCompleto = apellidos
    ? `${apellidos}, ${nombres}`.trim()
    : (nombres || est.nombre || est.name || `Alumno ${idx + 1}`).trim();

  const idEst = est.id_estudiante ?? est.id ?? item.id_estudiante ?? item.id ?? idx + 1;
  const idExp =
    item.id_expediente ??
    item.expediente_id ??
    est.id_expediente ??
    est.expediente_id ??
    null;
  const dni = String(est.dni || item.dni || "").trim();

  const moduloNombre =
    limpiarModulo(
      item.modulo_nombre ||
        item.nombre_modulo ||
        item.modulo?.nombre ||
        item.modulo?.nombre_modulo ||
        item.modulo ||
        "Módulo EFSRT"
    ) || "Módulo EFSRT";

  const idModulo =
    item.id_modulo ?? item.modulo_id ?? item.modulo?.id_modulo ?? item.modulo?.id ?? null;

  return {
    ...est,
    ...item,
    id: idEst,
    id_estudiante: idEst,
    id_expediente: idExp,
    id_modulo: idModulo,
    modulo_nombre: moduloNombre,
    dni,
    nombre: nombreCompleto,
    entidad:
      item.empresa_razon_social ||
      item.empresa_nombre ||
      item.entidad_nombre ||
      item.entidad ||
      item.empresa?.razon_social ||
      est.empresa_razon_social ||
      est.empresa_nombre ||
      est.entidad_nombre ||
      est.entidad ||
      "Empresa no registrada",
    encargado:
      item.encargado_nombre ||
      item.representante_empresa_nombre ||
      item.supervisor_empresa_nombre ||
      item.jefe_inmediato ||
      item.supervisor ||
      est.encargado_nombre ||
      est.representante_empresa_nombre ||
      est.supervisor_empresa_nombre ||
      "Docente asesor EFSRT",
    proyecto:
      item.proyecto_titulo ||
      item.proyecto ||
      est.proyecto_titulo ||
      est.proyecto ||
      moduloNombre ||
      item.programa_estudios ||
      "Prácticas EFSRT",
    estado: item.estado || est.estado || "En progreso",
  };
};

const claveAlumno = (a) => {
  const dni = String(a?.dni || "").trim();
  if (dni && dni !== "S/N" && !dni.startsWith("SIN-DNI")) return `dni:${dni}`;
  return `id:${String(a?.id_estudiante ?? a?.id ?? "")}`;
};

const esImagen = (nombre = "", tipoMime = "") => {
  if (String(tipoMime).startsWith("image/")) return true;
  return /\.(jpe?g|png|gif|webp|bmp)$/i.test(String(nombre));
};

const esArchivoPermitido = (archivo) =>
  [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ].includes(archivo?.type) ||
  /\.(pdf|doc|docx|xls|xlsx|jpe?g|png|webp|gif)$/i.test(
    String(archivo?.name || "")
  );

const tipoMimePorNombre = (nombre = "") => {
  const extension = String(nombre).split(".").pop()?.toLowerCase();
  return {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
  }[extension] || "";
};

const normalizarEstadoRevision = (val) => {
  const s = String(val || "").toLowerCase();
  if (s.includes("conform") || s.includes("aprob") || s === "validado") return "Conforme";
  if (s.includes("observ") || s.includes("rechaz")) return "Observada";
  return "Por revisar";
};

const formatoPeso = (bytes) => {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const claveEvidenciaItem = (item, idx = 0) =>
  String(item?.id ?? item?.name ?? `ev-item-${idx}`);

const obtenerIdEvidencia = (item) => {
  const id = item?.id_evidencia ?? item?.idEvidencia ?? item?.id;
  return /^\d+$/.test(String(id ?? "")) ? String(id) : null;
};

const claveUnicaArchivo = (item) => {
  if (item?.fileManagerId) return `file-manager:${item.fileManagerId}`;

  const url = String(item?.url || item?.ruta_archivo_o_url || "")
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/\/+$/, "");
  if (url) return `url:${url}`;

  if (item?.file) {
    return `file:${item.file.name}|${item.file.size}|${item.file.lastModified}`;
  }

  if (item?.id !== undefined && item?.id !== null) {
    return `id:${item.id}`;
  }

  return `name:${item?.name || ""}|${item?.size || 0}`;
};

export default function EvaluacionEvidencias({
  darkMode,
  setVista,
  onAbrirExpediente,
  estudianteSeleccionado = null,
}) {
  const d = !!darkMode;
  const t = tema(d);

  const claveSesion = useMemo(() => obtenerClaveSesion(), []);
  const storageAlumnosKey = `ev_efsrt_alumnos_${claveSesion}`;
  const storageEvalsKey = `ev_efsrt_evals_${claveSesion}`;

  const cacheInicialAlumnos = useMemo(() => {
    if (CACHE_ALUMNOS_MEM.clave === claveSesion && Array.isArray(CACHE_ALUMNOS_MEM.lista)) {
      return CACHE_ALUMNOS_MEM.lista;
    }
    return leerStorage(storageAlumnosKey, null);
  }, [claveSesion, storageAlumnosKey]);

  const [registros, setRegistros] = useState(() => cacheInicialAlumnos ?? []);
  const [cargandoAlumnos, setCargandoAlumnos] = useState(() => !cacheInicialAlumnos);
  const [errorAlumnos, setErrorAlumnos] = useState("");
  const [cargandoEvidenciasBD, setCargandoEvidenciasBD] = useState(false);

  const [evals, setEvals] = useState(() => leerStorage(storageEvalsKey, {}));
  const [archivos, setArchivos] = useState({});

  const [pestanaActiva, setPestanaActiva] = useState("evaluacion");
  const [q, setQ] = useState("");
  const [filtro, setFiltro] = useState("Todos");
  const [selAlumnoKey, setSelAlumnoKey] = useState(null);
  const [selModuloKey, setSelModuloKey] = useState("");
  const [tipoIdx, setTipoIdx] = useState(0);
  const [borradores, setBorradores] = useState({});
  const [aviso, setAviso] = useState(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoEvidencia, setEliminandoEvidencia] = useState("");
  const [camaraAbierta, setCamaraAbierta] = useState(false);
  const [camaraStream, setCamaraStream] = useState(null);
  const [errorCamara, setErrorCamara] = useState("");
  const [gestorArchivosAbierto, setGestorArchivosAbierto] = useState(false);
  const [cargandoGestorArchivos, setCargandoGestorArchivos] = useState(false);
  const [errorGestorArchivos, setErrorGestorArchivos] = useState("");
  const [archivosGestor, setArchivosGestor] = useState([]);
  const [seleccionGestor, setSeleccionGestor] = useState([]);
  const [busquedaGestor, setBusquedaGestor] = useState("");
  const videoCamaraRef = useRef(null);
  const solicitudCamaraRef = useRef(0);

  const headersAuth = useCallback(() => {
    const token = obtenerTokenActual();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  useEffect(() => {
    if (!camaraAbierta || !camaraStream || !videoCamaraRef.current) return;
    const video = videoCamaraRef.current;
    video.srcObject = camaraStream;
    video.play().catch(() => {
      setErrorCamara("No se pudo iniciar la vista previa de la cámara.");
    });
    return () => {
      video.srcObject = null;
    };
  }, [camaraAbierta, camaraStream]);

  useEffect(() => {
    const streamActual = camaraStream;
    return () => {
      streamActual?.getTracks().forEach((track) => track.stop());
    };
  }, [camaraStream]);

  useEffect(
    () => () => {
      solicitudCamaraRef.current += 1;
    },
    []
  );

  const estudiantesUnicos = useMemo(() => {
    const mapa = new Map();

    registros.forEach((item, idx) => {
      const reg = normalizarRegistro(item, idx);
      const aKey = claveAlumno(reg);
      const modKey = canonModulo(reg.modulo_nombre) || `mod-${idx}`;

      const infoModulo = {
        key: modKey,
        id_modulo: reg.id_modulo,
        id_expediente: reg.id_expediente,
        portafolio_fisico_revisado: reg.portafolio_fisico_revisado,
        nombre: reg.modulo_nombre,
        entidad: reg.entidad,
        encargado: reg.encargado,
        proyecto: reg.proyecto,
        raw: reg,
      };

      if (!mapa.has(aKey)) {
        mapa.set(aKey, {
          ...reg,
          alumnoKey: aKey,
          modulosMap: new Map([[modKey, infoModulo]]),
        });
      } else {
        const actual = mapa.get(aKey);
        if (!actual.modulosMap.has(modKey)) {
          actual.modulosMap.set(modKey, infoModulo);
        }
      }
    });

    return Array.from(mapa.values()).map((est) => {
      return {
        ...est,
        modulos: Array.from(est.modulosMap.values()),
      };
    });
  }, [registros]);

  const cargarEvidenciasAlumnoBD = useCallback(
    async (alumno, moduloSeleccionado = null) => {
      if (!alumno) return;
      const aKey = claveAlumno(alumno);
      const refId = alumno.id_estudiante ?? alumno.id;
      if (!refId) return;
      const moduloRef = moduloSeleccionado || alumno.modulos?.[0] || null;

      setCargandoEvidenciasBD(true);
      try {
        const params = {
          id_estudiante: refId,
          ...(moduloRef?.id_expediente
            ? { id_expediente: moduloRef.id_expediente }
            : {}),
          ...(moduloRef?.id_modulo ? { id_modulo: moduloRef.id_modulo } : {}),
          ...(alumno.dni ? { dni: alumno.dni } : {}),
        };

        const respuesta = await api.get("/evidencias-efsrt", {
          params,
          headers: headersAuth(),
        });
        const filasEv = extraerLista(respuesta.data);

        if (filasEv.length > 0) {
          setEvals((prev) => {
            const next = { ...prev };
            for (const row of filasEv) {
              const tipoRaw = String(
                row.tipo_evidencia ?? row.tipo ?? row.categoria ?? row.nombre_evidencia ?? ""
              ).toLowerCase();
              const tipoNormalizado = tipoRaw.includes("informe final")
                ? "actividades con foto"
                : tipoRaw;

              const tipoMatch =
                TIPOS.find((tObj) => tipoNormalizado.includes(tObj.id.toLowerCase())) ||
                TIPOS.find((tObj) =>
                  tipoNormalizado.includes(tObj.id.toLowerCase().split(" ")[0])
                ) ||
                TIPOS[0];

              const moduloFila = alumno.modulos?.find(
                (modulo) =>
                  (row.id_expediente &&
                    String(modulo.id_expediente) === String(row.id_expediente)) ||
                  (row.id_modulo &&
                    String(modulo.id_modulo) === String(row.id_modulo)) ||
                  (row.expediente?.id_modulo &&
                    String(modulo.id_modulo) === String(row.expediente.id_modulo))
              );
              const modRowKey =
                moduloFila?.key ||
                canonModulo(row.modulo_nombre || row.nombre_modulo || "") ||
                moduloRef?.key ||
                "general";

              const estadoRev = normalizarEstadoRevision(
                row.estado_revision ?? row.estado ?? (row.revisado ? "Conforme" : "Por revisar")
              );

              const archivosAdjuntos = Array.isArray(row.archivos)
                ? row.archivos.map((f, idx) =>
                    typeof f === "string"
                      ? {
                          id: obtenerIdEvidencia(row) || `bd-${row.id ?? idx}-${idx}`,
                          idEvidencia: obtenerIdEvidencia(row),
                          name: f.split("/").pop() || `evidencia_${idx + 1}`,
                          url: f,
                          size: 0,
                          esFoto: esImagen(f),
                          nota: "",
                          observacionItem: "",
                          seleccionada: row.seleccionada ?? row.revisada ?? true,
                          desdeBD: true,
                        }
                      : {
                          id: f.id ?? `bd-${row.id ?? idx}-${idx}`,
                            idEvidencia:
                              obtenerIdEvidencia(f) ?? obtenerIdEvidencia(row),
                          name: f.nombre_archivo || f.name || f.nombre || `evidencia_${idx + 1}`,
                          url: f.url || f.ruta || f.path || "",
                          size: Number(f.tamano || f.size || 0),
                          esFoto: esImagen(
                            f.nombre_archivo || f.name || f.url || "",
                            f.mime_type || f.type
                          ),
                          nota: f.nota ?? f.calificacion ?? "",
                          observacionItem: f.observacion ?? f.nota_texto ?? "",
                          seleccionada: f.seleccionada ?? f.revisada ?? true,
                          desdeBD: true,
                        }
                  )
                : row.archivo || row.url || row.ruta || row.ruta_archivo_o_url
                  ? [
                      {
                        id: obtenerIdEvidencia(row) || `bd-${row.id ?? 0}`,
                        idEvidencia: obtenerIdEvidencia(row),
                        name:
                          row.nombre_archivo ||
                          String(
                            row.archivo || row.url || row.ruta || row.ruta_archivo_o_url
                          )
                            .split("/")
                            .pop() ||
                          "evidencia",
                        url: urlArchivoEvidencia(
                          row.url || row.archivo || row.ruta || row.ruta_archivo_o_url
                        ),
                        size: Number(row.tamano || row.size || 0),
                        esFoto: esImagen(
                          row.nombre_archivo ||
                            row.archivo ||
                            row.url ||
                            row.ruta_archivo_o_url ||
                            "",
                          row.mime_type || ""
                        ),
                        nota: row.nota ?? "",
                        observacionItem: "",
                        seleccionada: row.seleccionada ?? row.revisada ?? true,
                        desdeBD: true,
                      },
                    ]
                  : [];

              const claveItem = `${aKey}|${modRowKey}|${tipoMatch.id}`;
              const existente = next[claveItem];
              const archivosBDPrevios = existente?.archivosBD || [];
              const combinados = [
                ...archivosBDPrevios.map((archivoPrevio) => {
                  const archivoActualizado = archivosAdjuntos.find(
                    (archivoNuevo) =>
                      archivoPrevio.name === archivoNuevo.name &&
                      archivoPrevio.url === archivoNuevo.url
                  );
                  return archivoActualizado
                    ? {
                        ...archivoPrevio,
                        id: archivoActualizado.id,
                        idEvidencia: archivoActualizado.idEvidencia,
                        desdeBD: true,
                      }
                    : archivoPrevio;
                }),
                ...archivosAdjuntos.filter(
                  (aNew) =>
                    !archivosBDPrevios.some(
                      (aOld) => aOld.name === aNew.name && aOld.url === aNew.url
                    )
                ),
              ];

              next[claveItem] = {
                id_evidencia: row.id_evidencia ?? row.id ?? existente?.id_evidencia ?? null,
                id_expediente:
                  row.id_expediente ?? alumno.id_expediente ?? existente?.id_expediente ?? null,
                id_estudiante: refId,
                dni: alumno.dni,
                modulo_key: modRowKey,
                tipo: tipoMatch.id,
                comentario: row.comentario ?? row.observacion ?? existente?.comentario ?? "",
                logros: row.logros ?? existente?.logros ?? "",
                mejoras: row.aspectos_mejora ?? row.mejoras ?? existente?.mejoras ?? "",
                calificacion:
                  row.calificacion ?? row.nota ?? existente?.calificacion ?? "",
                estado: estadoRev,
                verificadoDocente: Boolean(
                  row.verificado_docente ?? row.revisado ?? estadoRev === "Conforme"
                ),
                fecha:
                  String(
                    row.fecha_actualizacion || row.updated_at || row.fecha || ""
                  ).slice(0, 10) ||
                  existente?.fecha ||
                  new Date().toLocaleDateString("es-PE"),
                archivosBD: combinados,
                cantidadArchivos: combinados.length,
                nombresArchivos: combinados.map((x) => x.name),
              };
            }
            guardarStorage(`ev_efsrt_evals_${obtenerClaveSesion()}`, next);
            return next;
          });
        }
      } catch (error) {
        setAviso({
          tipo: "error",
          texto:
            error?.response?.data?.message ||
            "No se pudieron cargar las evidencias del estudiante y módulo.",
        });
      } finally {
        setCargandoEvidenciasBD(false);
      }
    },
    [headersAuth]
  );

  const sincronizarAlumnos = useCallback(
    async ({ forzarSpinner = false } = {}) => {
      const claveActual = obtenerClaveSesion();
      const sKey = `ev_efsrt_alumnos_${claveActual}`;
      const cached =
        CACHE_ALUMNOS_MEM.clave === claveActual && Array.isArray(CACHE_ALUMNOS_MEM.lista)
          ? CACHE_ALUMNOS_MEM.lista
          : leerStorage(sKey, null);

      if (Array.isArray(cached) && !forzarSpinner) {
        setRegistros(cached);
        setCargandoAlumnos(false);
      } else if (forzarSpinner || !Array.isArray(cached)) {
        setCargandoAlumnos(true);
      }

      setErrorAlumnos("");

      try {
        const resAlumnos = await api.get("/mis-alumnos", {
          headers: headersAuth(),
        });
        const lista = extraerLista(resAlumnos.data).map(normalizarRegistro);
        CACHE_ALUMNOS_MEM.clave = claveActual;
        CACHE_ALUMNOS_MEM.lista = lista;
        setRegistros(lista);
        guardarStorage(sKey, lista);
      } catch (err) {
        console.error("Error al cargar alumnos asignados:", err);
        const respaldo = leerStorage(sKey, null);
        if (Array.isArray(respaldo)) {
          setRegistros(respaldo);
          setErrorAlumnos(
            "No se pudo conectar para actualizar los alumnos. Se muestran datos guardados que podrían estar desactualizados."
          );
        } else {
          setRegistros([]);
          setErrorAlumnos(
            err?.response?.data?.message ||
              "No se pudieron cargar tus alumnos asignados."
          );
        }
      } finally {
        setCargandoAlumnos(false);
      }
    },
    [headersAuth]
  );

  useEffect(() => {
    sincronizarAlumnos({ forzarSpinner: false });
  }, [claveSesion, storageEvalsKey, sincronizarAlumnos]);

  useEffect(() => {
    guardarStorage(storageEvalsKey, evals);
  }, [evals, storageEvalsKey]);

  const claveEv = (aKey, modKey, tipoId) => `${aKey}|${modKey || "general"}|${tipoId}`;

  const registrada = (aKey, modKey, tipoId) => {
    const reg = evals[claveEv(aKey, modKey, tipoId)];
    return Boolean(
      reg &&
        ((reg.archivosBD && reg.archivosBD.length > 0) ||
          (reg.cantidadArchivos && reg.cantidadArchivos > 0) ||
          (reg.nombresArchivos && reg.nombresArchivos.length > 0) ||
          reg.id_evidencia)
    );
  };

  const nRegistradasModulo = (aKey, modKey) =>
    TIPOS.filter((tObj) => registrada(aKey, modKey, tObj.id)).length;

  const nRegistradasAlumno = (est) => {
    const mods = est.modulos || [];
    const objetivoMods = mods.length ? mods : est.modulos?.slice(0, 1) || [];
    return objetivoMods.reduce(
      (acc, m) => acc + nRegistradasModulo(est.alumnoKey, m.key),
      0
    );
  };

  const maxEvidenciasAlumno = (est) => {
    const mods = est.modulos || [];
    const countMods = mods.length ? mods.length : 1;
    return countMods * TIPOS.length;
  };

  const incompletos = estudiantesUnicos.filter(
    (est) => nRegistradasAlumno(est) < maxEvidenciasAlumno(est)
  ).length;

  const visibles = estudiantesUnicos.filter((est) => {
    const n = nRegistradasAlumno(est);
    const totalMax = maxEvidenciasAlumno(est);
    const coincideFiltro =
      filtro === "Todos" ||
      (filtro === "Pendientes" && n < totalMax) ||
      (filtro === "Completos" && n === totalMax);

    const nombresMods = est.modulos.map((m) => m.nombre).join(" ");
    const coincideBusqueda = `${est.nombre} ${est.dni} ${est.entidad} ${nombresMods}`
      .toLowerCase()
      .includes(q.toLowerCase());

    return coincideFiltro && coincideBusqueda;
  });

  useEffect(() => {
    if (estudiantesUnicos.length === 0) return;

    if (estudianteSeleccionado) {
      const norm = normalizarRegistro(estudianteSeleccionado);
      const refKey = claveAlumno(norm);
      const coincidente = estudiantesUnicos.find((est) => est.alumnoKey === refKey);
      if (coincidente) {
        setFiltro("Todos");
        setSelAlumnoKey(coincidente.alumnoKey);
        const modSugerido = canonModulo(norm.modulo_nombre);
        const modulo =
          coincidente.modulos.find((item) => item.key === modSugerido) ||
          coincidente.modulos[0];
        setSelModuloKey(modulo?.key || "");
        setTipoIdx(0);
        cargarEvidenciasAlumnoBD(coincidente, modulo);
        return;
      }
    }

    if (!selAlumnoKey) {
      const primero = estudiantesUnicos[0];
      setSelAlumnoKey(primero.alumnoKey);
      setSelModuloKey(primero.modulos[0]?.key || "");
      setTipoIdx(0);
      cargarEvidenciasAlumnoBD(primero, primero.modulos[0]);
    }
  }, [estudianteSeleccionado, estudiantesUnicos, selAlumnoKey, cargarEvidenciasAlumnoBD]);

  const alumnoActual =
    estudiantesUnicos.find((est) => est.alumnoKey === selAlumnoKey) || null;

  const moduloActual = useMemo(() => {
    if (!alumnoActual?.modulos?.length) return null;
    return (
      alumnoActual.modulos.find((m) => m.key === selModuloKey) ||
      alumnoActual.modulos[0]
    );
  }, [alumnoActual, selModuloKey]);

  useEffect(() => {
    if (moduloActual && moduloActual.key !== selModuloKey) {
      setSelModuloKey(moduloActual.key);
    }
  }, [moduloActual, selModuloKey]);

  const tipoActualObj = TIPOS[tipoIdx] || TIPOS[0];
  const tipoActual = tipoActualObj.id;
  const soloFotosActividad = tipoActual === "Actividades con foto";

  const claveActual =
    alumnoActual && moduloActual
      ? claveEv(alumnoActual.alumnoKey, moduloActual.key, tipoActual)
      : null;

  const guardada = claveActual ? evals[claveActual] : null;

  const borBase = (claveActual && borradores[claveActual]) || {
    comentario: guardada?.comentario || "",
    logros: guardada?.logros || "",
    mejoras: guardada?.mejoras || "",
    estado: guardada?.estado || "Por revisar",
    calificacion: guardada?.calificacion ?? "",
    verificadoDocente: Boolean(guardada?.verificadoDocente),
  };
  const bor = borBase;

  const setBor = (cambio) => {
    if (!claveActual) return;
    setBorradores((prev) => ({
      ...prev,
      [claveActual]: { ...bor, ...cambio },
    }));
  };

  const archivosNuevos = claveActual
    ? archivos[claveActual] || LISTA_VACIA
    : LISTA_VACIA;
  const archivosBDActuales = guardada?.archivosBD || LISTA_VACIA;

  const todasEvidenciasActuales = useMemo(() => {
    const unicas = new Map();
    [
      ...archivosBDActuales.map((item, idx) => ({
        ...item,
        esDeBD: true,
        indice: idx,
        itemKey: claveEvidenciaItem(item, idx),
      })),
      ...archivosNuevos.map((item, idx) => ({
        ...item,
        esDeBD: false,
        indice: idx,
        itemKey: claveEvidenciaItem(item, idx),
      })),
    ].forEach((item) => {
      const key = claveUnicaArchivo(item);
      if (!unicas.has(key)) unicas.set(key, item);
    });
    return Array.from(unicas.values());
  }, [archivosBDActuales, archivosNuevos]);

  const fotosPortafolio = useMemo(
    () => todasEvidenciasActuales.filter((item) => item.esFoto),
    [todasEvidenciasActuales]
  );

  const documentosAdjuntos = useMemo(
    () => todasEvidenciasActuales.filter((item) => !item.esFoto),
    [todasEvidenciasActuales]
  );

  const archivosSeleccionadosCount = useMemo(() => {
    return todasEvidenciasActuales.filter(
      (item) => item.seleccionada !== false
    ).length;
  }, [todasEvidenciasActuales]);

  const totalArchivosEvidencia = todasEvidenciasActuales.length;
  const registrosExpediente = useMemo(() => {
    if (!alumnoActual || !moduloActual) return [];

    return TIPOS.flatMap((tipo) => {
      const registro = evals[claveEv(alumnoActual.alumnoKey, moduloActual.key, tipo.id)];
      if (!registro) return [];

      const adjuntos = Array.isArray(registro.archivosBD) ? registro.archivosBD : [];
      const tieneDetalle = [
        registro.comentario,
        registro.logros,
        registro.mejoras,
        registro.calificacion,
      ].some((valor) => String(valor ?? "").trim() !== "");

      if (adjuntos.length === 0 && !tieneDetalle && !registro.id_evidencia) {
        return [];
      }

      return [{
        tipo: tipo.id,
        registro,
        adjuntos,
        estado: registro.estado || "Por revisar",
      }];
    });
  }, [alumnoActual, moduloActual, evals]);

  const cambiosDetalle = Boolean(claveActual) &&
    (guardada
      ? bor.comentario !== (guardada.comentario || "") ||
        bor.logros !== (guardada.logros || "") ||
        bor.mejoras !== (guardada.mejoras || "") ||
        bor.estado !== (guardada.estado || "Por revisar") ||
        String(bor.calificacion ?? "") !== String(guardada.calificacion ?? "") ||
        Boolean(bor.verificadoDocente) !== Boolean(guardada.verificadoDocente)
      : bor.comentario.trim() !== "" ||
        bor.logros.trim() !== "" ||
        bor.mejoras.trim() !== "" ||
        bor.estado !== "Por revisar" ||
        String(bor.calificacion ?? "").trim() !== "" ||
        Boolean(bor.verificadoDocente));

  const sucio = Boolean(claveActual) &&
    (cambiosDetalle || archivosNuevos.length > 0);

  const elegirAlumno = (est) => {
    setSelAlumnoKey(est.alumnoKey);
    setSelModuloKey(est.modulos[0]?.key || "");
    setTipoIdx(0);
    setAviso(null);
    cargarEvidenciasAlumnoBD(est, est.modulos[0]);
  };

  const elegirModulo = (modKey) => {
    setSelModuloKey(modKey);
    setTipoIdx(0);
    setAviso(null);
    const modulo = alumnoActual?.modulos?.find((item) => item.key === modKey);
    if (alumnoActual && modulo) cargarEvidenciasAlumnoBD(alumnoActual, modulo);
  };

  const elegirTipo = (i) => {
    setTipoIdx(i);
    setAviso(null);
  };

  const irAlExpedienteAlumno = (alumno) => {
    if (!alumno) return;
    const payload = {
      ...alumno,
      modulo_nombre: moduloActual?.nombre || alumno.modulo_nombre,
      id_modulo: moduloActual?.id_modulo ?? alumno.id_modulo,
    };

    try {
      localStorage.setItem("expediente_alumno_seleccionado", JSON.stringify(payload));
    } catch {
      /* ignorar error de storage */
    }

    onAbrirExpediente?.(payload);
    setVista?.("Expediente Alumno");
  };

  const agregarArchivos = (nuevos) => {
    if (!claveActual || nuevos.length === 0) return;

    const entradas = nuevos.map((entrada) =>
      entrada instanceof File ? { file: entrada } : entrada
    );
    const soloFotos = tipoActual === "Actividades con foto";
    const validos = entradas.filter(
      (entrada) =>
        entrada?.file &&
        (soloFotos
          ? esImagen(entrada.file.name, entrada.file.type)
          : esArchivoPermitido(entrada.file) ||
            esImagen(entrada.file.name, entrada.file.type))
    );

    if (validos.length !== entradas.length) {
      setAviso({
        tipo: "error",
        texto: soloFotos
          ? "Para esta evidencia, selecciona únicamente fotos."
          : "Algunos archivos tienen un formato no permitido.",
      });
    }

    const MAX_MB = 15;
    const dentroDelLimite = validos.filter(
      (entrada) => entrada.file.size <= MAX_MB * 1024 * 1024
    );

    if (dentroDelLimite.length !== validos.length) {
      setAviso({ tipo: "error", texto: "Cada foto o archivo debe pesar como máximo 15 MB." });
    }

    if (dentroDelLimite.length > 0) {
      const mapeados = dentroDelLimite.map(({ file, fileManagerId }, i) => ({
        id: `local-${Date.now()}-${i}`,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        esFoto: esImagen(file.name, file.type),
        previewUrl: esImagen(file.name, file.type) ? URL.createObjectURL(file) : "",
        fileManagerId: fileManagerId || null,
        nota: "",
        observacionItem: "",
        seleccionada: true,
        desdeBD: false,
      }));

      const clavesExistentes = new Set(
        (archivos[claveActual] || []).map(claveUnicaArchivo)
      );
      const mapeadosUnicos = mapeados.filter((item) => {
        const key = claveUnicaArchivo(item);
        if (clavesExistentes.has(key)) return false;
        clavesExistentes.add(key);
        return true;
      });

      if (mapeadosUnicos.length > 0) {
        setArchivos((prev) => ({
          ...prev,
          [claveActual]: [...(prev[claveActual] || []), ...mapeadosUnicos],
        }));
      }

      if (
        validos.length === entradas.length &&
        dentroDelLimite.length === validos.length
      ) {
        setAviso(
          mapeadosUnicos.length < mapeados.length
            ? {
                tipo: "ok",
                texto: "Los archivos repetidos no se añadieron nuevamente.",
              }
            : null
        );
      }
    }
  };

  const adjuntarArchivos = (e) => {
    agregarArchivos(Array.from(e.target.files || []));
    e.target.value = "";
  };

  const soltarArchivos = (e) => {
    e.preventDefault();
    setArrastrando(false);
    agregarArchivos(Array.from(e.dataTransfer.files || []));
  };

  const abrirCamara = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setAviso({
        tipo: "error",
        texto: "La cámara requiere un navegador compatible y una conexión segura (HTTPS).",
      });
      return;
    }

    const solicitud = ++solicitudCamaraRef.current;
    setErrorCamara("");
    setCamaraAbierta(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      if (solicitud !== solicitudCamaraRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      setCamaraStream(stream);
    } catch (error) {
      if (solicitud === solicitudCamaraRef.current) {
        const mensaje =
          error?.name === "NotAllowedError"
            ? "Permite el acceso a la cámara para tomar evidencias."
            : error?.name === "NotFoundError"
              ? "No se encontró una cámara disponible en este dispositivo."
              : error?.message || "No se pudo abrir la cámara.";
        setErrorCamara(mensaje);
        setAviso({ tipo: "error", texto: mensaje });
      }
    }
  };

  const cerrarCamara = () => {
    solicitudCamaraRef.current += 1;
    setCamaraAbierta(false);
    setCamaraStream(null);
  };

  const capturarFoto = () => {
    const video = videoCamaraRef.current;
    if (!video?.videoWidth || !video?.videoHeight) {
      setErrorCamara("Espera a que la cámara muestre la imagen antes de tomar la foto.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setErrorCamara("No se pudo preparar la imagen para guardarla.");
      return;
    }
    context.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setErrorCamara("No se pudo crear el archivo de la foto.");
          return;
        }
        const fecha = new Date().toISOString().replace(/[:.]/g, "-");
        agregarArchivos([
          new File([blob], `evidencia-${fecha}.jpg`, { type: "image/jpeg" }),
        ]);
        setAviso({
          tipo: "ok",
          texto: "Foto agregada. Presiona «Guardar cambios» para registrarla.",
        });
      },
      "image/jpeg",
      0.92
    );
  };

  const abrirGestorArchivos = async () => {
    setGestorArchivosAbierto(true);
    setCargandoGestorArchivos(true);
    setErrorGestorArchivos("");
    setSeleccionGestor([]);
    setBusquedaGestor("");
    try {
      invalidateApiCache("/apps/archivos");
      const respuesta = await api.get("/apps/archivos", {
        headers: headersAuth(),
      });
      const datos = respuesta?.data?.data || respuesta?.data || {};
      setArchivosGestor(
        (Array.isArray(datos.items) ? datos.items : []).filter(
          (item) =>
            item.tipo === "archivo" &&
            esArchivoPermitido({
              name: item.nombre,
              type: item.mime_type || item.type || "",
            })
        )
      );
    } catch (error) {
      setErrorGestorArchivos(
        error?.response?.data?.message ||
          "No se pudieron cargar los archivos del File Manager."
      );
    } finally {
      setCargandoGestorArchivos(false);
    }
  };

  const alternarSeleccionGestor = (id) => {
    setSeleccionGestor((actuales) =>
      actuales.includes(id)
        ? actuales.filter((seleccionado) => seleccionado !== id)
        : [...actuales, id]
    );
  };

  const agregarDesdeGestorArchivos = async () => {
    const seleccionados = archivosGestor.filter((item) =>
      seleccionGestor.includes(String(item.id))
    );
    if (seleccionados.length === 0) {
      setErrorGestorArchivos("Selecciona al menos un archivo para adjuntar.");
      return;
    }

    setCargandoGestorArchivos(true);
    setErrorGestorArchivos("");
    try {
      const entradas = await Promise.all(
        seleccionados.map(async (item) => {
          if (Number(item.tam || item.size || 0) > 15 * 1024 * 1024) {
            throw new Error(`${item.nombre} supera el límite de 15 MB.`);
          }
          const respuesta = await api.get(
            `/apps/archivos/${encodeURIComponent(item.id)}/descargar`,
            { responseType: "blob", timeout: 120000 }
          );
          const tipoRespuesta =
            respuesta.data.type && respuesta.data.type !== "application/octet-stream"
              ? respuesta.data.type
              : "";
          const tipo =
            item.mime_type ||
            (String(item.type || "").includes("/") ? item.type : "") ||
            tipoRespuesta ||
            tipoMimePorNombre(item.nombre);
          const file = new File([respuesta.data], item.nombre, {
            type: tipo,
          });
          return { file, fileManagerId: String(item.id) };
        })
      );
      agregarArchivos(entradas);
      setGestorArchivosAbierto(false);
    } catch (error) {
      setErrorGestorArchivos(
        error?.response?.data?.message ||
          error?.message ||
          "No se pudieron adjuntar los archivos seleccionados."
      );
    } finally {
      setCargandoGestorArchivos(false);
    }
  };

  const archivosGestorFiltrados = archivosGestor.filter((item) =>
    String(item.nombre || "")
      .toLowerCase()
      .includes(busquedaGestor.trim().toLowerCase())
  );

  const alternarSeleccionEvidencia = (esDeBD, indice) => {
    if (!claveActual) return;
    if (esDeBD) {
      setEvals((prev) => {
        const reg = prev[claveActual];
        if (!reg) return prev;
        const nextBD = (reg.archivosBD || []).map((item, idx) =>
          idx === indice ? { ...item, seleccionada: !(item.seleccionada !== false) } : item
        );
        const next = {
          ...prev,
          [claveActual]: { ...reg, archivosBD: nextBD },
        };
        guardarStorage(`ev_efsrt_evals_${obtenerClaveSesion()}`, next);
        return next;
      });
    } else {
      setArchivos((prev) => ({
        ...prev,
        [claveActual]: (prev[claveActual] || []).map((item, idx) =>
          idx === indice ? { ...item, seleccionada: !(item.seleccionada !== false) } : item
        ),
      }));
    }
  };

  const eliminarEvidencia = async (item) => {
    if (!claveActual || guardando || eliminandoEvidencia) return;

    const esPersistida = Boolean(item.esDeBD || item.desdeBD);
    const idEvidencia = obtenerIdEvidencia(item);
    if (esPersistida && !idEvidencia) {
      setAviso({
        tipo: "error",
        texto: "No se identificó esta evidencia. Actualiza la lista e inténtalo nuevamente.",
      });
      return;
    }

    if (!window.confirm(`¿Eliminar la evidencia "${item.name}"?`)) return;

    const claveArchivo = claveUnicaArchivo(item);
    setEliminandoEvidencia(claveArchivo);
    try {
      if (esPersistida) {
        await api.delete(`/evidencias/${idEvidencia}`, {
          headers: headersAuth(),
        });
        invalidateApiCache("/evidencias-efsrt");
      }

      const archivosBDRestantes = esPersistida
        ? archivosBDActuales.filter(
            (archivo) => obtenerIdEvidencia(archivo) !== idEvidencia
          )
        : archivosBDActuales;
      const archivosPendientesRestantes = (archivos[claveActual] || []).filter(
        (archivo) => claveUnicaArchivo(archivo) !== claveArchivo
      );
      const archivosRestantes = Array.from(
        new Map(
          [...archivosBDRestantes, ...archivosPendientesRestantes].map(
            (archivo) => [claveUnicaArchivo(archivo), archivo]
          )
        ).values()
      );

      if (esPersistida) {
        const registroActualizado = {
          ...(evals[claveActual] || guardada || {}),
          id_evidencia: archivosBDRestantes.length
            ? obtenerIdEvidencia(archivosBDRestantes[0])
            : null,
          archivosBD: archivosBDRestantes,
          cantidadArchivos: archivosRestantes.length,
          archivosSeleccionados: archivosRestantes
            .filter((archivo) => archivo.seleccionada !== false)
            .map((archivo) => archivo.name),
          nombresArchivos: archivosRestantes.map((archivo) => archivo.name),
        };
        const evalsActualizados = {
          ...evals,
          [claveActual]: registroActualizado,
        };
        setEvals(evalsActualizados);
        guardarStorage(storageEvalsKey, evalsActualizados);
        window.dispatchEvent(new Event("evidencias:actualizadas"));
        window.dispatchEvent(new Event("expediente:actualizado"));
      }

      setArchivos((prev) => ({
        ...prev,
        [claveActual]: archivosPendientesRestantes,
      }));
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      setAviso({ tipo: "ok", texto: "La evidencia se eliminó." });
    } catch (error) {
      setAviso({
        tipo: "error",
        texto:
          error?.response?.data?.message ||
          error.message ||
          "No se pudo eliminar la evidencia.",
      });
    } finally {
      setEliminandoEvidencia("");
    }
  };

  const abrirArchivo = (item) => {
    if (item?.file) {
      const url = item.previewUrl || URL.createObjectURL(item.file);
      const ventana = window.open(url, "_blank");
      if (!ventana) {
        if (!item.previewUrl) URL.revokeObjectURL(url);
        setAviso({ tipo: "error", texto: "Permite las ventanas emergentes para visualizar el archivo." });
        return;
      }
      if (!item.previewUrl) setTimeout(() => URL.revokeObjectURL(url), 60000);
      return;
    }
    if (item?.url) {
      window.open(item.url, "_blank", "noopener,noreferrer");
    }
  };

  const guardar = async () => {
    if (!alumnoActual || !moduloActual || !claveActual) return;

    const notaNum =
      String(bor.calificacion ?? "").trim() !== ""
        ? Number(bor.calificacion)
        : null;

    if (notaNum !== null && (Number.isNaN(notaNum) || notaNum < 0 || notaNum > 20)) {
      setAviso({ tipo: "error", texto: "La calificación debe estar entre 0 y 20." });
      return;
    }

    if (notaNum === null && archivosNuevos.length === 0 && !cambiosDetalle) {
      setAviso({
        tipo: "error",
        texto: "No hay cambios pendientes. Adjunta evidencias o modifica la evaluación antes de guardar.",
      });
      return;
    }

    setGuardando(true);
    let errorCopiaFileManager = "";
    let evidenciasConfirmadas = false;
    try {
      const archivosSeleccionados = [
        ...archivosBDActuales.filter((x) => x.seleccionada !== false),
        ...archivosNuevos.filter((x) => x.seleccionada !== false),
      ];

      const idEst = alumnoActual.id_estudiante ?? alumnoActual.id;
      const idExpediente =
        moduloActual.id_expediente ?? alumnoActual.id_expediente ?? null;
      let registrosGuardados = [];

      if (archivosNuevos.length > 0) {
        if (!idEst || !moduloActual.id_modulo) {
          throw new Error(
            "Falta el estudiante o módulo para vincular las evidencias."
          );
        }

        const formData = new FormData();
        formData.append("id_estudiante", String(idEst));
        formData.append("id_modulo", String(moduloActual.id_modulo));
        if (idExpediente) {
          formData.append("id_expediente", String(idExpediente));
        }
        formData.append("tipo_evidencia", tipoActual);
        formData.append("titulo_evidencia", tipoActual);

        archivosNuevos.forEach((item) => {
          if (item.file) formData.append("archivos[]", item.file, item.name);
        });

        const res = await api.post("/evidencias-efsrt", formData, {
          headers: {
            ...headersAuth(),
            "Content-Type": "multipart/form-data",
          },
        });
        registrosGuardados = extraerLista(res?.data);
        if (registrosGuardados.length === 0 && res?.data?.data) {
          registrosGuardados = [res.data.data];
        }
        if (registrosGuardados.length !== archivosNuevos.length) {
          throw new Error("El servidor no confirmó todos los archivos de evidencia.");
        }

        try {
          const fotosNuevas = archivosNuevos
            .filter((item) => item.esFoto && !item.fileManagerId)
            .map((item) => item.file)
            .filter(Boolean);
          const resultadoFileManager = await copiarImagenesEfsrtAlFileManager({
            archivos: fotosNuevas,
            idExpediente,
            idEstudiante: idEst,
            idModulo: moduloActual.id_modulo,
            nombreEstudiante:
              alumnoActual.nombre ||
              [alumnoActual.nombres, alumnoActual.apellidos]
                .filter(Boolean)
                .join(" "),
            nombreModulo: moduloActual.nombre,
          });
          if (resultadoFileManager.fallidas > 0) {
            errorCopiaFileManager =
              `${resultadoFileManager.fallidas} foto(s) no se copiaron al Administrador de archivos.` +
              (resultadoFileManager.mensajeError
                ? ` ${resultadoFileManager.mensajeError}`
                : "");
          }
        } catch (error) {
          errorCopiaFileManager =
            error?.response?.data?.message ||
            error?.message ||
            "No se pudieron copiar las fotos al Administrador de archivos.";
        }
      }

      const archivosCombinados = Array.from(
        new Map([
          ...archivosBDActuales,
          ...registrosGuardados.map((registro, index) => {
            const item = archivosNuevos[index];
            const ruta = registro.url || registro.ruta_archivo_o_url || "";
            return {
              id:
                obtenerIdEvidencia(registro) ??
                registro.id ??
                item.id,
              idEvidencia: obtenerIdEvidencia(registro),
              name: registro.name || registro.nombre_archivo || item.name,
              size: item.size,
              esFoto: item.esFoto,
              url: urlArchivoEvidencia(ruta),
              nota: item.nota ?? "",
              observacionItem: item.observacionItem ?? "",
              seleccionada: item.seleccionada !== false,
              desdeBD: true,
            };
          }),
        ].map((item) => [claveUnicaArchivo(item), item])).values()
      );

      if (registrosGuardados.length > 0) {
        const evaluacionConEvidencias = {
          ...guardada,
          id_evidencia:
            registrosGuardados[0]?.id_evidencia ??
            registrosGuardados[0]?.id ??
            guardada?.id_evidencia ??
            null,
          id_expediente:
            registrosGuardados[0]?.id_expediente ??
            idExpediente ??
            guardada?.id_expediente ??
            null,
          id_estudiante: idEst,
          dni: alumnoActual.dni,
          modulo_key: moduloActual.key,
          tipo: tipoActual,
          archivosBD: archivosCombinados,
          cantidadArchivos: archivosCombinados.length,
          nombresArchivos: archivosCombinados.map((item) => item.name),
        };
        const evalsParciales = {
          ...evals,
          [claveActual]: evaluacionConEvidencias,
        };

        setEvals(evalsParciales);
        guardarStorage(storageEvalsKey, evalsParciales);
        setArchivos((prev) => ({ ...prev, [claveActual]: [] }));
        archivosNuevos.forEach((item) => {
          if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        });
        evidenciasConfirmadas = true;
        window.dispatchEvent(new Event("evidencias:actualizadas"));
      }

      if (notaNum !== null || cambiosDetalle) {
        await api.post(
          "/calificaciones-efsrt",
          {
            ...(idExpediente ? { id_expediente: idExpediente } : {}),
            id_estudiante: idEst,
            ...(moduloActual.id_modulo
              ? { id_modulo: moduloActual.id_modulo }
              : {}),
            ...(notaNum !== null
              ? { calificacion: notaNum, nota: notaNum }
              : {}),
            ...(cambiosDetalle
              ? {
                  detalle_evaluacion: {
                    tipo_evidencia: tipoActual,
                    comentario: bor.comentario,
                    logros: bor.logros,
                    mejoras: bor.mejoras,
                    estado_revision: bor.estado,
                    verificado_docente: Boolean(bor.verificadoDocente),
                    calificacion: notaNum,
                    evidencias: archivosCombinados.map((item, index) => ({
                      id: String(item.id ?? index),
                      nombre: item.name,
                      nota: item.nota ?? "",
                      observacion: item.observacionItem ?? "",
                      seleccionada: item.seleccionada !== false,
                    })),
                  },
                }
              : {}),
          },
          { headers: headersAuth() }
        );
      }

      const nuevaEval = {
        id_evidencia:
          registrosGuardados[0]?.id_evidencia ??
          registrosGuardados[0]?.id ??
          guardada?.id_evidencia ??
          null,
        id_expediente:
          registrosGuardados[0]?.id_expediente ??
          idExpediente ??
          guardada?.id_expediente ??
          null,
        id_estudiante: idEst,
        dni: alumnoActual.dni,
        modulo_key: moduloActual.key,
        tipo: tipoActual,
        comentario: bor.comentario,
        logros: bor.logros,
        mejoras: bor.mejoras,
        calificacion: notaNum !== null ? notaNum : "",
        estado: bor.estado,
        verificadoDocente: Boolean(bor.verificadoDocente),
        revisado: bor.estado === "Conforme",
        fecha: new Date().toLocaleDateString("es-PE"),
        archivosBD: archivosCombinados,
        archivosSeleccionados: archivosSeleccionados.map((a) => a.name),
        cantidadArchivos: archivosCombinados.length,
        nombresArchivos: archivosCombinados.map((archivo) => archivo.name),
      };

      const nextEvals = {
        ...evals,
        [claveActual]: nuevaEval,
      };

      setEvals(nextEvals);
      guardarStorage(storageEvalsKey, nextEvals);

      window.dispatchEvent(new Event("expediente:actualizado"));
      window.dispatchEvent(new Event("evidencias:actualizadas"));
      setAviso({
        tipo: errorCopiaFileManager ? "error" : "ok",
        texto: errorCopiaFileManager
          ? `Cambios guardados en el expediente. ${errorCopiaFileManager}`
          : notaNum !== null
            ? `${tipoActual} (${moduloActual.nombre}) guardada${
                notaNum !== null
                  ? ` · ${Number(notaNum).toFixed(2)} de 20`
                  : ""
              }.`
            : archivosNuevos.length > 0
              ? `${archivosNuevos.length} evidencia(s) guardada(s).`
              : "Cambios guardados en el expediente.",
      });
    } catch (error) {
      setAviso({
        tipo: "error",
        texto: evidenciasConfirmadas
          ? `Las evidencias sí se guardaron, pero no se pudo guardar el detalle: ${
              error?.response?.data?.message ||
              error.message ||
              "Error desconocido."
            }`
          : error?.response?.data?.message ||
            error.message ||
            "No se pudo guardar la evidencia del estudiante.",
      });
    } finally {
      setGuardando(false);
    }
  };

  const secundario = d ? "text-slate-400" : "text-slate-500";
  const campoSuave = d
    ? "bg-slate-800 border-gray-700 text-gray-100 placeholder:text-slate-500 focus-within:border-[var(--color-system-action-border)] focus-within:ring-2 focus-within:ring-[var(--color-system-action-focus)]"
    : "bg-slate-100/80 border-slate-200/80 text-slate-800 placeholder:text-slate-400";
  const tarjetaBorde = d
    ? "bg-slate-900 border-gray-800"
    : "bg-white border-slate-200/90";

  const renderTarjetaEvidencia = (item) => {
    const sel = item.seleccionada !== false;
    const srcFoto = item.previewUrl || item.url || "";
    const claveArchivo = claveUnicaArchivo(item);
    const eliminando = eliminandoEvidencia === claveArchivo;

    return (
      <div
        key={`${item.esDeBD ? "bd" : "new"}-${item.itemKey}-${item.indice}`}
        className={`rounded-xl border p-3.5 text-xs transition ${
          sel
            ? "border-[var(--color-system-action-border)] bg-[var(--color-system-action-soft)]"
            : `${campoSuave}`
        }`}
      >
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => alternarSeleccionEvidencia(item.esDeBD, item.indice)}
            title={sel ? "Elegida para revisión" : "Elegir para revisión"}
            className="mt-0.5 shrink-0 cursor-pointer text-emerald-600"
          >
            {sel ? (
              <CheckSquare size={16} />
            ) : (
              <Square size={16} className={secundario} />
            )}
          </button>

          {item.esFoto && srcFoto ? (
            <img
              src={srcFoto}
              alt={item.name}
              onClick={() => abrirArchivo(item)}
              className="h-11 w-11 shrink-0 cursor-pointer rounded-lg object-cover"
            />
          ) : (
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg border ${campoSuave}`}
            >
              {item.esFoto ? <ImageIcon size={16} /> : <FileText size={16} />}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold">{item.name}</p>
                <p className={`mt-0.5 text-[11px] ${secundario}`}>
                  {item.esFoto ? "Foto del portafolio" : "Documento"}
                  {item.size ? ` · ${formatoPeso(item.size)}` : ""}
                  {" · "}
                  {sel ? "Elegida" : "No elegida"}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {(item.url || item.file) && (
                  <button
                    type="button"
                    onClick={() => abrirArchivo(item)}
                    title="Ver archivo"
                    className="cursor-pointer rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Eye size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => eliminarEvidencia(item)}
                  disabled={guardando || Boolean(eliminandoEvidencia)}
                  title={eliminando ? "Eliminando..." : "Eliminar evidencia"}
                  aria-label={`Eliminar ${item.name}`}
                  className="cursor-pointer rounded-lg p-1.5 text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`space-y-4 text-sm ${t.texto}`}>
      {/* Barra superior estilo ficha de evaluación */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${tarjetaBorde}`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => sincronizarAlumnos({ forzarSpinner: true })}
            title="Actualizar lista de estudiantes"
            className={`grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg border transition ${t.boton}`}
          >
            <RefreshCcw size={15} className={cargandoAlumnos ? "animate-spin" : ""} />
          </button>

          {alumnoActual ? (
            <>
              <AvatarEstudiante
                estudiante={alumnoActual}
                className="h-9 w-9 shrink-0 rounded-full text-xs font-bold"
                fallbackClassName="bg-blue-100 text-blue-700"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight">
                  {alumnoActual.nombre}
                </p>
                <p className={`truncate text-xs ${secundario}`}>
                  {moduloActual?.nombre || alumnoActual.modulo_nombre}
                  {alumnoActual.dni ? ` · DNI ${alumnoActual.dni}` : ""}
                </p>
              </div>
            </>
          ) : (
            <div>
              <p className="text-sm font-bold">Evaluación de Evidencias EFSRT</p>
              <p className={`text-xs ${secundario}`}>Selecciona un estudiante</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${campoSuave}`}>
            Por completar: {incompletos}
          </span>

          <button
            type="button"
            disabled={guardando || !alumnoActual}
            onClick={guardar}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition disabled:opacity-50 ${
              d
                ? "bg-slate-100 text-slate-900 hover:bg-white"
                : "bg-slate-200/90 text-slate-700 hover:bg-slate-300/80"
            } ${foco}`}
          >
            <ClipboardCheck size={14} />
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </div>

      {/* Franja de encargado / entidad */}
      <div className={`rounded-xl border px-4 py-2.5 ${tarjetaBorde}`}>
        <p className={`text-[11px] font-medium ${secundario}`}>
          Encargado de la práctica / centro
        </p>
        <p className="mt-0.5 text-xs font-semibold">
          {moduloActual?.encargado || alumnoActual?.encargado || "Docente asesor EFSRT"}
        </p>
        <p className={`text-[11px] ${secundario}`}>
          {moduloActual?.entidad || alumnoActual?.entidad || "Empresa no registrada"}
          {cargandoEvidenciasBD ? " · Sincronizando evidencias..." : ""}
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Lista compacta de estudiantes asignados */}
        <aside className={`overflow-hidden rounded-xl border ${tarjetaBorde}`}>
          <div className={`space-y-2.5 border-b p-3.5 ${t.borde}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">
                Estudiantes
              </span>
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${campoSuave}`}>
                {estudiantesUnicos.length}
              </span>
            </div>

            <div className="relative">
              <Search
                size={13}
                className={`absolute left-2.5 top-1/2 -translate-y-1/2 ${secundario}`}
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar nombre o DNI..."
                className={`w-full rounded-lg border py-1.5 pl-8 pr-2.5 text-xs outline-none ${campoSuave}`}
              />
            </div>

            <div className="flex gap-1">
              {["Todos", "Pendientes", "Completos"].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFiltro(f)}
                  className={`flex-1 cursor-pointer rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                    filtro === f ? t.chipOn : t.boton
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {errorAlumnos && estudiantesUnicos.length > 0 && (
            <div
              role="status"
              className="mb-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200"
            >
              <AlertCircle size={14} className="mr-1.5 inline-block align-text-bottom" />
              {errorAlumnos}
            </div>
          )}

          <ul className="max-h-[680px] divide-y divide-slate-200/60 overflow-y-auto dark:divide-slate-800">
            {cargandoAlumnos && estudiantesUnicos.length === 0 ? (
              <li className={`px-4 py-8 text-center text-xs ${secundario}`}>
                Cargando estudiantes...
              </li>
            ) : errorAlumnos && estudiantesUnicos.length === 0 ? (
              <li className="px-4 py-8 text-center text-xs text-rose-500">
                {errorAlumnos}
              </li>
            ) : visibles.length === 0 ? (
              <li className={`px-4 py-8 text-center text-xs ${secundario}`}>
                Sin coincidencias.
              </li>
            ) : (
              visibles.map((est) => {
                const activo = est.alumnoKey === selAlumnoKey;
                const n = nRegistradasAlumno(est);
                const maxEv = maxEvidenciasAlumno(est);
                return (
                  <li key={est.alumnoKey}>
                    <button
                      type="button"
                      onClick={() => elegirAlumno(est)}
                      className={`flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2.5 text-left transition ${
                        activo
                          ? d
                            ? "bg-emerald-500/10"
                            : "bg-emerald-50/70"
                          : t.fila
                      }`}
                    >
                      <AvatarEstudiante
                        estudiante={est}
                        className="h-8 w-8 rounded-full text-xs font-bold"
                        fallbackClassName={
                          activo
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-200 text-slate-700"
                        }
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold">
                          {est.nombre}
                        </span>
                        <span className={`block truncate text-[11px] ${secundario}`}>
                          {est.dni ? `DNI ${est.dni}` : est.modulo_nombre}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold">
                        <span className={n >= maxEv ? "text-emerald-600" : secundario}>
                          {n}/{maxEv}
                        </span>
                        <ChevronRight size={13} className={secundario} />
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </aside>

        {/* Área principal de evaluación de evidencias */}
        {alumnoActual && moduloActual ? (
          <div className="space-y-4">
            {/* Secciones del expediente */}
            <div className={`flex flex-wrap items-center justify-between gap-3 border-b ${t.borde}`}>
              <nav
                className="flex gap-4 sm:gap-6"
                aria-label="Secciones del expediente EFSRT"
              >
                {PESTANAS.map((tab, index) => {
                  const IconoTab = tab.icono;
                  const activa = pestanaActiva === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPestanaActiva(tab.id)}
                      role="tab"
                      aria-selected={activa}
                      title={`Sección ${index + 1} de 3: ${tab.label}`}
                      className={`inline-flex cursor-pointer items-center gap-2 border-b-2 pb-3 text-xs font-semibold transition ${
                        activa
                          ? "border-emerald-600 text-emerald-600"
                          : `border-transparent ${secundario} hover:text-slate-900 dark:hover:text-white`
                      }`}
                    >
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-slate-200/70 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                        {index + 1}
                      </span>
                      <IconoTab size={14} />
                      <span>{tab.label}</span>
                      {tab.id === "evidencias" && (
                        <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${campoSuave}`}>
                          {archivosSeleccionadosCount}/{totalArchivosEvidencia}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => irAlExpedienteAlumno(alumnoActual)}
                className="mb-2 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                Abrir expediente
                <ExternalLink size={12} />
              </button>
            </div>

            {/* Selector de módulo y tipo de evidencia */}
            <div className="flex flex-wrap items-center gap-3">
              <div className={`min-w-[230px] flex-1 rounded-xl border px-3.5 py-2 ${tarjetaBorde}`}>
                <label className={`block text-[11px] font-medium ${secundario}`}>
                  Módulo
                </label>
                <div className="mt-0.5 flex items-center gap-2">
                  <Layers size={14} className="shrink-0 text-emerald-600" />
                  <select
                    value={moduloActual.key}
                    onChange={(e) => elegirModulo(e.target.value)}
                    className="w-full bg-transparent text-xs font-semibold outline-none"
                  >
                    {alumnoActual.modulos.map((mod) => (
                      <option
                        key={mod.key}
                        value={mod.key}
                        className={d ? "bg-slate-900 text-white" : "bg-white text-slate-900"}
                      >
                        {mod.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={`min-w-[210px] rounded-xl border px-3.5 py-2 ${tarjetaBorde}`}>
                <label className={`block text-[11px] font-medium ${secundario}`}>
                  Tipo de evidencia
                </label>
                <select
                  value={tipoIdx}
                  onChange={(e) => elegirTipo(Number(e.target.value))}
                  className="mt-0.5 w-full bg-transparent text-xs font-semibold outline-none"
                >
                  {TIPOS.map((tObj, i) => (
                    <option
                      key={tObj.id}
                      value={i}
                      className={d ? "bg-slate-900 text-white" : "bg-white text-slate-900"}
                    >
                      {tObj.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className={`flex items-center gap-4 px-2 text-xs ${secundario}`}>
                <span>
                  DNI <b className={t.texto}>{alumnoActual.dni || "—"}</b>
                </span>
                <span>
                  Evidencias:{" "}
                  <b className="text-emerald-600">
                    {nRegistradasModulo(alumnoActual.alumnoKey, moduloActual.key)}/{TIPOS.length}
                  </b>
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {/* Columna central */}
              <div className="space-y-4">
                {pestanaActiva === "evaluacion" && (
                  <>
                    <div className={`space-y-4 rounded-xl border p-4 ${tarjetaBorde}`}>
                      <div className={`rounded-xl border p-3 ${campoSuave}`}>
                        <p className={`text-[11px] ${secundario}`}>Título de evaluación</p>
                        <p className="mt-0.5 text-xs font-semibold">
                          {tipoActual} · {moduloActual.nombre}
                        </p>
                      </div>

                      <div className={`rounded-xl border p-3 ${campoSuave}`}>
                        <label
                          htmlFor="obs-generales"
                          className={`block text-[11px] ${secundario}`}
                        >
                          Observaciones generales del docente (opcional)
                        </label>
                        <textarea
                          id="obs-generales"
                          rows={2}
                          value={bor.comentario}
                          onChange={(e) => setBor({ comentario: e.target.value })}
                          placeholder="Escribe aquí tus observaciones sobre el desempeño y evidencias del estudiante..."
                          className="mt-1 w-full resize-none bg-transparent text-xs outline-none"
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className={`rounded-xl border p-3 ${campoSuave}`}>
                          <label
                            htmlFor="logros-ev"
                            className={`block text-[11px] ${secundario}`}
                          >
                            Logros destacados
                          </label>
                          <textarea
                            id="logros-ev"
                            rows={2}
                            value={bor.logros}
                            onChange={(e) => setBor({ logros: e.target.value })}
                            placeholder="Principales logros del estudiante..."
                            className="mt-1 w-full resize-none bg-transparent text-xs outline-none"
                          />
                        </div>

                        <div className={`rounded-xl border p-3 ${campoSuave}`}>
                          <label
                            htmlFor="mejoras-ev"
                            className={`block text-[11px] ${secundario}`}
                          >
                            Aspectos por mejorar
                          </label>
                          <textarea
                            id="mejoras-ev"
                            rows={2}
                            value={bor.mejoras}
                            onChange={(e) => setBor({ mejoras: e.target.value })}
                            placeholder="Aspectos que debe fortalecer..."
                            className="mt-1 w-full resize-none bg-transparent text-xs outline-none"
                          />
                        </div>
                      </div>

                      {/* Bloque de evidencias adjuntas con notas por evidencia */}
                      <div className="pt-1">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">Evidencias adjuntas</span>
                          <button
                            type="button"
                            onClick={() => setPestanaActiva("evidencias")}
                            className="cursor-pointer text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                          >
                            Administrar ({totalArchivosEvidencia})
                          </button>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                          <label
                          onDragOver={(e) => {
                            e.preventDefault();
                            setArrastrando(true);
                          }}
                          onDragLeave={() => setArrastrando(false)}
                          onDrop={soltarArchivos}
                          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-4 text-xs transition ${
                            arrastrando
                              ? "border-emerald-600 bg-emerald-500/10"
                              : `${campoSuave} hover:border-emerald-500`
                          }`}
                        >
                          <Upload size={15} className="text-emerald-600" />
                          <span>
                            {soloFotosActividad
                              ? "Arrastra fotos de las actividades aquí, o "
                              : "Arrastra fotos del portafolio o archivos aquí, o "}
                            <b className="font-semibold text-emerald-700 underline dark:text-emerald-400">
                              {soloFotosActividad ? "elige fotos" : "elige evidencias"}
                            </b>
                          </span>
                          <input
                            type="file"
                            multiple
                            accept={
                              soloFotosActividad
                                ? ".jpg,.jpeg,.png,.webp,.gif"
                                : ".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp,.gif"
                            }
                            onChange={adjuntarArchivos}
                            className="hidden"
                          />
                          </label>
                          <button
                            type="button"
                            onClick={abrirGestorArchivos}
                            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition ${campoSuave} hover:border-emerald-500`}
                          >
                            <FolderOpen size={15} className="text-emerald-600" />
                            File Manager
                          </button>
                          <button
                            type="button"
                            onClick={abrirCamara}
                            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition ${campoSuave} hover:border-emerald-500`}
                          >
                            <Camera size={16} className="text-emerald-600" />
                            Tomar foto
                          </button>
                        </div>

                        {todasEvidenciasActuales.length > 0 && (
                          <div className="mt-3 space-y-2.5">
                            {todasEvidenciasActuales.map((item) =>
                              renderTarjetaEvidencia(item)
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Fotos del portafolio */}
                    <div className={`rounded-xl border p-4 ${tarjetaBorde}`}>
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <h3 className="text-xs font-bold">Fotos del portafolio</h3>
                          <p className={`text-[11px] ${secundario}`}>
                            Galería de imágenes registradas para {tipoActual}
                          </p>
                        </div>
                        <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${campoSuave}`}>
                          {fotosPortafolio.length} {fotosPortafolio.length === 1 ? "foto" : "fotos"}
                        </span>
                      </div>

                      {fotosPortafolio.length > 0 ? (
                        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                          {fotosPortafolio.map((foto, idx) => {
                            const src = foto.previewUrl || foto.url || "";
                            return (
                              <div
                                key={`portafolio-${foto.itemKey}-${idx}`}
                                className={`overflow-hidden rounded-xl border ${campoSuave}`}
                              >
                                {src ? (
                                  <img
                                    src={src}
                                    alt={foto.name}
                                    onClick={() => abrirArchivo(foto)}
                                    className="h-28 w-full cursor-pointer object-cover"
                                  />
                                ) : (
                                  <div className="flex h-28 items-center justify-center">
                                    <ImageIcon size={22} className={secundario} />
                                  </div>
                                )}
                                <div className="flex items-center justify-between gap-2 p-2.5 text-xs">
                                  <span className="truncate font-medium">{foto.name}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className={`py-3 text-center text-xs ${secundario}`}>
                          Aún no hay fotos del portafolio en esta evidencia.
                        </p>
                      )}
                    </div>
                  </>
                )}

                {pestanaActiva === "evidencias" && (
                  <div className={`space-y-4 rounded-xl border p-4 ${tarjetaBorde}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold">
                          Gestión de evidencias · {tipoActual}
                        </h3>
                        <p className={`text-xs ${secundario}`}>{tipoActualObj.ayuda}</p>
                      </div>
                      <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${campoSuave}`}>
                        Elegidas: {archivosSeleccionadosCount}/{totalArchivosEvidencia}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                    <label
                      onDragOver={(e) => {
                        e.preventDefault();
                        setArrastrando(true);
                      }}
                      onDragLeave={() => setArrastrando(false)}
                      onDrop={soltarArchivos}
                      className={`flex flex-1 cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-4 text-xs transition ${
                        arrastrando
                          ? "border-emerald-600 bg-emerald-500/10"
                          : `${campoSuave} hover:border-emerald-500`
                      }`}
                    >
                      <Paperclip size={16} className="shrink-0 text-emerald-600" />
                      <span>
                        <b className="font-semibold">
                          {soloFotosActividad ? "Adjuntar fotos de actividades" : "Adjuntar fotos o documentos"}
                        </b>{" "}
                        · {soloFotosActividad ? "JPG, PNG, WEBP o GIF" : "JPG, PNG, WEBP, PDF, Word o Excel"} (máx. 15 MB)
                      </span>
                      <input
                        type="file"
                        multiple
                        accept={
                          soloFotosActividad
                            ? ".jpg,.jpeg,.png,.webp,.gif"
                            : ".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp,.gif"
                        }
                        onChange={adjuntarArchivos}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={abrirGestorArchivos}
                      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition ${campoSuave} hover:border-emerald-500`}
                    >
                      <FolderOpen size={15} className="text-emerald-600" />
                      File Manager
                    </button>
                    <button
                      type="button"
                      onClick={abrirCamara}
                      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition ${campoSuave} hover:border-emerald-500`}
                    >
                      <Camera size={16} className="text-emerald-600" />
                      Tomar foto
                    </button>
                    </div>

                    <div className="space-y-2.5">
                      {todasEvidenciasActuales.length > 0 ? (
                        todasEvidenciasActuales.map((item) =>
                          renderTarjetaEvidencia(item)
                        )
                      ) : (
                        <p className={`py-6 text-center text-xs ${secundario}`}>
                          No hay evidencias adjuntas para este tipo en el módulo actual.
                        </p>
                      )}
                    </div>

                    {documentosAdjuntos.length > 0 && (
                      <div className="pt-2 text-xs">
                        <p className={`mb-1.5 font-semibold ${secundario}`}>
                          Documentos ({documentosAdjuntos.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {documentosAdjuntos.map((doc) => (
                            <button
                              key={doc.itemKey}
                              type="button"
                              onClick={() => abrirArchivo(doc)}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${t.boton}`}
                            >
                              <FileText size={13} />
                              <span className="max-w-[180px] truncate">{doc.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {pestanaActiva === "resultados" && (
                  <div className={`space-y-4 rounded-xl border p-4 ${tarjetaBorde}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold">
                          Actividades y evidencias del expediente
                        </h3>
                        <p className={`mt-1 text-xs ${secundario}`}>
                          Registros guardados para {alumnoActual.nombre} · {moduloActual.nombre}
                        </p>
                      </div>
                      <span className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${campoSuave}`}>
                        {registrosExpediente.reduce((total, item) => total + item.adjuntos.length, 0)} archivos
                      </span>
                    </div>

                    {registrosExpediente.length > 0 ? (
                      <div className="space-y-3">
                        {registrosExpediente.map((item) => {
                          const color = colorEstadoEvidencia(item.estado, d);
                          const nota = Number(item.registro.calificacion);
                          const tieneNota =
                            String(item.registro.calificacion ?? "").trim() !== "" &&
                            Number.isFinite(nota);

                          return (
                            <article
                              key={item.tipo}
                              className={`rounded-xl border p-3.5 ${campoSuave}`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex min-w-0 items-start gap-3">
                                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--color-system-action-soft)] text-[var(--color-system-action-text)]">
                                    {item.tipo === "Actividades con foto" ? (
                                      <ImageIcon size={17} />
                                    ) : (
                                      <ClipboardCheck size={17} />
                                    )}
                                  </span>
                                  <div className="min-w-0">
                                    <h4 className="text-xs font-bold">{item.tipo}</h4>
                                    <p className={`mt-1 text-[11px] ${secundario}`}>
                                      {item.registro.fecha
                                        ? `Último registro: ${item.registro.fecha}`
                                        : "Registro asociado al expediente del módulo."}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  {tieneNota && (
                                    <span className="rounded-lg bg-emerald-600/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                      {nota.toFixed(2)} / 20
                                    </span>
                                  )}
                                  <span
                                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold"
                                    style={{ background: `${color}1a`, color }}
                                  >
                                    <i
                                      className="h-1.5 w-1.5 rounded-full"
                                      style={{ background: color }}
                                    />
                                    {item.estado}
                                  </span>
                                </div>
                              </div>

                              {item.registro.comentario && (
                                <p className={`mt-3 whitespace-pre-wrap border-t pt-2.5 text-xs leading-5 ${t.borde} ${secundario}`}>
                                  {item.registro.comentario}
                                </p>
                              )}

                              {item.adjuntos.length > 0 && (
                                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                  {item.adjuntos.map((archivo, indice) => (
                                    <button
                                      key={`${item.tipo}-${archivo.id ?? archivo.name}-${indice}`}
                                      type="button"
                                      onClick={() => abrirArchivo(archivo)}
                                      className={`group flex min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border p-2 text-left transition hover:border-[var(--color-system-action-border)] ${t.boton}`}
                                      title={`Abrir ${archivo.name || "evidencia"}`}
                                    >
                                      <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-md bg-[var(--color-system-action-soft)] text-[var(--color-system-action-text)]">
                                        {archivo.esFoto && archivo.url ? (
                                          <img
                                            src={archivo.url}
                                            alt=""
                                            className="h-full w-full object-cover"
                                          />
                                        ) : archivo.esFoto ? (
                                          <ImageIcon size={16} />
                                        ) : (
                                          <FileText size={16} />
                                        )}
                                      </span>
                                      <span className="min-w-0 flex-1">
                                        <span className="block truncate text-[11px] font-semibold">
                                          {archivo.name || `Archivo ${indice + 1}`}
                                        </span>
                                        <span className={`mt-0.5 block text-[10px] ${secundario}`}>
                                          {archivo.esFoto ? "Foto del portafolio" : "Documento del expediente"}
                                        </span>
                                      </span>
                                      <Eye size={14} className={`shrink-0 ${secundario} transition group-hover:text-[var(--color-system-action)]`} />
                                    </button>
                                  ))}
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    ) : (
                      <div className={`grid justify-items-center rounded-xl border border-dashed px-4 py-9 text-center ${t.borde}`}>
                        <FolderOpen size={25} className={secundario} />
                        <p className="mt-2 text-xs font-semibold">
                          Aún no hay actividades o evidencias guardadas en este módulo.
                        </p>
                        <p className={`mt-1 max-w-md text-[11px] ${secundario}`}>
                          Cuando se adjunten al expediente, aparecerán aquí con su fecha, revisión y archivos.
                        </p>
                        <button
                          type="button"
                          onClick={() => setPestanaActiva("evidencias")}
                          className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--color-system-action-soft)] px-3 py-2 text-[11px] font-semibold text-[var(--color-system-action-text)] transition hover:opacity-80"
                        >
                          <Paperclip size={13} />
                          Ver evidencias del módulo
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Estado de guardado / mensajes */}
                {(aviso || sucio || guardada) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                    {aviso ? (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          aviso.tipo === "ok" ? "text-emerald-600" : "text-rose-500"
                        }`}
                      >
                        {aviso.tipo === "ok" ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          <AlertCircle size={14} />
                        )}
                        {aviso.texto}
                      </span>
                    ) : sucio ? (
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        Cambios sin guardar
                      </span>
                    ) : (
                      <span className={secundario}>Último registro: {guardada.fecha}</span>
                    )}
                  </div>
                )}
              </div>

            </div>
          </div>
        ) : (
          <section
            className={`${tarjetaBorde} flex min-h-[380px] flex-col items-center justify-center rounded-xl border p-8 text-center`}
          >
            <Users size={28} className="mb-3 text-emerald-600" />
            <h3 className="text-sm font-bold">Selecciona un estudiante asignado</h3>
            <p className={`mt-1 max-w-xs text-xs ${secundario}`}>
              Elige un alumno de la lista para ver sus evidencias de{" "}
              <code>evidencias_efsrt</code>.
            </p>
          </section>
        )}
      </div>

      {camaraAbierta && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/70 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) cerrarCamara();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="camara-evidencias-titulo"
            className={`w-full max-w-2xl rounded-2xl border p-4 shadow-2xl ${tarjetaBorde}`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 id="camara-evidencias-titulo" className="text-sm font-bold">
                  Tomar fotos de la evidencia
                </h2>
                <p className={`text-xs ${secundario}`}>
                  Las fotos se guardarán al presionar «Guardar cambios».
                </p>
              </div>
              <button
                type="button"
                onClick={cerrarCamara}
                aria-label="Cerrar cámara"
                className={`grid h-9 w-9 place-items-center rounded-lg ${t.boton}`}
              >
                <X size={17} />
              </button>
            </div>

            {errorCamara && (
              <p role="alert" className="mb-3 rounded-lg bg-rose-500/10 p-3 text-xs text-rose-600">
                {errorCamara}
              </p>
            )}

            <div className="overflow-hidden rounded-xl bg-black">
              {camaraStream ? (
                <video
                  ref={videoCamaraRef}
                  autoPlay
                  playsInline
                  muted
                  className="max-h-[65vh] min-h-56 w-full object-contain"
                />
              ) : (
                <div className="grid min-h-56 place-items-center text-sm text-white/80">
                  Esperando la cámara...
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              {errorCamara && !camaraStream && (
                <button
                  type="button"
                  onClick={abrirCamara}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold ${t.boton}`}
                >
                  Intentar nuevamente
                </button>
              )}
              <button
                type="button"
                disabled={!camaraStream}
                onClick={capturarFoto}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Camera size={15} />
                Tomar otra foto
              </button>
              <button
                type="button"
                onClick={cerrarCamara}
                className={`rounded-lg px-4 py-2 text-xs font-semibold ${t.boton}`}
              >
                Listo
              </button>
            </div>
          </section>
        </div>
      )}

      {gestorArchivosAbierto && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/70 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setGestorArchivosAbierto(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="file-manager-evidencias-titulo"
            className={`flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border p-4 shadow-2xl ${tarjetaBorde}`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 id="file-manager-evidencias-titulo" className="text-sm font-bold">
                  Adjuntar desde File Manager
                </h2>
                <p className={`text-xs ${secundario}`}>
                  Selecciona fotos o documentos de hasta 15 MB.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGestorArchivosAbierto(false)}
                aria-label="Cerrar File Manager"
                className={`grid h-9 w-9 place-items-center rounded-lg ${t.boton}`}
              >
                <X size={17} />
              </button>
            </div>

            <div className="relative mb-3">
              <Search
                size={14}
                className={`absolute left-3 top-1/2 -translate-y-1/2 ${secundario}`}
              />
              <input
                value={busquedaGestor}
                onChange={(event) => setBusquedaGestor(event.target.value)}
                placeholder="Buscar por nombre..."
                aria-label="Buscar archivos del File Manager"
                className={`w-full rounded-lg border py-2 pl-9 pr-3 text-xs outline-none ${campoSuave}`}
              />
            </div>

            {errorGestorArchivos && (
              <p role="alert" className="mb-3 rounded-lg bg-rose-500/10 p-3 text-xs text-rose-600">
                {errorGestorArchivos}
              </p>
            )}

            <div className="min-h-32 flex-1 overflow-y-auto rounded-lg border">
              {cargandoGestorArchivos ? (
                <p className={`p-6 text-center text-xs ${secundario}`}>
                  Cargando archivos...
                </p>
              ) : archivosGestorFiltrados.length === 0 ? (
                <p className={`p-6 text-center text-xs ${secundario}`}>
                  No se encontraron archivos compatibles en File Manager.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-slate-700">
                  {archivosGestorFiltrados.map((item) => {
                    const id = String(item.id);
                    const seleccionado = seleccionGestor.includes(id);
                    const peso = Number(item.tam || item.size || 0);
                    return (
                      <li key={id}>
                        <label className="flex cursor-pointer items-center gap-3 p-3 text-xs hover:bg-emerald-500/5">
                          <input
                            type="checkbox"
                            checked={seleccionado}
                            onChange={() => alternarSeleccionGestor(id)}
                            className="h-4 w-4 accent-emerald-600"
                          />
                          <FileText size={15} className="shrink-0 text-emerald-600" />
                          <span className="min-w-0 flex-1 truncate font-medium">
                            {item.nombre}
                          </span>
                          <span className={`shrink-0 ${secundario}`}>
                            {formatoPeso(peso)}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setGestorArchivosAbierto(false)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold ${t.boton}`}
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={cargandoGestorArchivos || seleccionGestor.length === 0}
                onClick={agregarDesdeGestorArchivos}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Adjuntar {seleccionGestor.length || ""} archivo(s)
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
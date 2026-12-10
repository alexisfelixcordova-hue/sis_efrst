import { useState, useEffect, useRef, useCallback } from "react";
import perfilDefault from "../../../assets/perfil.jpg";
import api from "../../../api/axios.js";
import { resolverUrlFotoUsuario as resolverUrlFoto } from "../../../utils/fotoUsuario.js";
import {
  Save,
  BadgeCheck,
  GraduationCap,
  Mail,
  Camera,
  Contact,
  User,
  Lock,
  ShieldCheck,
  Bell,
  History,
  Pencil,
  AtSign,
  MailCheck,
  Briefcase,
  X,
  Check,
  Fingerprint,
  Building2,
  Hash,
  Copy,
  RotateCcw,
  MapPin,
  UserRound,
  Activity,
  Smartphone,
} from "lucide-react";

import SeguridadAcceso from "./componentes/SeguridadAcceso";
import RolesPermiso from "./componentes/RolesPermiso";
import Notificaciones from "./componentes/Notificaciones";
import HistorialActividad from "./componentes/HistorialActividad";

/* ───────────── Constantes ───────────── */
const ANIO_ACTUAL = new Date().getFullYear();

const TABS = [
  { id: "info", label: "Información personal", icon: User },
  { id: "seg", label: "Seguridad y acceso", icon: Lock },
  { id: "roles", label: "Roles y permisos", icon: ShieldCheck },
  { id: "notif", label: "Notificaciones", icon: Bell },
  { id: "hist", label: "Historial", icon: History },
];

const SEDES = [
  "Campus Central - Av. Los Libertadores",
  "Sede Norte",
  "Sede Sur",
];

const GRUPOS = [
  {
    titulo: "Identidad personal",
    descripcion: "Información de identificación registrada en el sistema",
    icon: Fingerprint,
    color: "blue",
    campos: [
      { k: "nombres", label: "Nombres", icon: UserRound },
      { k: "apellidos", label: "Apellidos", icon: Contact },
      { k: "dni", label: "DNI / Documento", icon: Hash },
    ],
  },
  {
    titulo: "Información de contacto",
    descripcion: "Datos utilizados para comunicaciones institucionales",
    icon: Mail,
    color: "cyan",
    campos: [
      { k: "correo", label: "Correo institucional", icon: AtSign },
      { k: "correoPersonal", label: "Correo personal", icon: MailCheck },
      { k: "telefono", label: "Teléfono / Móvil", icon: Smartphone },
    ],
  },
  {
    titulo: "Información institucional",
    descripcion: "Tu cargo y ubicación dentro de la institución",
    icon: Building2,
    color: "violet",
    campos: [
      { k: "cargo", label: "Cargo institucional", icon: Briefcase, fijo: true },
      { k: "sede", label: "Sede de operaciones", icon: MapPin, select: true },
    ],
  },
];

const COLORES_GRUPO = {
  blue: "bg-slate-100 text-slate-700",
  cyan: "bg-slate-100 text-slate-700",
  violet: "bg-slate-100 text-slate-700",
};

/* ───────────── Utilidades ───────────── */

const desempaquetarUsuario = (fuente) => {
  if (!fuente || typeof fuente !== "object") return {};
  return fuente.user || fuente.data || fuente;
};

const leerUsuarioLocal = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

const obtenerCargoPorRol = (idRol, fallback = "Coordinador EFSRT") => {
  const rol = Number(idRol);
  if (rol === 1) return "Administrador General";
  if (rol === 2) return "Docente Evaluador";
  return fallback;
};

const esRutaFotoPersistente = (valor) => {
  if (!valor || typeof valor !== "string") return false;

  const limpio = valor.trim();

  return (
    limpio.startsWith("/storage/") ||
    limpio.startsWith("storage/") ||
    limpio.startsWith("http://") ||
    limpio.startsWith("https://")
  );
};

const notificarUsuarioActualizado = (usuarioObj) => {
  try {
    const actual = JSON.parse(localStorage.getItem("user") || "{}");
    const base = desempaquetarUsuario(actual);

    const { contrasena_hash, password, ...limpio } = usuarioObj || {};

    localStorage.setItem("user", JSON.stringify({ ...base, ...limpio }));

    window.dispatchEvent(new Event("usuario_actualizado"));
    window.dispatchEvent(new Event("user-updated"));
  } catch (error) {
    console.warn("No se pudo sincronizar el usuario:", error);
  }
};

/* ───────────── Piezas pequeñas ───────────── */

function Kbd({ children }) {
  return (
    <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500">
      {children}
    </kbd>
  );
}

function IndicadorPerfil({ porcentaje, darkMode }) {
  const radio = 46;
  const circunferencia = 2 * Math.PI * radio;
  const progreso = (porcentaje / 100) * circunferencia;

  return (
    <div className="relative mx-auto h-36 w-36">
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full -rotate-90"
        aria-label={`Perfil completado al ${porcentaje}%`}
      >
        <circle
          cx="60"
          cy="60"
          r={radio}
          fill="none"
          stroke={darkMode ? "#334155" : "#e2e8f0"}
          strokeWidth="9"
        />
        <circle
          cx="60"
          cy="60"
          r={radio}
          fill="none"
          stroke="var(--color-system-action, #7a1734)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${progreso} ${circunferencia}`}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold tracking-tight text-slate-900">
          {porcentaje}%
        </span>
        <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
          Completado
        </span>
      </div>
    </div>
  );
}

function DatoCopiable({ icon: Icon, children, onCopiar }) {
  return (
    <button
      type="button"
      onClick={onCopiar}
      title="Clic para copiar"
      className="group flex min-w-0 items-center gap-2 rounded-lg text-left text-xs text-slate-600 hover:text-slate-900"
    >
      <Icon size={14} className="shrink-0 text-slate-400 group-hover:text-slate-900" />
      <span className="truncate">{children}</span>
      <Copy size={11} className="shrink-0 text-slate-300 group-hover:text-slate-900" />
    </button>
  );
}

/* ───────────── Componente principal ───────────── */

export default function Perfil({ foto = perfilDefault, usuario, onGuardar, darkMode = false }) {
  const storageData = leerUsuarioLocal();
  const userActive = desempaquetarUsuario(usuario || storageData);
  const inputFotoRef = useRef(null);
  const accionesRef = useRef({});
  const temporizadorEstadoRef = useRef(null);
  const idRolActual = Number(userActive?.id_rol ?? userActive?.rol_id);
  const esDocentePerfil = idRolActual === 2;
  const gruposPerfil = esDocentePerfil
    ? GRUPOS
    : GRUPOS.map((grupo) => ({
        ...grupo,
        campos: grupo.campos.filter((campo) => campo.k !== "sede"),
      }));
  const todosLosCampos = gruposPerfil.flatMap((grupo) => grupo.campos);
  const camposEditables = todosLosCampos
    .filter((campo) => !campo.fijo)
    .map((campo) => campo.k);

  const [idUsuarioActual, setIdUsuarioActual] = useState(
    userActive?.id_usuario ?? userActive?.id ?? null
  );

  const datosIniciales = {
    nombres: userActive?.nombres || userActive?.nombre || userActive?.name || "",
    apellidos: userActive?.apellidos || "",
    dni: userActive?.dni || "",
    cargo: obtenerCargoPorRol(userActive?.id_rol ?? userActive?.rol_id),
    correo: userActive?.correo || userActive?.email || "",
    correoPersonal: userActive?.correoPersonal || userActive?.correo_personal || "",
    telefono: userActive?.telefono || "",
    sede: userActive?.sede || "",
  };

  const [datos, setDatos] = useState(datosIniciales);
  const [guardado, setGuardado] = useState(datosIniciales);

  const [fotoPerfil, setFotoPerfil] = useState(
    userActive?.foto_perfil || userActive?.foto || foto || perfilDefault
  );

  const [tab, setTab] = useState("info");
  const [editando, setEditando] = useState(false);
  const [sinFoto, setSinFoto] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [estado, setEstado] = useState("");
  const [perfilCargando, setPerfilCargando] = useState(true);
  const [errorPerfil, setErrorPerfil] = useState("");
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);

  const mostrarEstado = (mensaje, tiempo = 4000) => {
    setEstado(mensaje);
    if (temporizadorEstadoRef.current) clearTimeout(temporizadorEstadoRef.current);
    temporizadorEstadoRef.current = tiempo
      ? setTimeout(() => setEstado(""), tiempo)
      : null;
  };

  useEffect(
    () => () => {
      if (temporizadorEstadoRef.current) clearTimeout(temporizadorEstadoRef.current);
    },
    []
  );

  const aplicarDatosPerfil = useCallback(
    (payload) => {
      const usuarioApi = desempaquetarUsuario(payload);

      if (!usuarioApi || Object.keys(usuarioApi).length === 0) {
        throw new Error("El servidor no devolvió los datos de tu perfil.");
      }

      const { contrasena_hash, ...u } = usuarioApi;

      if (u.id_usuario ?? u.id) setIdUsuarioActual(u.id_usuario ?? u.id);

      notificarUsuarioActualizado(u);

      if (u.foto_perfil || u.foto) {
        setFotoPerfil(u.foto_perfil || u.foto);
        setSinFoto(false);
      }

      const fusionar = (actual) => ({
        ...actual,
        nombres: u.nombres ?? u.nombre ?? u.name ?? actual.nombres,
        apellidos: u.apellidos ?? actual.apellidos,
        dni: u.dni ?? actual.dni,
        correo: u.correo ?? u.email ?? actual.correo,
        correoPersonal: u.correoPersonal ?? u.correo_personal ?? actual.correoPersonal,
        telefono: u.telefono ?? actual.telefono,
        sede: u.sede ?? actual.sede,
        cargo: obtenerCargoPorRol(u.id_rol ?? u.rol_id, actual.cargo),
      });

      setDatos(fusionar);
      setGuardado(fusionar);
    },
    [setDatos, setFotoPerfil, setGuardado, setIdUsuarioActual, setSinFoto]
  );

  const reportarErrorPerfil = useCallback((error) => {
    console.warn("No se pudo cargar el perfil:", error);
    setErrorPerfil(
      error?.response?.data?.message ||
        error.message ||
        "No se pudieron cargar los datos del perfil."
    );
  }, []);

  const cargarPerfil = useCallback(async () => {
    setPerfilCargando(true);
    setErrorPerfil("");
    try {
      const { data: payload } = await api.get("/perfil");
      aplicarDatosPerfil(payload);
    } catch (error) {
      reportarErrorPerfil(error);
    } finally {
      setPerfilCargando(false);
    }
  }, [aplicarDatosPerfil, reportarErrorPerfil]);

  useEffect(() => {
    let vigente = true;
    api
      .get("/perfil")
      .then(({ data: payload }) => {
        if (vigente) aplicarDatosPerfil(payload);
      })
      .catch((error) => {
        if (vigente) reportarErrorPerfil(error);
      })
      .finally(() => {
        if (vigente) setPerfilCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [aplicarDatosPerfil, reportarErrorPerfil]);

  const cambiar = (campo) => (event) => {
    setDatos((actual) => ({ ...actual, [campo]: event.target.value }));
  };

  const modificados = camposEditables.filter(
    (campo) => datos[campo] !== guardado[campo]
  );

  const cancelarEdicion = () => {
    setDatos(guardado);
    setEditando(false);
  };

  const copiar = async (texto, etiqueta) => {
    try {
      await navigator.clipboard.writeText(texto);
      mostrarEstado(`${etiqueta} copiado`);
    } catch {
      mostrarEstado("No se pudo copiar al portapapeles");
    }
  };

  const seleccionarFoto = async (event) => {
    const archivo = event.target.files?.[0];

    if (!archivo) return;

    const tiposPermitidos = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

    if (!tiposPermitidos.includes(archivo.type)) {
      mostrarEstado("Selecciona una imagen JPG, PNG o WEBP");
      event.target.value = "";
      return;
    }

    if (archivo.size > 2 * 1024 * 1024) {
      mostrarEstado("La imagen no debe superar los 2 MB");
      event.target.value = "";
      return;
    }

    const previewLocal = URL.createObjectURL(archivo);
    const fotoAnterior = fotoPerfil;

    setFotoPerfil(previewLocal);
    setSinFoto(false);
    setSubiendoFoto(true);
    mostrarEstado("Subiendo fotografía...", 0);

    try {
      const formData = new FormData();
      formData.append("foto", archivo);

      const endpointFoto = idUsuarioActual
        ? `/usuarios/${idUsuarioActual}/foto`
        : "/perfil/foto";

      const { data } = await api.post(endpointFoto, formData, {
        headers: {
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      });

      const rutaGuardada = data.foto_perfil || data.data?.foto_perfil;

      if (!rutaGuardada) {
        throw new Error("El servidor no devolvió la ruta de la fotografía");
      }

      URL.revokeObjectURL(previewLocal);
      setFotoPerfil(rutaGuardada);
      setSinFoto(false);

      notificarUsuarioActualizado({
        id_usuario: idUsuarioActual,
        foto_perfil: rutaGuardada,
        foto: rutaGuardada,
      });

      mostrarEstado("Fotografía actualizada correctamente");
    } catch (error) {
      URL.revokeObjectURL(previewLocal);
      setFotoPerfil(fotoAnterior);

      mostrarEstado(
        Object.values(error?.response?.data?.errors || {}).flat()[0] ||
          error?.response?.data?.message ||
          error.message ||
          "No se pudo guardar la fotografía"
      );
    } finally {
      setSubiendoFoto(false);
      event.target.value = "";
    }
  };

  const guardar = async () => {
    if (guardandoPerfil) return;
    if (modificados.length === 0) {
      setEditando(false);
      return;
    }

    if (modificados.includes("dni") && !/^\d{8}$/.test(datos.dni)) {
      mostrarEstado("El DNI debe contener exactamente 8 dígitos");
      return;
    }
    if (modificados.includes("telefono") && datos.telefono && !/^\d{9}$/.test(datos.telefono)) {
      mostrarEstado("El teléfono debe contener exactamente 9 dígitos");
      return;
    }
    if (
      modificados.includes("correoPersonal") &&
      datos.correoPersonal &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correoPersonal)
    ) {
      mostrarEstado("Ingresa un correo personal válido");
      return;
    }

    setGuardandoPerfil(true);
    mostrarEstado("Guardando cambios...", 0);

    try {
      const cuerpo = Object.fromEntries(
        modificados.map((campo) => [
          campo === "correoPersonal" ? "correo_personal" : campo,
          datos[campo],
        ])
      );

      const { data } = await api.put("/perfil", cuerpo);
      const usuarioNuevo = desempaquetarUsuario(data);

      const fotoFinal =
        (esRutaFotoPersistente(usuarioNuevo.foto_perfil) && usuarioNuevo.foto_perfil) ||
        (esRutaFotoPersistente(fotoPerfil) && fotoPerfil) ||
        userActive?.foto_perfil ||
        "";

      if (fotoFinal) {
        setFotoPerfil(fotoFinal);
        setSinFoto(false);
      }

      notificarUsuarioActualizado({
        ...usuarioNuevo,
        nombres: usuarioNuevo.nombres ?? datos.nombres,
        apellidos: usuarioNuevo.apellidos ?? datos.apellidos,
        correo: usuarioNuevo.correo ?? datos.correo,
        ...(modificados.includes("correoPersonal")
          ? { correo_personal: datos.correoPersonal }
          : {}),
        telefono: usuarioNuevo.telefono ?? datos.telefono,
        ...(esDocentePerfil && modificados.includes("sede") ? { sede: datos.sede } : {}),
        ...(fotoFinal ? { foto_perfil: fotoFinal, foto: fotoFinal } : {}),
      });

      onGuardar?.({
        ...datos,
        ...(fotoFinal ? { foto_perfil: fotoFinal } : {}),
      });

      setGuardado(datos);
      setEditando(false);
      mostrarEstado("Cambios guardados correctamente");
    } catch (error) {
      mostrarEstado(
        Object.values(error?.response?.data?.errors || {}).flat()[0] ||
          error?.response?.data?.message ||
          error.message ||
          "No se pudieron guardar los cambios"
      );
    } finally {
      setGuardandoPerfil(false);
    }
  };

  const deshacerCampo = (campo) => {
    setDatos((actual) => ({ ...actual, [campo]: guardado[campo] }));
  };

  // Atajos: Ctrl/Cmd + S guarda, Esc cancela la edición.
  accionesRef.current = { guardar, cancelarEdicion, editando };
  useEffect(() => {
    const alTeclear = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        accionesRef.current.guardar();
      } else if (e.key === "Escape" && accionesRef.current.editando) {
        accionesRef.current.cancelarEdicion();
      }
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, []);

  /* ── Derivados ── */

  const inicialesAvatar = `${datos.nombres?.charAt(0) || ""}${
    datos.apellidos?.charAt(0) || ""
  }`.toUpperCase();

  const srcAvatar = !sinFoto ? resolverUrlFoto(fotoPerfil) || perfilDefault : "";
  const tieneFoto = !sinFoto && esRutaFotoPersistente(fotoPerfil);

  const camposCompletos = todosLosCampos.filter(
    ({ k }) => String(datos[k] ?? "").trim() !== ""
  ).length;

  const porcentaje = Math.round(
    ((camposCompletos + (tieneFoto ? 1 : 0)) / (todosLosCampos.length + 1)) * 100
  );

  const faltan = [
    ...todosLosCampos.filter(({ k }) => String(datos[k] ?? "").trim() === "").map(
      (campo) => campo.label
    ),
    ...(!tieneFoto ? ["Fotografía de perfil"] : []),
  ];

  const prefijoId = esDocentePerfil ? "DOC" : "ADM";
  const idVisible = idUsuarioActual ? `${prefijoId}-${ANIO_ACTUAL}-${idUsuarioActual}` : "ID no disponible";

  const hora = new Date().getHours();
  const saludo = hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches";

  const tituloPerfil =
    porcentaje === 100
      ? "Perfil completo"
      : porcentaje >= 80
        ? "Casi terminado"
        : porcentaje >= 40
          ? "Buen progreso"
          : "Perfil pendiente";

  const esError = /no se pudo|no se pudieron|no existe|error|debe|selecciona|superar|ingresa|válid|contener|solo se puede|incorrect/i.test(estado);

  const navegarTabs = (event, indice) => {
    const direccion = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!direccion) return;
    event.preventDefault();
    const siguiente = (indice + direccion + TABS.length) % TABS.length;
    setTab(TABS[siguiente].id);
    document.getElementById(`perfil-tab-${TABS[siguiente].id}`)?.focus();
  };

  const renderCampo = ({ k, label, icon: Icon, select, fijo }) => {
    const cambiado = modificados.includes(k);
    const editable = editando && !fijo && !guardandoPerfil;

    const inputClases =
      "h-11 w-full rounded-xl border bg-white px-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

    return (
      <div key={k} className="min-w-0">
        <label
          htmlFor={`perfil-${k}`}
          className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.09em] text-slate-400"
        >
          <Icon size={13} />
          {label}

          {cambiado && (
            <button
              type="button"
              onClick={() => deshacerCampo(k)}
              className="ml-auto flex items-center gap-1 text-[10px] font-bold normal-case tracking-normal text-slate-600 hover:text-slate-900"
            >
              <RotateCcw size={11} />
              Restaurar
            </button>
          )}
        </label>

        {editable ? (
          select ? (
            <select
              id={`perfil-${k}`}
              value={datos[k]}
              onChange={cambiar(k)}
              className={`${inputClases} ${cambiado ? "border-slate-900" : "border-slate-200"}`}
            >
              <option value="">Selecciona una sede</option>
              {Array.from(new Set([...(datos[k] ? [datos[k]] : []), ...SEDES])).map((sede) => (
                <option key={sede} value={sede}>
                  {sede}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={`perfil-${k}`}
              type={k === "correo" || k === "correoPersonal" ? "email" : "text"}
              inputMode={k === "dni" || k === "telefono" ? "numeric" : undefined}
              maxLength={k === "dni" ? 8 : k === "telefono" ? 9 : undefined}
              value={datos[k]}
              onChange={
                k === "dni" || k === "telefono"
                  ? (event) => {
                      const limite = k === "dni" ? 8 : 9;
                      setDatos((actual) => ({
                        ...actual,
                        [k]: event.target.value.replace(/\D/g, "").slice(0, limite),
                      }));
                    }
                  : cambiar(k)
              }
              className={`${inputClases} ${cambiado ? "border-slate-900" : "border-slate-200"}`}
            />
          )
        ) : fijo ? (
          <div className="flex h-11 items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3">
            <span className="truncate text-sm font-semibold text-slate-700">
              {datos[k] || "Sin asignar"}
            </span>
            <span className="ml-auto flex shrink-0 items-center gap-1 rounded-md bg-slate-200/70 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-slate-500">
              <Lock size={10} />
              Por rol
            </span>
          </div>
        ) : (
          <button
            type="button"
            id={`perfil-${k}`}
            onClick={() => setEditando(true)}
            className="group flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 text-left transition hover:border-slate-400 hover:bg-slate-50"
          >
            <span className="truncate text-sm font-semibold text-slate-800">
              {datos[k] || "Sin información"}
            </span>
            <Pencil
              size={13}
              className="shrink-0 text-slate-300 transition group-hover:text-slate-900"
            />
          </button>
        )}
      </div>
    );
  };

  if (perfilCargando) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[50vh] items-center justify-center bg-[#f8f9fc] px-4 text-slate-600"
      >
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <RotateCcw size={18} className="animate-spin text-slate-700" />
          <span className="text-sm font-semibold">Cargando tus credenciales y datos de perfil...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="perfil-pagina min-h-full w-full min-w-0 overflow-x-hidden bg-[#f8f9fc] px-3 pb-28 pt-4 font-['Plus_Jakarta_Sans',Inter,system-ui,sans-serif] text-slate-800 sm:px-5 sm:pt-6 lg:px-7 lg:pb-8">
      {errorPerfil && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{errorPerfil} Se muestran los datos disponibles en esta sesión.</span>
          <button
            type="button"
            onClick={() => void cargarPerfil()}
            className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-bold hover:bg-red-100"
          >
            Reintentar
          </button>
        </div>
      )}
      <input
        ref={inputFotoRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={seleccionarFoto}
        className="hidden"
      />

      {/* ───── Encabezado de la página ───── */}
      <header className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <nav aria-label="Ruta" className="text-xs text-slate-500">
            Mi cuenta <span className="mx-1 text-slate-400">/</span>
            <span className="font-semibold text-slate-800">Mi perfil</span>
          </nav>

          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Mi perfil
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
            Gestiona tu identidad, tu información institucional y la configuración de acceso.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm sm:self-auto">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-700">
            <ShieldCheck size={16} />
          </span>
          <span>
            <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
              Estado de cuenta
            </span>
            <span className="block text-xs font-bold text-slate-900">Cuenta autenticada</span>
          </span>
        </div>
      </header>

      {/* ───── Tarjeta de identidad (clara) ───── */}
      <section className="perfil-identidad overflow-hidden rounded-2xl border border-[#e5e9f0] bg-white shadow-sm">
        <div
          className="relative h-28 sm:h-32"
          style={{
            backgroundImage:
              darkMode
                ? "radial-gradient(rgba(226,232,240,.12) 1px, transparent 1.2px), linear-gradient(to right, #22262a, #292d32, #22262a)"
                : "radial-gradient(rgba(15,23,42,.10) 1px, transparent 1.2px), linear-gradient(to right, #f1f5f9, #eef1f6, #f8f9fc)",
            backgroundSize: "14px 14px, 100% 100%",
          }}
        >
          <span className="absolute right-5 top-4 hidden select-none font-mono text-[11px] leading-relaxed text-slate-400 md:block">
            {"> whoami"}
            <br />
            {`  ${(datos.nombres || "usuario").toLowerCase().split(" ")[0]}@efsrt  // ${datos.cargo}`}
          </span>
        </div>

        <div className="flex flex-col gap-5 px-5 pb-5 sm:px-7 md:flex-row md:items-end md:gap-7">
          {/* Foto grande, sin borde ni animaciones */}
          <div className="relative -mt-16 h-32 w-32 shrink-0 sm:-mt-20 sm:h-40 sm:w-40">
            <span
              aria-hidden
              className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[30px] bg-slate-900/10"
            />
            <button
              type="button"
              onClick={() => inputFotoRef.current?.click()}
              title="Cambiar fotografía de perfil"
              className="relative h-full w-full overflow-hidden rounded-[30px] bg-slate-300 shadow-xl shadow-slate-900/20 outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30"
            >
              {sinFoto || !srcAvatar ? (
                <span className="flex h-full w-full items-center justify-center text-4xl font-extrabold text-slate-600">
                  {inicialesAvatar || "U"}
                </span>
              ) : (
                <img
                  src={srcAvatar}
                  alt="Fotografía de perfil"
                  onError={() => setSinFoto(true)}
                  className="h-full w-full object-cover"
                />
              )}
              {subiendoFoto && (
                <span className="absolute inset-0 flex items-center justify-center bg-slate-900/55 text-sm font-semibold text-white">
                  Subiendo...
                </span>
              )}
            </button>

          </div>

          {/* Identidad */}
          <div className="min-w-0 flex-1 md:pb-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">{saludo}</span>
            </div>

            <h2 className="break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {datos.nombres} {datos.apellidos}
            </h2>

            <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-500">
              <BadgeCheck size={15} className="text-slate-900" />
              {datos.cargo}
            </p>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-5">
              <DatoCopiable icon={Hash} onCopiar={() => copiar(idVisible, "Identificador")}>
                {idVisible}
              </DatoCopiable>
              <DatoCopiable icon={Mail} onCopiar={() => copiar(datos.correo, "Correo")}>
                {datos.correo || "Sin correo registrado"}
              </DatoCopiable>
              <span className="flex items-center gap-2 text-xs text-slate-600">
                <GraduationCap size={15} className="shrink-0 text-slate-400" />
                IESTP Andrés Avelino Cáceres Dorregaray
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={subiendoFoto}
            onClick={() => inputFotoRef.current?.click()}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-[#e5e9f0] px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60 md:self-end"
          >
            <Camera size={14} />
            {subiendoFoto ? "Subiendo..." : "Actualizar foto"}
          </button>
        </div>

        {/* Navegación clara, con línea inferior */}
        <nav role="tablist" aria-label="Secciones del perfil" className="flex max-w-full gap-2 overflow-x-auto border-t border-slate-100 px-3 sm:gap-4 sm:px-5">
          {TABS.map(({ id, label, icon: Icon }, indice) => (
            <button
              key={id}
              type="button"
              id={`perfil-tab-${id}`}
              role="tab"
              aria-selected={tab === id}
              aria-controls={`perfil-panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              onKeyDown={(event) => navegarTabs(event, indice)}
              onClick={() => setTab(id)}
              className={`flex min-h-12 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-2 text-xs ${
                tab === id
                  ? "border-slate-900 font-semibold text-slate-900"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              <Icon size={14} className={tab === id ? "text-slate-900" : "text-slate-400"} />
              {label}
            </button>
          ))}
        </nav>
      </section>

      {/* ───── Contenido ───── */}
      <div
        key={tab}
        id={`perfil-panel-${tab}`}
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`perfil-tab-${tab}`}
        className="perfil-panel-entrada mt-5 outline-none"
      >
        {tab === "info" ? (
          <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[310px_minmax(0,1fr)]">
            {/* Columna izquierda */}
            <aside className="space-y-5 xl:sticky xl:top-4">
              <section className="overflow-hidden rounded-2xl border border-[#e5e9f0] bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                      Resumen
                    </p>
                    <h3 className="mt-1 text-base font-extrabold text-slate-900">
                      Estado de tu perfil
                    </h3>
                  </div>
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-700">
                    <Activity size={17} />
                  </span>
                </div>

                <div className="px-5 py-5">
                  <IndicadorPerfil porcentaje={porcentaje} darkMode={darkMode} />

                  <div className="mt-3 text-center">
                    <p className="text-sm font-extrabold text-slate-800">{tituloPerfil}</p>
                    <p className="mx-auto mt-1 max-w-[230px] text-xs leading-relaxed text-slate-500">
                      {faltan.length === 0
                        ? "Tu información está completa y actualizada."
                        : `Te falta completar ${faltan.length} dato${faltan.length === 1 ? "" : "s"}.`}
                    </p>
                  </div>

                  {faltan.length > 0 && (
                    <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                      {faltan.map((item) => (
                        <span
                          key={item}
                          className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-[#e5e9f0] bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900">Datos del perfil</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Verificación
                  </span>
                </div>

                <div className="space-y-3">
                  {gruposPerfil.map((grupo) => {
                    const Icon = grupo.icon;
                    const total = grupo.campos.length;
                    const completados = grupo.campos.filter(
                      (campo) => String(datos[campo.k] ?? "").trim() !== ""
                    ).length;
                    const completo = completados === total;

                    return (
                      <div key={grupo.titulo} className="flex items-center gap-3">
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                            completo ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {completo ? <Check size={16} /> : <Icon size={16} />}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-slate-700">{grupo.titulo}</p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {completados} de {total} campos
                          </p>
                        </div>

                        <span
                          className={`text-[10px] font-bold ${
                            completo ? "text-slate-900" : "text-slate-400"
                          }`}
                        >
                          {completo ? "Completo" : "Pendiente"}
                        </span>
                      </div>
                    );
                  })}

                  <div className="flex items-center gap-3 border-t border-slate-100 pt-3">
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                        tieneFoto ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {tieneFoto ? <Check size={16} /> : <Camera size={16} />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-700">Fotografía</p>
                      <p className="mt-0.5 text-[10px] text-slate-400">Imagen de identificación</p>
                    </div>

                    <span
                      className={`text-[10px] font-bold ${
                        tieneFoto ? "text-slate-900" : "text-slate-400"
                      }`}
                    >
                      {tieneFoto ? "Completo" : "Pendiente"}
                    </span>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-[#e5e9f0] bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <Building2 size={16} className="text-slate-900" />
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                    Institución
                  </p>
                </div>

                <h3 className="mt-3 text-base font-extrabold leading-snug text-slate-900">
                  Andrés Avelino Cáceres Dorregaray
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Sistema de gestión de Experiencias Formativas en Situaciones Reales de Trabajo
                </p>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-600">
                  <GraduationCap size={15} className="text-slate-900" />
                  Plataforma EFSRT
                </div>
              </section>
            </aside>

            {/* Columna derecha */}
            <main className="min-w-0 space-y-5">
              <section className="overflow-hidden rounded-2xl border border-[#e5e9f0] bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-5 w-1 rounded-full bg-slate-900" />
                      <h3 className="text-base font-extrabold text-slate-900">
                        Información personal
                      </h3>
                    </div>
                    <p className="mt-1 pl-3 text-xs text-slate-500">
                      Consulta y actualiza los datos de tu cuenta
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="hidden items-center gap-3 text-[11px] text-slate-400 lg:flex">
                      <span className="flex items-center gap-1.5">
                        <Kbd>Ctrl S</Kbd> guardar
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Kbd>Esc</Kbd> cancelar
                      </span>
                    </span>

                    <button
                      type="button"
                      disabled={guardandoPerfil}
                      onClick={() => (editando ? cancelarEdicion() : setEditando(true))}
                      className={`flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold transition ${
                        editando
                          ? "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {editando ? <X size={14} /> : <Pencil size={14} />}
                      {editando ? "Cancelar edición" : "Editar información"}
                    </button>
                  </div>
                </div>

                {editando && (
                  <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-medium text-slate-700 sm:px-6">
                    <Pencil size={14} />
                    Estás editando tu información. Recuerda guardar los cambios.
                  </div>
                )}

                <div>
                  {gruposPerfil.map((grupo, indice) => {
                    const IconGrupo = grupo.icon;

                    return (
                      <div
                        key={grupo.titulo}
                        className={`px-5 py-6 sm:px-6 ${indice > 0 ? "border-t border-slate-100" : ""}`}
                      >
                        <div className="mb-5 flex items-start gap-3">
                          <span
                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${COLORES_GRUPO[grupo.color]}`}
                          >
                            <IconGrupo size={18} />
                          </span>

                          <div>
                            <h4 className="text-sm font-extrabold text-slate-800">{grupo.titulo}</h4>
                            <p className="mt-1 text-xs text-slate-500">{grupo.descripcion}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                          {grupo.campos.map(renderCampo)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {editando && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-6">
                    <p className="text-xs text-slate-500">
                      {modificados.length > 0
                        ? `${modificados.length} cambio${modificados.length === 1 ? "" : "s"} pendiente${modificados.length === 1 ? "" : "s"}`
                        : "No has realizado cambios todavía"}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={guardandoPerfil}
                        onClick={cancelarEdicion}
                        className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
                      >
                        Descartar
                      </button>

                      <button
                        type="button"
                        onClick={guardar}
                        disabled={guardandoPerfil || modificados.length === 0}
                        className="flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Save size={14} />
                        {guardandoPerfil ? "Guardando..." : "Guardar cambios"}
                      </button>
                    </div>
                  </div>
                )}
              </section>

              <section className="flex flex-col gap-3 rounded-2xl border border-[#e5e9f0] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700">
                    <Fingerprint size={18} />
                  </span>

                  <div>
                    <p className="text-xs font-extrabold text-slate-800">Identificador de cuenta</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">Código interno de usuario</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => copiar(idVisible, "Identificador")}
                  className="flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 sm:self-auto"
                >
                  {idVisible}
                  <Copy size={13} />
                </button>
              </section>
            </main>
          </div>
        ) : (
          <div className="min-w-0">
            {tab === "seg" && <SeguridadAcceso darkMode={darkMode} />}

            {tab === "roles" && (
              <RolesPermiso usuario={{ rol: datos.cargo, nivel: "Sistema EFSRT" }} darkMode={darkMode} />
            )}

            {tab === "notif" && <Notificaciones darkMode={darkMode} />}

            {tab === "hist" && <HistorialActividad darkMode={darkMode} />}
          </div>
        )}
      </div>

      {/* ───── Barra de cambios pendientes ───── */}
      {modificados.length > 0 && !editando && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3">
          <div className="pointer-events-auto flex max-w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-2xl sm:px-4">
            <span className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <span className="h-2 w-2 rounded-full bg-slate-900" />
              {modificados.length} cambio{modificados.length === 1 ? "" : "s"} sin guardar
            </span>

            <button
              type="button"
              onClick={cancelarEdicion}
              className="rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100"
            >
              Descartar
            </button>

            <button
              type="button"
              onClick={guardar}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
            >
              <Save size={13} />
              Guardar
            </button>
          </div>
        </div>
      )}

      {/* ───── Notificación ───── */}
      {estado && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800 shadow-2xl sm:left-auto sm:right-6 sm:translate-x-0"
        >
          <span
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
              esError ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-900"
            }`}
          >
            {esError ? <X size={14} /> : <Check size={14} />}
          </span>

          <span>{estado}</span>
        </div>
      )}
    </div>
  );
}
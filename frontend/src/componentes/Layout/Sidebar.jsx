import React, { useState, useEffect } from "react";
import logoInstituto from "../../assets/LogoInstituto.png";
import {
  LayoutDashboard,
  User,
  FileText,
  GraduationCap,
  Users,
  ShieldCheck,
  LogOut,
  ChevronRight,
  ChevronDown,
  ClipboardCheck,
  Building2,
  BarChart3,
  Award,
  ExternalLink,
  UserPlus,
  UserCheck,
  FolderKanban,
  StickyNote,
  Folder,
  Contact,
  Calendar,
  FileCheck2,
  CheckCircle2,
  X,
  Bell,
} from "lucide-react";

const LS_COLAPSADO = "sidebar_colapsado_v1";
const LS_SECCIONES = "sidebar_secciones_v1";

const leerLS = (clave, respaldo) => {
  try {
    const raw = localStorage.getItem(clave);
    return raw === null ? respaldo : JSON.parse(raw);
  } catch {
    return respaldo;
  }
};

const guardarLS = (clave, valor) => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* almacenamiento no disponible */
  }
};

/* Botón de menú reutilizable. Al contraer el menú (solo en pantallas grandes)
   queda únicamente el icono centrado; el nombre sale en el tooltip nativo. */
function ItemMenu({
  item,
  activo,
  darkMode,
  colapsado,
  onClick,
  externo = false,
  vistaActual,
  submenuAbierto = false,
  onAlternarSubmenu,
  onSubitemClick,
  onAbrirSubmenu,
}) {
  const Icono = item.icono;
  const subitems = item.submenu || [];
  const tieneSubmenu = subitems.length > 0;
  const idSubmenu = item.submenuId ? `submenu-${item.submenuId}` : undefined;

  const claseFila = `group relative w-full flex items-center justify-between rounded-xl text-xs font-medium transition-all duration-300 ease-out cursor-pointer motion-reduce:transition-none ${
    colapsado ? "lg:justify-center" : "hover:translate-x-1"
  } ${
    activo
      ? darkMode
        ? "bg-gradient-to-r from-red-500/15 via-red-500/5 to-transparent text-white font-semibold shadow-inner ring-1 ring-inset ring-red-400/15"
        : "bg-gradient-to-r from-red-50 via-rose-50/60 to-transparent text-[#7f1d1d] font-semibold shadow-sm ring-1 ring-inset ring-[#7f1d1d]/10"
      : darkMode
      ? "text-gray-400 hover:bg-slate-800/60 hover:text-gray-200"
      : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
  }`;

  const contenido = (
    <>
      {activo && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-[#9f2637] shadow-[0_0_12px_rgba(159,38,55,0.65)] transition-all duration-300 motion-reduce:transition-none"
        />
      )}
      <span
        className={`flex min-w-0 items-center gap-3 truncate ${
          colapsado ? "lg:flex-none lg:justify-center" : "flex-1"
        }`}
      >
        <Icono
          className={`h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 motion-reduce:transition-none ${
            activo ? (darkMode ? "text-red-200" : "text-[#7f1d1d]") : "text-gray-400"
          }`}
        />
        <span className={`truncate ${colapsado ? "lg:hidden" : ""}`}>{item.nombre}</span>
      </span>
    </>
  );

  return (
    <li className="sidebar-menu-item relative">
      {tieneSubmenu ? (
        <div className={claseFila}>
          <button
            type="button"
            onClick={onClick}
            onDoubleClick={onAbrirSubmenu}
            title={item.nombre}
            aria-current={activo ? "page" : undefined}
            className={`flex min-w-0 flex-1 items-center gap-3 rounded-l-xl px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-slate-400/60 ${
              colapsado ? "lg:justify-center lg:px-0" : ""
            }`}
          >
            {contenido}
          </button>
          <button
            type="button"
            onClick={onAlternarSubmenu}
            title={`${submenuAbierto ? "Ocultar" : "Mostrar"} opciones de ${item.nombre}`}
            aria-label={`${submenuAbierto ? "Ocultar" : "Mostrar"} opciones de ${item.nombre}`}
            aria-expanded={submenuAbierto}
            aria-controls={idSubmenu}
            className={`grid h-full shrink-0 place-items-center rounded-r-xl px-3 py-2 outline-none transition-colors hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-slate-400/60 dark:hover:bg-white/5 ${
              colapsado ? "lg:hidden" : ""
            }`}
          >
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${
                submenuAbierto ? "" : "-rotate-90"
              } ${activo ? (darkMode ? "text-red-200" : "text-[#7f1d1d]") : "text-gray-300 dark:text-gray-600"}`}
            />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onClick}
          title={item.nombre}
          aria-current={activo ? "page" : undefined}
          className={`${claseFila} px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-slate-400/60`}
        >
          {contenido}
          {externo ? (
            <ExternalLink
              className={`h-3 w-3 shrink-0 text-gray-400 ${colapsado ? "lg:hidden" : ""}`}
            />
          ) : (
            <ChevronRight
              className={`h-3 w-3 shrink-0 transition-all duration-300 group-hover:translate-x-0.5 ${
                colapsado ? "lg:hidden" : ""
              } ${activo ? (darkMode ? "text-red-200" : "text-[#7f1d1d]") : "text-gray-300 dark:text-gray-600"}`}
            />
          )}
        </button>
      )}
      {tieneSubmenu && (
        <div
          id={idSubmenu}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
            submenuAbierto ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <ul
            className={`min-h-0 space-y-1 overflow-hidden pt-1 ${
              darkMode
                ? "ml-3 border-l border-slate-700/80 pl-2"
                : "ml-3 border-l border-slate-200 pl-2"
            } ${colapsado ? "lg:ml-0 lg:border-l-0 lg:pl-0" : ""}`}
          >
            {subitems.map((subitem) => {
              const Subicono = subitem.icono;
              const subitemActivo = vistaActual === subitem.vista;

              return (
                <li key={subitem.vista}>
                  <button
                    type="button"
                    title={subitem.nombre}
                    aria-current={subitemActivo ? "page" : undefined}
                    onClick={() => onSubitemClick?.(subitem)}
                    className={`group relative flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] font-medium transition-all duration-200 motion-reduce:transition-none ${
                      colapsado ? "lg:justify-center lg:px-0" : "hover:translate-x-1"
                    } ${
                      subitemActivo
                        ? darkMode
                          ? "bg-red-500/10 text-red-100"
                          : "bg-red-50 text-[#7f1d1d]"
                        : darkMode
                        ? "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    }`}
                  >
                    <Subicono className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    <span className={colapsado ? "lg:hidden" : "truncate"}>{subitem.nombre}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </li>
  );
}

// Recibimos 'usuario' directamente como prop desde la BD (vía App.jsx)
function Sidebar({
  darkMode,
  vistaActual,
  onCambiarVista,
  onCerrarSesion,
  usuario,
  mobileOpen,
  onClose,
}) {
  // Normalizamos el id_rol que viene directamente de la base de datos
  const idRol = Number(usuario?.id_rol || 0);

  // Validación estricta basada en la BD (1 = Administrador, 2 = Docente)
  const esAdmin = idRol === 1;
  const esDocente = idRol === 2;

  // Estado del menú desplegable (se recuerda entre visitas)
  const [colapsado, setColapsado] = useState(() => leerLS(LS_COLAPSADO, false) === true);
  const [abiertas, setAbiertas] = useState(() => {
    const guardadas = leerLS(LS_SECCIONES, {}) || {};
    return {
      usuarios: colapsado ? false : guardadas.usuarios ?? true,
      apps: colapsado ? false : guardadas.apps ?? true,
      institucion: colapsado ? false : guardadas.institucion ?? true,
      submenu_estudiantes: false,
      submenu_asesores: false,
    };
  });

  const alternarColapsado = () => {
    setColapsado((actual) => !actual);
    setAbiertas((prev) => ({
      ...prev,
      usuarios: false,
      apps: false,
      institucion: false,
      submenu_estudiantes: false,
      submenu_asesores: false,
    }));
  };

  useEffect(() => guardarLS(LS_COLAPSADO, colapsado), [colapsado]);
  useEffect(
    () =>
      guardarLS(LS_SECCIONES, {
        usuarios: abiertas.usuarios,
        apps: abiertas.apps,
        institucion: abiertas.institucion,
      }),
    [abiertas],
  );

  // Ctrl + B (o Cmd + B) contrae o expande el menú, como en los editores de código
  useEffect(() => {
    const alTeclear = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        alternarColapsado();
      }
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, []);

  // ==========================================
  // MENÚ PRINCIPAL DEL ADMINISTRADOR (id_rol === 1)
  // ==========================================
  const menuAdminPrincipal = [
    { nombre: "Dashboard", icono: LayoutDashboard },
    { nombre: "Perfil", icono: User },
    { nombre: "Empresas", icono: Building2 },
    {
      nombre: "Estudiantes",
      icono: GraduationCap,
      submenuId: "estudiantes",
      submenu: [
        { nombre: "Ver estudiantes", vista: "Estudiantes", icono: GraduationCap },
        { nombre: "Agregar alumno", vista: "Nuevo estudiante", icono: UserPlus },
        { nombre: "Importar alumnos", vista: "Importar estudiantes", icono: FileText },
      ],
    },
    {
      nombre: "Asesores",
      icono: Users,
      submenuId: "asesores",
      submenu: [
        { nombre: "Ver asesores", vista: "Asesores", icono: Users },
        { nombre: "Asignar estudiantes", vista: "Asignar estudiantes", icono: UserPlus },
      ],
    },
    { nombre: "Constancias", icono: FileText },
    { nombre: "Reportes", icono: BarChart3 },
  ];

  // ==========================================
  // MENÚ PRINCIPAL DEL DOCENTE (id_rol === 2)
  // ==========================================
  const menuDocentePrincipal = [
    { nombre: "Dashboard", icono: LayoutDashboard },
    { nombre: "Perfil", icono: User },
    { nombre: "Mis Alumnos", icono: GraduationCap },
    { nombre: "Revisión de Expedientes", icono: FileCheck2 },
    { nombre: "Evaluación de Evidencias", icono: ClipboardCheck },
    { nombre: "Calificar Estudiante", icono: CheckCircle2 },
    { nombre: "Empresas Asignadas", icono: Building2 },
  ];

  // Selección estricta del menú según la BD
  const menuPrincipal = esAdmin
    ? menuAdminPrincipal
    : esDocente
    ? menuDocentePrincipal
    : menuDocentePrincipal;

  // SECCIÓN: GESTIÓN DE USUARIOS (Estrictamente Administrador)
  const menuUsuarios = [
    { nombre: "Crear Usuario", icono: UserPlus, tipo: "vista" },
    { nombre: "Lista de Usuarios", icono: UserCheck, tipo: "vista" },
  ];

  // SECCIÓN: APPS Y UTILIDADES ADICIONALES (Compartido)
  const menuApps = [
    { nombre: "Projects", icono: FolderKanban, tipo: "vista" },
    { nombre: "Notas", icono: StickyNote, tipo: "vista" },
    { nombre: "File Manager", icono: Folder, tipo: "vista" },
    { nombre: "Contacts", icono: Contact, tipo: "vista" },
    { nombre: "Calendario", icono: Calendar, tipo: "vista" },
  ];

  // SECCIÓN: INSTITUCIÓN & ENLACES EXTERNOS
  const menuInstitucion = [
    {
      nombre: "ESTP Andrés Avelino",
      icono: ShieldCheck,
      tipo: "enlaceExterno",
      url: "https://institutocajas.edu.pe/",
    },
    {
      nombre: "Titulación",
      icono: Award,
      tipo: "enlaceExterno",
      url: "https://institutocajas.edu.pe/documentos-de-gestion/",
    },
  ];

  // Secciones que se pueden plegar
  const secciones = [
    { id: "usuarios", titulo: "USUARIOS & ACCESOS", icono: UserCheck, items: menuUsuarios, visible: esAdmin },
    { id: "apps", titulo: "APPS", icono: FolderKanban, items: menuApps, visible: true },
    { id: "institucion", titulo: "INSTITUCIÓN", icono: ShieldCheck, items: menuInstitucion, visible: true, externo: true },
  ].filter((s) => s.visible);

  // Si la vista activa está dentro de una sección plegada, se abre sola
  useEffect(() => {
    const dueña = secciones.find((s) => !s.externo && s.items.some((i) => i.nombre === vistaActual));
    if (!colapsado && dueña && !abiertas[dueña.id]) {
      setAbiertas((prev) => ({ ...prev, [dueña.id]: true }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vistaActual, colapsado]);

  const alternarSeccion = (id) => setAbiertas((prev) => ({ ...prev, [id]: !prev[id] }));

  const claseTituloSeccion = `flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-slate-400/60 ${
    darkMode ? "hover:text-gray-200" : "hover:text-gray-700"
  }`;

  return (
    <>
      <button
        type="button"
        aria-label="Cerrar menú"
        tabIndex={mobileOpen ? 0 : -1}
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-slate-950/50 transition-opacity lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-label="Menú principal"
        data-colapsado={colapsado ? "true" : "false"}
        className={`sidebar-shell fixed inset-y-0 left-0 z-50 flex w-[min(18rem,88vw)] shrink-0 flex-col -translate-x-full transition-[width,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:relative lg:z-auto lg:h-dvh lg:min-h-0 lg:translate-x-0 ${
          colapsado ? "lg:w-[4.75rem] lg:px-2.5" : "lg:w-64"
        } ${mobileOpen ? "translate-x-0" : ""} ${
          darkMode
            ? "bg-[#0b1b3a] border-[#1e335c] text-gray-300"
            : "bg-white border-slate-200 text-gray-600"
        } border-r px-4 pb-4 pt-0 select-none motion-reduce:transition-none`}
      >
        <style>{`
          @keyframes sidebar-soft-in {
            from { opacity: .84; }
            to { opacity: 1; }
          }
          @keyframes sidebar-item-in {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes sidebar-toggle-in {
            from { opacity: .5; }
            to { opacity: 1; }
          }
          .sidebar-shell { animation: sidebar-soft-in .32s ease-out both; }
          .sidebar-shell[data-colapsado="false"] .sidebar-menu-item {
            animation: sidebar-item-in .32s ease-out both;
          }
          .sidebar-shell .sidebar-collapse-toggle {
            animation: sidebar-toggle-in .35s cubic-bezier(.22,1,.36,1) both;
          }
          .sidebar-shell .sidebar-collapse-toggle:hover {
            transform: scale(1.08);
          }
          .sidebar-shell .sidebar-collapse-toggle:active {
            transform: scale(.92);
          }
          @media (prefers-reduced-motion: reduce) {
            .sidebar-shell, .sidebar-shell .sidebar-menu-item, .sidebar-shell .sidebar-collapse-toggle {
              animation: none !important;
              transition: none !important;
            }
          }
        `}</style>
        {/* BRAND / LOGO */}
        <div
          className={`mb-1.5 flex items-center justify-between border-b border-gray-200/50 px-1 pb-1.5 pt-0.5 dark:border-gray-700/50 ${
            colapsado ? "lg:justify-center lg:px-0" : ""
          }`}
        >
          <div className="flex items-center gap-2">
            <div className="group relative grid h-11 w-11 shrink-0 place-items-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-[#7f1d1d]/20 transition-all duration-500 group-hover:rotate-45 group-hover:scale-125 group-hover:border-[#7f1d1d]/40 motion-reduce:transition-none"
              />
              <img
                src={logoInstituto}
                alt="Logo INSTITUTO"
                className="relative h-full w-full object-contain transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
              />
            </div>
            <span className={`truncate text-base font-extrabold tracking-tight ${colapsado ? "lg:hidden" : ""}`}>
              <span className={darkMode ? "text-slate-200" : "text-[#0b1b3a]"}>ANDRES</span>
              <span className={darkMode ? "text-slate-300" : "text-[#7f1d1d]"}>ACD</span>
            </span>
          </div>
          {/* Botón para contraer / expandir (solo escritorio) */}
          <button
            type="button"
            onClick={alternarColapsado}
            aria-label={colapsado ? "Expandir menú" : "Contraer menú"}
            aria-expanded={!colapsado}
            title={`${colapsado ? "Expandir" : "Contraer"} menú (Ctrl + B)`}
            className={`sidebar-collapse-toggle absolute -right-2 top-16 z-10 hidden h-10 w-6 cursor-pointer place-items-center rounded-r-xl rounded-l-lg border shadow-md transition-all duration-300 hover:w-7 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2637]/50 lg:grid motion-reduce:transition-none ${
              darkMode
                ? "border-gray-600 bg-slate-800 text-gray-300 hover:bg-slate-700 hover:text-white"
                : "border-gray-200 bg-white text-gray-500 hover:bg-rose-50 hover:text-[#7f1d1d]"
            }`}
          >
            <ChevronRight
              className={`h-3.5 w-3.5 transition-transform duration-300 ${colapsado ? "" : "rotate-180"}`}
            />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-slate-500/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* MENÚ NAVEGABLE */}
        <nav className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden pr-1">
          {/* MENÚ PRINCIPAL */}
          <ul className="space-y-1">
            {menuPrincipal.map((item) => (
              <ItemMenu
                key={item.nombre}
                item={item}
                darkMode={darkMode}
                colapsado={colapsado}
                vistaActual={vistaActual}
                submenuAbierto={item.submenuId ? abiertas[`submenu_${item.submenuId}`] : false}
                onAlternarSubmenu={
                  item.submenuId
                    ? () => alternarSeccion(`submenu_${item.submenuId}`)
                    : undefined
                }
                onAbrirSubmenu={
                  item.submenuId
                    ? () => {
                        if (colapsado) setColapsado(false);
                        setAbiertas((prev) => ({
                          ...prev,
                          [`submenu_${item.submenuId}`]: true,
                        }));
                      }
                    : undefined
                }
                activo={
                  vistaActual === item.nombre ||
                  item.submenu?.some((subitem) => subitem.vista === vistaActual) ||
                  (item.nombre === "Calificar Estudiante" && vistaActual === "CalificarEstudiante")
                }
                onClick={() => onCambiarVista(item.nombre)}
                onSubitemClick={(subitem) => onCambiarVista(subitem.vista)}
              />
            ))}
          </ul>

          <div className="pt-1">
            <button
              type="button"
              title="Notificaciones"
              onClick={() => {
                window.dispatchEvent(new Event("notificaciones:abrir"));
                onClose?.();
              }}
              className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                colapsado ? "lg:justify-center lg:px-0" : ""
              } ${
                darkMode
                  ? "text-gray-400 hover:bg-slate-800/60 hover:text-gray-200"
                  : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <Bell className="h-4 w-4 shrink-0 text-gray-400" />
                <span className={colapsado ? "lg:hidden" : ""}>Notificaciones</span>
              </span>
              <ChevronRight className={`h-3 w-3 text-gray-300 dark:text-gray-600 ${colapsado ? "lg:hidden" : ""}`} />
            </button>
          </div>

          {/* SECCIONES PLEGABLES (usuarios solo para id_rol === 1) */}
          {secciones.map((seccion) => {
            const abierta = !colapsado && abiertas[seccion.id];
            const IconoSeccion = seccion.icono;

            return (
              <div key={seccion.id} className="pt-2">
                <button
                  type="button"
                  onClick={() => alternarSeccion(seccion.id)}
                  aria-expanded={abierta}
                  aria-controls={`seccion-${seccion.id}`}
                  className={`${claseTituloSeccion} ${colapsado ? "lg:hidden" : ""}`}
                >
                  <span className="opacity-80">{seccion.titulo}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-300 ${abierta ? "" : "-rotate-90"}`}
                  />
                </button>
                {colapsado && (
                  <button
                    type="button"
                    onClick={() => {
                      setColapsado(false);
                      setAbiertas((prev) => ({ ...prev, [seccion.id]: true }));
                    }}
                    title={seccion.titulo}
                    aria-label={`Mostrar ${seccion.titulo}`}
                    aria-expanded={abierta}
                    aria-controls={`seccion-${seccion.id}`}
                    className={`mx-auto hidden h-9 w-9 place-items-center rounded-xl border transition-colors hover:bg-slate-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 lg:grid ${
                      abierta
                        ? darkMode
                          ? "border-blue-400/30 bg-blue-400/10 text-blue-200"
                          : "border-blue-200 bg-blue-50 text-blue-800"
                        : darkMode
                        ? "border-transparent text-gray-400"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    <IconoSeccion className="h-4 w-4" />
                  </button>
                )}

                <div
                  id={`seccion-${seccion.id}`}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    abierta ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  } ${colapsado ? "lg:mt-1.5" : ""}`}
                >
                  <ul className="min-h-0 space-y-1 overflow-hidden pt-1">
                    {seccion.items.map((item) => (
                      <ItemMenu
                        key={item.nombre}
                        item={item}
                        darkMode={darkMode}
                        colapsado={colapsado}
                        externo={seccion.externo}
                        activo={!seccion.externo && vistaActual === item.nombre}
                        onClick={() => {
                          if (seccion.externo) {
                            window.open(item.url, "_blank", "noopener,noreferrer");
                            onClose?.();
                          } else {
                            onCambiarVista(item.nombre);
                          }
                        }}
                      />
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </nav>

        {/* CERRAR SESIÓN */}
        <div className={`pt-3 mt-2 border-t ${darkMode ? "border-gray-700/80" : "border-gray-100"}`}>
          <span
            className={`text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 block mb-1 ${
              colapsado ? "lg:hidden" : ""
            }`}
          >
            LOGOUT
          </span>

          <button
            type="button"
            title="Cerrar sesión"
            onClick={() => {
              onClose?.();
              onCerrarSesion();
            }}
            className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-red-500 transition-all duration-200 outline-none cursor-pointer ${
              colapsado ? "lg:justify-center lg:px-0" : "hover:translate-x-1"
            } ${darkMode ? "hover:bg-red-950/30" : "hover:bg-red-50"}`}
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-4 h-4 shrink-0 transition-transform duration-200 hover:-rotate-12" />
              <span className={colapsado ? "lg:hidden" : ""}>Cerrar sesión</span>
            </div>

            <ChevronRight className={`w-3 h-3 text-red-300 ${colapsado ? "lg:hidden" : ""}`} />
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
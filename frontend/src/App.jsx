import { useState, useEffect, useCallback, useRef } from "react";

import Navbar from "./componentes/Layout/Navbar.jsx";
import Sidebar from "./componentes/Layout/Sidebar.jsx";

import Dashboard from "./componentes/vistas/Dashboard.jsx";
import DashboardDocente from "./componentes/vistas/Docente/DashboardDocente.jsx";
import Estudiantes from "./componentes/vistas/Estudiantes/Estudiantes.jsx";
import ExpedienteAlumno from "./componentes/vistas/Estudiantes/ExpedienteAlumno.jsx";

import PlantelDocente from "./componentes/vistas/Docente/Planteldocente.jsx";
import FichaDocente from "./componentes/vistas/Docente/Fichadocente.jsx";
import MisAlumnos from "./componentes/vistas/Docente/MisAlumnos.jsx";
import CalificarEstudiante from "./componentes/vistas/Calificar/CalificarEstudiantes.jsx";

import Constancias from "./componentes/vistas/Constancias/Constancias.jsx";
import VistaConstanciaPDF from "./componentes/vistas/Constancias/VistaConstanciaPDF.jsx";
import Credenciales from "./componentes/vistas/Credenciales/Credenciales.jsx";

import Login from "./componentes/Logout/Login.jsx";
import PantallaCarga from "./componentes/Logout/PantallaCarga.jsx";
import LogoInstituto from "./assets/LogoInstituto-login.webp";
import Notfound from "./componentes/Error/404.jsx";

import Asistente from "./componentes/vistas/Asistente/Asistente.jsx";
import Empresas from "./componentes/vistas/Empresa/Empresas.jsx";
import EmpresasAsignadas from "./componentes/vistas/Empresa/EmpresasAsignadas.jsx";
import Reportes from "./componentes/vistas/Reportes/Reportes.jsx";

import AgregarUsuario from "./componentes/Users/AgregarUsuario.jsx";
import ListaUsuario from "./componentes/Users/ListaUsuario.jsx";

import RevisionExpedientes from "./componentes/vistas/Revisiones/RevisionExpedientes.jsx";
import EvaluacionEvidencias from "./componentes/vistas/Evidencias/EvaluacionEvidencias.jsx";

// Apps
import Calendario from "./componentes/Apps/Calendario/Calendario.jsx";
import Notas from "./componentes/Apps/Notas/Notas.jsx";
import Projects from "./componentes/Apps/Projects/Projects.jsx";
import FileManager from "./componentes/Apps/FileManager/FileManager.jsx";
import Contacts from "./componentes/Apps/Contacts/Contacts.jsx";
import api, { clearApiCache, precargarDatosBase } from "./api/axios.js";

const esVistaApp = (vista) =>
  ["Notas", "Calendario", "Projects", "Proyectos", "File Manager", "Archivos", "Contacts", "Contactos"].includes(vista);

const esUsuarioDocente = (usuario) => {
  const rolId = Number(usuario?.id_rol ?? usuario?.rol_id);
  const rolNombre = String(
    usuario?.rol_nombre ?? usuario?.rol ?? usuario?.role ?? ""
  );
  return rolId === 2 || (rolId !== 1 && /docente|asesor/i.test(rolNombre));
};

const esUsuarioAdministrador = (usuario) =>
  Number(usuario?.id_rol ?? usuario?.rol_id) === 1;

const obtenerToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("access_token") ||
  sessionStorage.getItem("token") ||
  sessionStorage.getItem("access_token");

const limpiarAlmacenamientoSesion = () => {
  clearApiCache();
  localStorage.removeItem("token");
  localStorage.removeItem("access_token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("access_token");
  sessionStorage.clear();
};

const notificarCambioUsuario = () => {
  window.dispatchEvent(new Event("usuario_actualizado"));
  window.dispatchEvent(new Event("user-updated"));
};

const obtenerModoOscuroInicial = () => {
  try {
    const modo = localStorage.getItem("tema_modo");
    if (modo === "oscuro") return true;
    if (modo === "sistema") {
      return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    }
  } catch {
    return false;
  }
  return false;
};

function App() {
  const [vista, setVista] = useState("Dashboard");
  const [appsVisitadas, setAppsVisitadas] = useState(() => new Set());
  const [estudianteSeleccionado, setEstudianteSeleccionado] = useState(null);
  const [origenExpediente, setOrigenExpediente] = useState("Estudiantes");
  const [docenteSeleccionado, setDocenteSeleccionado] = useState(null);
  const [constanciaSeleccionada, setConstanciaSeleccionada] = useState(null);
  const rutaActualRef = useRef({
    vista: "Dashboard",
    estudianteSeleccionado: null,
    origenExpediente: "Estudiantes",
    docenteSeleccionado: null,
    constanciaSeleccionada: null,
  });
  const rutasPorIdRef = useRef(new Map());
  const siguienteIdRutaRef = useRef(0);
  const historialInicializadoRef = useRef(false);
  const [darkMode, setDarkMode] = useState(obtenerModoOscuroInicial);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const [autenticado, setAutenticado] = useState(false);
  const [cargandoSesion, setCargandoSesion] = useState(false);
  const [usuarioBD, setUsuarioBD] = useState(null);

  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.toggle("dark", darkMode);
    raiz.style.colorScheme = darkMode ? "dark" : "light";
  }, [darkMode]);

  useEffect(() => {
    if (!esVistaApp(vista)) return;
    setAppsVisitadas((actual) => {
      if (actual.has(vista)) return actual;
      const siguiente = new Set(actual);
      siguiente.add(vista);
      return siguiente;
    });
  }, [vista]);

  useEffect(() => {
    if (!menuMovilAbierto) return undefined;
    const cerrarConEscape = (event) => {
      if (event.key === "Escape") setMenuMovilAbierto(false);
    };
    window.addEventListener("keydown", cerrarConEscape);
    return () => window.removeEventListener("keydown", cerrarConEscape);
  }, [menuMovilAbierto]);

  useEffect(() => {
    const token = obtenerToken();
    if (token) {
      api.post("/logout", {}, {
        headers: { Authorization: `Bearer ${token}` },
      }).catch((error) => {
        console.error("No se pudo cerrar la sesión anterior:", error);
      });
    }

    limpiarAlmacenamientoSesion();
  }, []);

  useEffect(() => {
    const sincronizarDesdeStorage = () => {
      try {
        const rawUser = JSON.parse(localStorage.getItem("user") || "null");
        setUsuarioBD(rawUser && typeof rawUser === "object" ? rawUser : null);
      } catch {
        setUsuarioBD(null);
      }
    };

    window.addEventListener("usuario_actualizado", sincronizarDesdeStorage);
    window.addEventListener("user-updated", sincronizarDesdeStorage);
    return () => {
      window.removeEventListener("usuario_actualizado", sincronizarDesdeStorage);
      window.removeEventListener("user-updated", sincronizarDesdeStorage);
    };
  }, []);

  const aplicarRuta = useCallback((ruta) => {
    rutaActualRef.current = ruta;
    setVista(ruta.vista);
    setEstudianteSeleccionado(ruta.estudianteSeleccionado);
    setOrigenExpediente(ruta.origenExpediente);
    setDocenteSeleccionado(ruta.docenteSeleccionado);
    setConstanciaSeleccionada(ruta.constanciaSeleccionada);
    setMenuMovilAbierto(false);
  }, []);

  useEffect(() => {
    if (!historialInicializadoRef.current) {
      historialInicializadoRef.current = true;
      const rutaInicial = rutaActualRef.current;
      rutasPorIdRef.current.set(0, rutaInicial);
      window.history.replaceState(
        { efsrtRouteId: 0, efsrtRootGuard: false },
        "",
        window.location.href
      );
      window.history.pushState(
        { efsrtRouteId: 0, efsrtRootGuard: true },
        "",
        window.location.href
      );
    }

    const restaurarRutaAnterior = (event) => {
      const idRuta = Number(event.state?.efsrtRouteId);
      const ruta = rutasPorIdRef.current.get(idRuta);
      if (ruta) {
        aplicarRuta(ruta);
      } else {
        aplicarRuta(rutasPorIdRef.current.get(0) || rutaActualRef.current);
      }

      if (idRuta === 0 && event.state?.efsrtRootGuard !== true) {
        window.history.pushState(
          { efsrtRouteId: 0, efsrtRootGuard: true },
          "",
          window.location.href
        );
      }
    };

    window.addEventListener("popstate", restaurarRutaAnterior);
    return () => window.removeEventListener("popstate", restaurarRutaAnterior);
  }, [aplicarRuta]);

  const navegarARuta = useCallback((cambios, { forzar = false } = {}) => {
    const actual = rutaActualRef.current;
    const destino = { ...actual, ...cambios };
    if (!forzar && destino.vista === actual.vista) {
      setMenuMovilAbierto(false);
      return;
    }

    const idRuta = ++siguienteIdRutaRef.current;
    rutasPorIdRef.current.set(idRuta, destino);
    window.history.pushState(
      { efsrtRouteId: idRuta },
      "",
      window.location.href
    );
    aplicarRuta(destino);
  }, [aplicarRuta]);

  const cambiarVista = useCallback((nuevaVista) => {
    if (!nuevaVista) return;
    if (esVistaApp(nuevaVista)) {
      setAppsVisitadas((actual) => {
        if (actual.has(nuevaVista)) return actual;
        const siguiente = new Set(actual);
        siguiente.add(nuevaVista);
        return siguiente;
      });
    }
    navegarARuta({
      vista: nuevaVista,
      ...(nuevaVista === "Asignar estudiantes" ? { docenteSeleccionado: null } : {}),
    });
  }, [navegarARuta]);

  const abrirFichaDocente = useCallback((docente) => {
    if (!docente) return;
    navegarARuta({
      vista: "Ficha Docente",
      docenteSeleccionado: {
        ...docente,
        _refresco: docente._refresco || Date.now(),
      },
    }, { forzar: true });
  }, [navegarARuta]);

  const abrirFichaEstudiante = useCallback((estudiante, origen = null) => {
    if (!estudiante) return;
    try {
      const id =
        estudiante.id_estudiante ??
        estudiante.estudiante_id ??
        estudiante.id ??
        null;
      const nombre =
        estudiante.name ||
        estudiante.nombre ||
        [estudiante.nombres, estudiante.apellidos].filter(Boolean).join(" ") ||
        "";
      const clave = id != null ? `id:${id}` : `nombre:${nombre.toLowerCase()}`;
      if (clave && clave !== "nombre:") {
        const guardado = JSON.parse(
          localStorage.getItem("efsrt_alumnos_recientes_v1") || "[]"
        );
        const anterior = Array.isArray(guardado) ? guardado : [];
        const sinDuplicado = anterior.filter((item) => item.clave !== clave);
        localStorage.setItem(
          "efsrt_alumnos_recientes_v1",
          JSON.stringify([{ clave, id, nombre }, ...sinDuplicado].slice(0, 12))
        );
      }
    } catch {
      // El historial reciente es opcional y no debe bloquear la navegación.
    }
    navegarARuta({
      vista: "Expediente Alumno",
      origenExpediente: origen || rutaActualRef.current.origenExpediente || "Estudiantes",
      estudianteSeleccionado: {
        ...estudiante,
        _refresco: estudiante._refresco || Date.now(),
      },
    }, { forzar: true });
  }, [navegarARuta]);

  const buscarGlobal = useCallback(async (termino) => {
    const { data } = await api.get("/buscar-global", {
      params: { q: termino },
    });
    return Array.isArray(data) ? data : [];
  }, []);

  useEffect(() => {
    const alAbrirExpedienteAlumno = (e) => {
      if (e?.detail) {
        abrirFichaEstudiante(
          e.detail,
          e.detail.origenExpediente || "Constancias"
        );
      }
    };

    window.addEventListener("expediente-alumno:abrir", alAbrirExpedienteAlumno);
    return () => window.removeEventListener("expediente-alumno:abrir", alAbrirExpedienteAlumno);
  }, [abrirFichaEstudiante]);

  const abrirVistaConstancia = useCallback((estudiante) => {
    navegarARuta({
      vista: "Vista Constancia PDF",
      constanciaSeleccionada: estudiante,
    }, { forzar: true });
  }, [navegarARuta]);

  const cerrarSesion = () => {
    const token = obtenerToken();

    if (token) {
      api.post("/logout").catch((error) => {
        console.error("No se pudo cerrar la sesión en el servidor:", error);
      });
    }

    limpiarAlmacenamientoSesion();

    const rutaRaiz = {
      vista: "Dashboard",
      estudianteSeleccionado: null,
      origenExpediente: "Estudiantes",
      docenteSeleccionado: null,
      constanciaSeleccionada: null,
    };
    rutasPorIdRef.current.clear();
    rutasPorIdRef.current.set(0, rutaRaiz);
    siguienteIdRutaRef.current = 0;
    aplicarRuta(rutaRaiz);
    window.history.replaceState(
      { efsrtRouteId: 0, efsrtRootGuard: false },
      "",
      window.location.href
    );
    window.history.pushState(
      { efsrtRouteId: 0, efsrtRootGuard: true },
      "",
      window.location.href
    );
    setUsuarioBD(null);
    setAutenticado(false);
    notificarCambioUsuario();
  };

  const renderizarVista = () => {
    switch (vista) {
      case "Dashboard": {
        if (esUsuarioDocente(usuarioBD)) {
          return (
            <DashboardDocente
              usuario={usuarioBD}
              darkMode={darkMode}
              setVista={cambiarVista}
              onVerEstudiante={(estudiante) =>
                abrirFichaEstudiante(estudiante, "Mis Alumnos")
              }
            />
          );
        }

        return (
          <Dashboard
            setVista={cambiarVista}
            onVerDocente={abrirFichaDocente}
            onVerEstudiante={(estudiante) =>
              abrirFichaEstudiante(estudiante, "Dashboard")
            }
            usuario={usuarioBD}
            darkMode={darkMode}
          />
        );
      }

      case "Empresas":
        return <Empresas darkMode={darkMode} usuario={usuarioBD} setVista={cambiarVista} />;

      case "Perfil":
        return (
          <Credenciales
            estudiante={estudianteSeleccionado}
            usuario={usuarioBD}
            darkMode={darkMode}
          />
        );

      case "Revisiones":
      case "Revisión de Expedientes":
        return (
          <RevisionExpedientes
            darkMode={darkMode}
            usuario={usuarioBD}
            onAbrirExpediente={(estudiante) =>
              abrirFichaEstudiante(estudiante, "Revisión de Expedientes")
            }
          />
        );

      case "Reportes":
        return esUsuarioAdministrador(usuarioBD)
          ? <Reportes darkMode={darkMode} usuario={usuarioBD} setVista={cambiarVista} />
          : <Notfound />;

      case "Estudiantes":
      case "Nuevo estudiante":
      case "Importar estudiantes":
        return (
          <Estudiantes
            onVerEstudiante={(est) => abrirFichaEstudiante(est, "Estudiantes")}
            accionInicial={
              vista === "Nuevo estudiante"
                ? "nuevo"
                : vista === "Importar estudiantes"
                ? "importar"
                : null
            }
            onFinalizarAccion={() => cambiarVista("Estudiantes")}
            darkMode={darkMode}
            usuario={usuarioBD}
          />
        );

      case "Mis Alumnos":
      case "MisAlumnos":
        return (
          <MisAlumnos
            darkMode={darkMode}
            usuario={usuarioBD}
          />
        );

      case "Evaluación de Evidencias":
        return <EvaluacionEvidencias darkMode={darkMode} usuario={usuarioBD} setVista={cambiarVista} />;

      case "Calificar Estudiante":
      case "CalificarEstudiante":
        return (
          <CalificarEstudiante
            setVista={cambiarVista}
            estudianteInicial={estudianteSeleccionado}
            usuario={usuarioBD}
            darkMode={darkMode}
            onAbrirExpediente={(estudiante) =>
              abrirFichaEstudiante(estudiante, "Calificar Estudiante")
            }
          />
        );

      case "Empresas Asignadas":
        return (
          <EmpresasAsignadas
            darkMode={darkMode}
            usuario={usuarioBD}
            setVista={cambiarVista}
            onAbrirExpediente={(estudiante) =>
              abrirFichaEstudiante(estudiante, "Empresas Asignadas")
            }
          />
        );

      case "Asesores":
      case "Asignar estudiantes":
      case "Plantel Docente":
      case "Planteldocente":
        return (
          <PlantelDocente
            onVerFicha={abrirFichaDocente}
            docenteInicialAsignacion={
              vista === "Asignar estudiantes" ? docenteSeleccionado : null
            }
            onVolverAsignar={() => cambiarVista("Asesores")}
            accionInicial={vista === "Asignar estudiantes" ? "asignar" : null}
            setVista={cambiarVista}
            darkMode={darkMode}
            usuario={usuarioBD}
          />
        );

      case "Ficha Docente":
        return (
          <FichaDocente
            key={docenteSeleccionado?._refresco || docenteSeleccionado?.id_docente || docenteSeleccionado?.id || "doc"}
            docente={docenteSeleccionado}
            setVista={cambiarVista}
            onAsignarEstudiantes={(docente) =>
              navegarARuta(
                { vista: "Asignar estudiantes", docenteSeleccionado: docente },
                { forzar: true }
              )
            }
            setEstudiante={(est) => abrirFichaEstudiante(est, "Ficha Docente")}
            onVolver={() => cambiarVista("Asesores")}
            darkMode={darkMode}
          />
        );

      case "Ficha Estudiante":
        return (
          <Estudiantes
            estudianteSeleccionado={estudianteSeleccionado}
            onVerEstudiante={(est) => abrirFichaEstudiante(est, "Estudiantes")}
            darkMode={darkMode}
            usuario={usuarioBD}
          />
        );

      case "Constancias":
        return (
          <Constancias
            estudiante={constanciaSeleccionada}
            onSeleccionarEstudiante={(est) => abrirFichaEstudiante(est, "Constancias")}
            onVerConstancia={abrirVistaConstancia}
            darkMode={darkMode}
            usuario={usuarioBD}
          />
        );

      case "Vista Constancia PDF":
        return (
          <VistaConstanciaPDF
            estudiante={constanciaSeleccionada}
            onVolver={() => cambiarVista("Constancias")}
            darkMode={darkMode}
          />
        );

      case "Expediente Alumno":
        return (
          <ExpedienteAlumno
            key={estudianteSeleccionado?._refresco || estudianteSeleccionado?.id_estudiante || estudianteSeleccionado?.id || "exp"}
            estudiante={estudianteSeleccionado}
            onVolver={() => cambiarVista(origenExpediente || "Estudiantes")}
            setVista={cambiarVista}
            darkMode={darkMode}
          />
        );

      case "Usuarios":
      case "Lista de Usuarios":
      case "ListaUsuario":
        return (
          <ListaUsuario
            onIrCrear={() => cambiarVista("AgregarUsuario")}
            darkMode={darkMode}
            usuario={usuarioBD}
          />
        );

      case "AgregarUsuario":
      case "Crear Usuario":
        return (
          <AgregarUsuario
            onVolver={() => cambiarVista("Usuarios")}
            darkMode={darkMode}
            usuario={usuarioBD}
          />
        );

      case "Notas":
        return <Notas darkMode={darkMode} usuario={usuarioBD} />;

      case "Calendario":
        return <Calendario darkMode={darkMode} usuario={usuarioBD} />;

      case "Projects":
      case "Proyectos":
        return <Projects darkMode={darkMode} usuario={usuarioBD} />;

      case "File Manager":
      case "Archivos":
        return <FileManager darkMode={darkMode} usuario={usuarioBD} />;

      case "Contacts":
      case "Contactos":
        return <Contacts darkMode={darkMode} usuario={usuarioBD} />;

      default:
        return <Notfound />;
    }
  };

  if (!autenticado) {
    return (
      <>
        <Login
          onLogin={async (datos) => {
            const res = await api.post("/login", {
              correo: datos.correo ?? datos.email ?? datos.usuario,
              password: datos.password ?? datos.contrasena,
            });

            const data = res.data;

            if (!data.success) {
              throw new Error(data.message || "Credenciales incorrectas");
            }

            if (data.access_token) {
              clearApiCache();
              sessionStorage.setItem("token", data.access_token);
              sessionStorage.setItem("access_token", data.access_token);
            }

            return data;
          }}
          onExito={async (dataLogin) => {
            setCargandoSesion(true);
            try {
              const usuario = dataLogin?.user;
              if (!usuario) {
                throw new Error("El servidor no devolvió los datos de la cuenta.");
              }

              setUsuarioBD(usuario);
              localStorage.setItem("user", JSON.stringify(usuario));
              notificarCambioUsuario();
              await precargarDatosBase(usuario);
              setAutenticado(true);
            } finally {
              setCargandoSesion(false);
            }
          }}
        />
        {cargandoSesion && (
          <PantallaCarga
            logo={LogoInstituto}
            mensaje="Cargando los datos principales"
          />
        )}
      </>
    );
  }

  return (
    <div
    className={`app-theme-root flex h-dvh w-full overflow-hidden ${
        darkMode
    ? "app-theme-dark bg-[#17191c] text-[#e6e9ec]"
          : "bg-[#f5f8fc] text-[#172b4d]"
      }`}
    >
      <Sidebar
        vistaActual={vista}
        onCambiarVista={cambiarVista}
        darkMode={darkMode}
        onCerrarSesion={cerrarSesion}
        usuario={usuarioBD}
        mobileOpen={menuMovilAbierto}
        onClose={() => setMenuMovilAbierto(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          usuario={usuarioBD}
          buscarGlobal={buscarGlobal}
          onVerExpediente={(estudiante) =>
            abrirFichaEstudiante(estudiante, "Búsqueda global")
          }
          onIrPerfil={() => cambiarVista("Perfil")}
          onCambiarVista={cambiarVista}
          onIrAjustes={() => cambiarVista("Perfil")}
          onCerrarSesion={cerrarSesion}
          onOpenMenu={() => setMenuMovilAbierto(true)}
        />

        <main className="app-main-content min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-5">
          {!esVistaApp(vista) &&
            (esUsuarioDocente(usuarioBD) ? (
              <div key={vista} className="docente-view-enter min-w-0">
                {renderizarVista()}
              </div>
            ) : (
              renderizarVista()
            ))}

          {appsVisitadas.has("Notas") && (
            <div className={vista === "Notas" ? "h-full" : "hidden"} aria-hidden={vista !== "Notas"}>
              <Notas darkMode={darkMode} usuario={usuarioBD} />
            </div>
          )}
          {appsVisitadas.has("Calendario") && (
            <div className={vista === "Calendario" ? "h-full" : "hidden"} aria-hidden={vista !== "Calendario"}>
              <Calendario darkMode={darkMode} usuario={usuarioBD} />
            </div>
          )}
          {(appsVisitadas.has("Projects") || appsVisitadas.has("Proyectos")) && (
            <div className={vista === "Projects" || vista === "Proyectos" ? "h-full" : "hidden"} aria-hidden={vista !== "Projects" && vista !== "Proyectos"}>
              <Projects darkMode={darkMode} usuario={usuarioBD} />
            </div>
          )}
          {(appsVisitadas.has("File Manager") || appsVisitadas.has("Archivos")) && (
            <div className={vista === "File Manager" || vista === "Archivos" ? "h-full" : "hidden"} aria-hidden={vista !== "File Manager" && vista !== "Archivos"}>
              <FileManager darkMode={darkMode} usuario={usuarioBD} />
            </div>
          )}
          {(appsVisitadas.has("Contacts") || appsVisitadas.has("Contactos")) && (
            <div className={vista === "Contacts" || vista === "Contactos" ? "h-full" : "hidden"} aria-hidden={vista !== "Contacts" && vista !== "Contactos"}>
              <Contacts darkMode={darkMode} usuario={usuarioBD} />
            </div>
          )}
        </main>
      </div>

      <Asistente usuario={usuarioBD} darkMode={darkMode} />
    </div>
  );
}

export default App;
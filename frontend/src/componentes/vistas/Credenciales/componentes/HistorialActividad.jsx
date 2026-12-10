import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Bell, FileText, History, KeyRound, LogIn, RefreshCw } from "lucide-react";
import api from "../../../../api/axios.js";

const iconos = {
  login: LogIn,
  clave: KeyRound,
  constancias: FileText,
  revisiones: FileText,
};

const fechaLegible = (valor) => {
  if (!valor) return "Fecha no disponible";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "Fecha no disponible";
  return fecha.toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const obtenerActividad = async () => {
  const { data } = await api.get("/notificaciones");
  if (!Array.isArray(data?.data)) {
    throw new Error("El servidor devolvió un historial con un formato inesperado.");
  }
  return data.data;
};

const mensajeDeError = (error) =>
  error?.response?.data?.message ||
  error.message ||
  "No se pudo cargar la actividad de la cuenta.";

export default function HistorialActividad({ darkMode = false }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      setRegistros(await obtenerActividad());
    } catch (requestError) {
      setError(mensajeDeError(requestError));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    obtenerActividad()
      .then((actividad) => {
        if (vigente) setRegistros(actividad);
      })
      .catch((requestError) => {
        if (vigente) setError(mensajeDeError(requestError));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, []);

  const superficie = darkMode
    ? "border-slate-800 bg-slate-900 text-slate-100"
    : "border-gray-200 bg-white text-slate-800";
  const textoSecundario = darkMode ? "text-slate-400" : "text-gray-500";
  const divisor = darkMode ? "divide-slate-800" : "divide-gray-100";

  return (
    <section className={`rounded-3xl border px-6 py-6 transition-colors ${superficie}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className={`rounded-2xl p-2.5 ${darkMode ? "bg-slate-800 text-rose-300" : "bg-rose-50 text-rose-800"}`}>
            <History size={20} strokeWidth={1.6} />
          </span>
          <div className="leading-snug">
            <p className="text-xs font-semibold">Actividad reciente</p>
            <p className={`text-[10.5px] ${textoSecundario}`}>
              Avisos registrados por el sistema en tu cuenta
            </p>
          </div>
        </div>
        {!cargando && !error && (
          <button
            type="button"
            onClick={() => void cargar()}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-black/5 ${
              darkMode ? "border-slate-700" : "border-gray-200"
            }`}
          >
            <RefreshCw size={13} />
            Actualizar
          </button>
        )}
      </div>

      {cargando ? (
        <div role="status" className={`flex items-center justify-center gap-2 py-12 text-xs ${textoSecundario}`}>
          <RefreshCw size={15} className="animate-spin" />
          Cargando actividad...
        </div>
      ) : error ? (
        <div role="alert" className={`mt-6 flex flex-col items-center gap-3 rounded-2xl bg-rose-500/10 px-4 py-8 text-center text-xs ${darkMode ? "text-rose-300" : "text-rose-700"}`}>
          <AlertCircle size={20} />
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void cargar()}
            className="inline-flex items-center gap-2 rounded-lg border border-current px-3 py-2 font-semibold"
          >
            <RefreshCw size={13} />
            Reintentar
          </button>
        </div>
      ) : registros.length === 0 ? (
        <div className={`flex flex-col items-center gap-2 py-12 text-center text-xs ${textoSecundario}`}>
          <Bell size={22} />
          <p>No hay actividad registrada todavía.</p>
        </div>
      ) : (
        <ul className={`mt-6 divide-y ${divisor}`}>
          {registros.map((registro) => {
            const Icon = iconos[registro.categoria] ?? Bell;
            return (
              <li key={registro.id} className="flex flex-wrap items-center gap-4 py-4">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  darkMode ? "bg-slate-800 text-slate-200" : "bg-gray-100 text-gray-700"
                }`}>
                  <Icon size={16} strokeWidth={1.8} />
                </span>
                <div className="min-w-0 flex-1 text-xs leading-snug">
                  <p className="font-semibold">{registro.titulo || "Notificación"}</p>
                  <p className={textoSecundario}>{registro.detalle || "Sin detalle adicional"}</p>
                </div>
                <span className={`shrink-0 text-[11px] ${textoSecundario}`}>
                  {fechaLegible(registro.created_at)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

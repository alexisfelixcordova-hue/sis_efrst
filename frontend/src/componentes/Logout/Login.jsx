import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  X,
  CheckCircle2,
} from "lucide-react";
import fotoLogin from "../../assets/portada-login.webp";
import LogoInstituto from "../../assets/LogoInstituto-login.webp";
import api from "../../api/axios";

const DURACION_TOAST = 5000;
const PALABRAS = ["Aprender", "Practicar", "Crecer"];
const TITULO = "Experiencias formativas en situaciones reales de trabajo";
const RESALTADAS = [3, 4]; // "situaciones reales"
const BIENVENIDA = "Te damos la bienvenida";

/* Todas las animaciones viven aquí: no hace falta tocar tailwind.config */
const ESTILOS = `
.lg-cover{--mx:50%;--my:40%;--px:0;--py:0}

@keyframes lg-kenburns{from{transform:scale(1.04)}to{transform:scale(1.14) translate(-1.2%,-.8%)}}
@keyframes lg-rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes lg-word{from{opacity:0;transform:translateY(.7em) rotateX(-70deg);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
@keyframes lg-gradient{to{background-position:150% 0}}
@keyframes lg-draw{to{stroke-dashoffset:0}}
@keyframes lg-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes lg-caret{0%,45%{opacity:1}55%,100%{opacity:0}}
@keyframes lg-corner{from{opacity:0;transform:translate(var(--cx),var(--cy))}to{opacity:1;transform:none}}
@keyframes lg-wipe{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes lg-shake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}
@keyframes lg-toast{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
@keyframes lg-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes lg-load{0%{transform:translateX(-100%)}100%{transform:translateX(330%)}}
@keyframes lg-rot{to{transform:rotate(360deg)}}
@keyframes lg-dash{0%{stroke-dasharray:1,150;stroke-dashoffset:0}50%{stroke-dasharray:90,150;stroke-dashoffset:-35}100%{stroke-dasharray:90,150;stroke-dashoffset:-124}}

.lg-rise{animation:lg-rise .7s cubic-bezier(.2,.8,.2,1) both}
.lg-word{display:inline-block;animation:lg-word .8s cubic-bezier(.2,.8,.2,1) both;transform-origin:50% 100%}
.lg-text-grad{background:linear-gradient(90deg,#bae6fd,#fff,#a5b4fc,#bae6fd);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:lg-gradient 6s linear infinite}
.lg-caret{animation:lg-caret 1s steps(1) infinite}
.lg-corner{animation:lg-corner .9s cubic-bezier(.2,.8,.2,1) both}
.lg-wipe{animation:lg-wipe 1.3s cubic-bezier(.7,0,.2,1) both}

/* ===== Campos: relleno suave, icono en recuadro, etiqueta flotante ===== */
.lg-field{position:relative;overflow:hidden;border:1px solid #dbe3ec;border-radius:1rem;background:#f8fafc;transition:background-color .25s ease,border-color .25s ease,box-shadow .25s ease}
.lg-field:hover{border-color:#cbd5e1;background:#f1f5f9}
.lg-field:focus-within{border-color:#7c9fe0;background:#fff;box-shadow:0 0 0 3px rgba(37,99,235,.1),0 12px 26px -14px rgba(29,78,216,.42)}
.lg-field label{position:absolute;left:3.75rem;top:50%;transform:translateY(-50%);font-size:.9375rem;color:#64748b;pointer-events:none;transition:all .2s ease}
.lg-field input:focus ~ label,
.lg-field input:not(:placeholder-shown) ~ label,
.lg-field input:-webkit-autofill ~ label{top:.85rem;font-size:.6875rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase}
.lg-field input:focus ~ label{color:#315b9d}
.lg-field input::placeholder{color:transparent;transition:color .2s ease}
.lg-field input:focus::placeholder{color:#cbd5e1}
.lg-field .lg-ico{transition:background-color .25s ease,color .25s ease}
.lg-field:focus-within .lg-ico{background:#edf3ff;color:#315b9d}
.lg-field .lg-line{position:absolute;left:0;right:0;bottom:0;height:2px;background:#1d4ed8;transform:scaleX(0);transform-origin:left;transition:transform .45s cubic-bezier(.2,.8,.2,1),background-color .2s}
.lg-field:focus-within .lg-line{transform:scaleX(1)}
.lg-field input:-webkit-autofill,
.lg-field input:-webkit-autofill:hover,
.lg-field input:-webkit-autofill:focus{-webkit-box-shadow:0 0 0 1000px #f1f5f9 inset;box-shadow:0 0 0 1000px #f1f5f9 inset;-webkit-text-fill-color:#0f172a;caret-color:#0f172a}
.lg-field:focus-within input:-webkit-autofill{-webkit-box-shadow:0 0 0 1000px #fff inset;box-shadow:0 0 0 1000px #fff inset}
.lg-field.lg-err{border-color:#fda4af;background:#fff1f2;box-shadow:0 0 0 2px rgba(225,29,72,.08)}
.lg-field.lg-err .lg-line{background:#e11d48;transform:scaleX(1)}
.lg-field.lg-err label,.lg-field.lg-err .lg-ico{color:#e11d48}
.lg-field.lg-err input:-webkit-autofill{-webkit-box-shadow:0 0 0 1000px #fff1f2 inset;box-shadow:0 0 0 1000px #fff1f2 inset}
.lg-form-pane{scrollbar-width:none}
.lg-form-pane::-webkit-scrollbar{display:none}

@media (prefers-reduced-motion:reduce){
  .lg-root *{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important}
}
`;

/* Escribe un texto una vez, letra por letra */
function useMaquina(texto, activo, retraso = 400, velocidad = 55) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!activo) {
      setN(0);
      return undefined;
    }
    let t;
    const paso = (k) => {
      setN(k);
      if (k < texto.length) t = setTimeout(() => paso(k + 1), velocidad);
    };
    t = setTimeout(() => paso(1), retraso);
    return () => clearTimeout(t);
  }, [activo, texto, retraso, velocidad]);
  return texto.slice(0, n);
}

/* Escribe y borra una lista de palabras en bucle */
function useEscritura(palabras, activo, inicio = 0) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [borrando, setBorrando] = useState(false);
  const [listo, setListo] = useState(inicio === 0);

  useEffect(() => {
    if (inicio === 0) return undefined;
    const t = setTimeout(() => setListo(true), inicio);
    return () => clearTimeout(t);
  }, [inicio]);

  useEffect(() => {
    if (!activo || !listo) return undefined;
    const actual = palabras[i];
    let t;
    if (!borrando && n < actual.length) t = setTimeout(() => setN(n + 1), 95);
    else if (!borrando) t = setTimeout(() => setBorrando(true), 1500);
    else if (n > 0) t = setTimeout(() => setN(n - 1), 50);
    else
      t = setTimeout(() => {
        setBorrando(false);
        setI((i + 1) % palabras.length);
      }, 280);
    return () => clearTimeout(t);
  }, [n, borrando, i, activo, listo, palabras]);

  return palabras[i].slice(0, n);
}

export default function Login({ foto = fotoLogin, onLogin, onExito }) {
  const parametrosIniciales = new URLSearchParams(window.location.search);
  const tokenInicial = parametrosIniciales.get("token") || "";
  const [abierto, setAbierto] = useState(Boolean(tokenInicial));
  const [modo, setModo] = useState(tokenInicial ? "reset" : "login");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [correoRecuperacion, setCorreoRecuperacion] = useState(parametrosIniciales.get("correo") || "");
  const [tokenRestablecimiento, setTokenRestablecimiento] = useState(tokenInicial);
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [confirmacionPassword, setConfirmacionPassword] = useState("");
  const [ver, setVer] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [fase, setFase] = useState("idle"); // idle | cargando | exito
  const [toast, setToast] = useState(null);
  const [sacudir, setSacudir] = useState(false);
  const [conError, setConError] = useState(false);
  const coverRef = useRef(null);

  const palabraEscrita = useEscritura(PALABRAS, !abierto, 1800);
  const bienvenidaEscrita = useMaquina(BIENVENIDA, abierto, 450, 55);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), DURACION_TOAST);
    return () => clearTimeout(timer);
  }, [toast]);

  const abrirLogin = () => setAbierto(true);

  // Parallax + foco de luz que sigue al mouse
  const moverMouse = (e) => {
    const el = coverRef.current;
    if (!el || abierto) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--px", ((x - 0.5) * 2).toFixed(3));
    el.style.setProperty("--py", ((y - 0.5) * 2).toFixed(3));
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (cargando) return;
    setToast(null);
    setConError(false);
    setCargando(true);
    setFase("cargando");

    try {
      let dataLogin;
      if (onLogin) {
        dataLogin = await onLogin({ correo, password });
      } else {
        const response = await api.post("/login", { correo, password });
        dataLogin = response.data;
        const token = dataLogin?.access_token;

        if (token) {
          sessionStorage.setItem("token", token);
          sessionStorage.setItem("access_token", token);
        }
      }

      // Confirmación visual breve antes de entrar al sistema
      setFase("exito");
      await new Promise((r) => setTimeout(r, 750));

      if (onExito) await onExito(dataLogin);
    } catch (err) {
      setFase("idle");
      setConError(true);
      setToast({
        id: Date.now(),
        mensaje:
          err?.response?.data?.message ||
          err?.message ||
          "Correo o contraseña incorrectos.",
      });
      setSacudir(true);
      setTimeout(() => setSacudir(false), 650);
    } finally {
      setCargando(false);
      setFase((f) => (f === "exito" ? "idle" : f));
    }
  };

  const solicitarEnlace = async (e) => {
    e.preventDefault();
    if (cargando) return;
    setCargando(true);
    setToast(null);

    try {
      await api.post("/password/forgot", { correo: correoRecuperacion });
      setModo("login");
      setCorreo(correoRecuperacion);
      setToast({
        id: Date.now(),
        tipo: "success",
        mensaje: "Si existe una cuenta con ese correo, recibirás instrucciones para restablecer la contraseña.",
      });
    } catch (err) {
      setToast({
        id: Date.now(),
        mensaje: err?.response?.data?.message || "No se pudo solicitar el enlace. Inténtalo más tarde.",
      });
    } finally {
      setCargando(false);
    }
  };

  const restablecerPassword = async (e) => {
    e.preventDefault();
    if (cargando) return;
    setCargando(true);
    setToast(null);

    try {
      const response = await api.post("/password/reset", {
        correo: correoRecuperacion,
        token: tokenRestablecimiento,
        password: nuevaPassword,
        password_confirmation: confirmacionPassword,
      });
      setModo("login");
      setCorreo(correoRecuperacion);
      setPassword("");
      setNuevaPassword("");
      setConfirmacionPassword("");
      setTokenRestablecimiento("");
      window.history.replaceState({}, "", window.location.pathname);
      setToast({
        id: Date.now(),
        tipo: "success",
        mensaje: response.data?.message || "Contraseña restablecida. Ya puedes iniciar sesión.",
      });
    } catch (err) {
      setToast({
        id: Date.now(),
        mensaje: err?.response?.data?.message || "No se pudo restablecer la contraseña.",
      });
    } finally {
      setCargando(false);
    }
  };

  const handleCoverKeyDown = (e) => {
    if (!abierto && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      abrirLogin();
    }
  };

  // Retraso escalonado para los elementos del formulario
  const entrada = (ms) => (abierto ? { animationDelay: `${ms}ms` } : undefined);
  const claseEntrada = abierto ? "lg-rise" : "";

  const enMorph = fase !== "idle";

  return (
    <main className="lg-root relative min-h-[100svh] w-full overflow-hidden bg-white font-['Plus_Jakarta_Sans',Inter,system-ui,sans-serif] text-slate-900">
      <style>{ESTILOS}</style>

      {/* ================= TOAST DE ERROR ================= */}
      {toast && (
        <div
          key={toast.id}
          role="alert"
          aria-live="assertive"
          style={{ animation: "lg-toast .4s cubic-bezier(.2,.8,.2,1) both" }}
          className="fixed right-4 top-4 z-[80] w-[min(25rem,calc(100vw-2rem))] overflow-hidden rounded-xl bg-white shadow-2xl shadow-slate-950/25"
        >
          <div className={`flex items-start gap-3 border-l-4 p-4 ${toast.tipo === "success" ? "border-emerald-500" : "border-rose-500"}`}>
            {toast.tipo === "success" ? (
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-600" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900">
                {toast.tipo === "success" ? "Listo" : "No se pudo completar la solicitud"}
              </p>
              <p className="mt-1 break-words text-sm leading-5 text-slate-600">{toast.mensaje}</p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Cerrar mensaje"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={16} />
            </button>
          </div>
          <div
            className="h-0.5 origin-left bg-rose-500"
            style={{ animation: `lg-bar ${DURACION_TOAST}ms linear forwards` }}
          />
        </div>
      )}

      {/* ================= PORTADA ================= */}
      <div
        ref={coverRef}
        onMouseMove={moverMouse}
        onClick={() => !abierto && abrirLogin()}
        onKeyDown={handleCoverKeyDown}
        role={abierto ? undefined : "button"}
        tabIndex={abierto ? -1 : 0}
        aria-label={abierto ? undefined : "Abrir el acceso al sistema"}
        className={`lg-cover absolute inset-0 z-20 w-full overflow-hidden transition-all duration-700 ease-[cubic-bezier(.7,0,.2,1)] ${
          abierto
            ? "-translate-y-full sm:translate-y-0 sm:w-[50.7%]"
            : "translate-y-0 cursor-pointer"
        }`}
      >
        {/* Parte "azul": empieza en blanco y se completa de arriba hacia abajo */}
        <div className="lg-wipe absolute inset-0 overflow-hidden bg-slate-900">
          {/* Foto con parallax + zoom lento */}
          <div
            className="absolute -inset-6"
            style={{
              transform: "translate3d(calc(var(--px) * -14px), calc(var(--py) * -10px), 0)",
              transition: "transform .3s ease-out",
            }}
          >
            <img
              src={foto}
              alt="Estudiante realizando prácticas en un taller de informática"
              className="h-full w-full object-cover object-center"
              style={{ animation: "lg-kenburns 24s ease-in-out infinite alternate" }}
              loading="eager"
              fetchPriority="high"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/70 via-blue-950/40 to-slate-950/80" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(56,189,248,0.16),transparent_60%)]" />

          {/* Malla muy sutil */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.9) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.9) 1px,transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(ellipse at 50% 50%, black 25%, transparent 75%)",
              WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, black 25%, transparent 75%)",
            }}
          />

          {/* Foco de luz que sigue al mouse */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(480px circle at var(--mx) var(--my), rgba(255,255,255,.13), transparent 60%)",
            }}
          />
        </div>

        {/* Marcas de encuadre en las esquinas */}
        {[
          ["left-6 top-6 border-l border-t", "-18px", "-18px"],
          ["right-6 top-6 border-r border-t", "18px", "-18px"],
          ["bottom-6 left-6 border-b border-l", "-18px", "18px"],
          ["bottom-6 right-6 border-b border-r", "18px", "18px"],
        ].map(([pos, cx, cy], i) => (
          <span
            key={i}
            className={`lg-corner pointer-events-none absolute h-8 w-8 border-white/40 ${pos}`}
            style={{ "--cx": cx, "--cy": cy, animationDelay: `${1300 + i * 120}ms` }}
          />
        ))}

        {/* Contenido */}
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center px-6 py-10 text-center text-white transition-opacity duration-300 sm:px-10 ${
            abierto ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div
            className="lg-rise flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-5 shadow-lg shadow-slate-950/20 backdrop-blur-md"
            style={{ animationDelay: "800ms" }}
          >
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white/90">
              <img src={LogoInstituto} alt="" className="h-8 w-8 object-contain" />
            </span>
            <div className="text-left leading-tight">
              <p className="text-xs font-bold uppercase tracking-[0.18em]">Portal EFSRT</p>
              <p className="mt-0.5 text-[11px] text-white/75">IESTP Andrés Avelino Cáceres</p>
            </div>
          </div>

          <h1
            key={abierto ? "a" : "b"}
            className="mt-10 flex max-w-3xl flex-wrap justify-center gap-x-[0.28em] text-3xl font-extrabold leading-[1.1] tracking-tight [perspective:600px] sm:text-5xl lg:text-6xl"
          >
            {TITULO.split(" ").map((w, i) => {
              const resaltada = RESALTADAS.includes(i);
              const retraso = 800 + i * 90;
              return (
                <span
                  key={i}
                  className={`lg-word relative ${resaltada ? "lg-text-grad" : ""}`}
                  style={{ animationDelay: `${retraso}ms` }}
                >
                  {w}
                  {resaltada && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 100 8"
                      preserveAspectRatio="none"
                      className="absolute -bottom-1 left-0 h-2 w-full overflow-visible"
                    >
                      <path
                        d="M1 5 Q 26 1 50 4 T 99 3"
                        fill="none"
                        stroke="#7dd3fc"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        pathLength="1"
                        strokeDasharray="1"
                        strokeDashoffset="1"
                        style={{ animation: `lg-draw .8s ease-out ${retraso + 650}ms forwards` }}
                      />
                    </svg>
                  )}
                </span>
              );
            })}
          </h1>

          {/* Palabra que se escribe y se borra */}
          <div className="lg-rise mt-9 flex flex-col items-center" style={{ animationDelay: "1700ms" }}>
            <span
              className="mb-4 block h-px w-14 origin-center bg-white/50"
              style={{ animation: "lg-grow .8s cubic-bezier(.2,.8,.2,1) 1.8s both" }}
            />
            <p className="h-6 text-sm font-semibold uppercase tracking-[0.3em] text-sky-100">
              {palabraEscrita}
              <span className="lg-caret ml-1 inline-block h-4 w-px translate-y-0.5 bg-sky-100" />
            </p>
          </div>

          <span
            className="lg-rise mt-10 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-blue-800 shadow-xl shadow-blue-950/30 transition-colors duration-200 hover:bg-sky-50"
            style={{ animationDelay: "1900ms" }}
          >
            Ingresar al sistema
            <ArrowRight size={17} />
          </span>
        </div>
      </div>

      {/* ================= FORMULARIO ================= */}
      <section
        aria-label="Formulario de inicio de sesión"
        aria-hidden={!abierto}
        inert={!abierto}
        className={`lg-form-pane absolute inset-0 z-10 flex min-h-[100svh] w-full flex-col overflow-x-hidden overflow-y-auto bg-slate-50 transition-all duration-700 sm:left-auto sm:right-0 sm:w-[49.3%] ${
          abierto
            ? "translate-x-0 opacity-100"
            : "pointer-events-none translate-x-8 opacity-0"
        }`}
      >
        {/* Barra de progreso superior mientras se valida */}
        <div
          className={`absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden bg-blue-100 transition-opacity duration-300 ${
            fase === "cargando" ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            className="h-full w-1/3 bg-blue-700"
            style={{ animation: "lg-load 1.1s ease-in-out infinite" }}
          />
        </div>

        {/* Fondo: marca de agua del logo + puntos sutiles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage: "radial-gradient(rgba(30,64,175,.10) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
              maskImage: "radial-gradient(ellipse at 100% 100%, black 0%, transparent 65%)",
              WebkitMaskImage: "radial-gradient(ellipse at 100% 100%, black 0%, transparent 65%)",
            }}
          />
          <img
            src={LogoInstituto}
            alt=""
            className="absolute -bottom-20 -right-20 w-[26rem] max-w-none opacity-[0.045] grayscale"
          />
        </div>

        <div className="relative flex min-h-[100svh] flex-1 flex-col items-center justify-center px-7 py-3 sm:px-10 sm:py-4 lg:px-14">
          <div className="w-full max-w-[32rem]">
            <header
              className={`${claseEntrada} flex items-center justify-between gap-4`}
              style={entrada(0)}
            >
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src={LogoInstituto}
                  alt="Instituto de Educación Superior Tecnológico Público Andrés Avelino Cáceres"
                  className="h-14 w-14 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold leading-tight tracking-tight text-slate-900">
                    IESTP ANDRÉS AVELINO CÁCERES
                  </p>
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
                    Portal institucional EFSRT
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                aria-label="Ver portada"
                title="Ver portada"
                className="group grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-blue-700"
              >
                <ArrowRight size={17} className="rotate-180 transition group-hover:-translate-x-0.5" />
              </button>
            </header>

            {/* Título que se escribe */}
            <div className="mt-8">
              <h2 className="relative text-[1.85rem] font-extrabold leading-tight tracking-tight text-slate-950 sm:text-[2rem]">
                <span className="invisible block" aria-hidden="true">
                  {BIENVENIDA}
                </span>
                <span className="absolute inset-0" aria-label={BIENVENIDA}>
                  {bienvenidaEscrita}
                  {bienvenidaEscrita.length < BIENVENIDA.length && (
                    <span className="lg-caret ml-0.5 inline-block h-7 w-0.5 translate-y-1 bg-blue-700" />
                  )}
                </span>
              </h2>
              <span
                className="mt-3 block h-1 w-12 origin-left rounded-full bg-blue-700"
                style={
                  abierto
                    ? { animation: "lg-grow .6s cubic-bezier(.2,.8,.2,1) 1.45s both" }
                    : { transform: "scaleX(0)" }
                }
              />
              <p
                className={`${claseEntrada} mt-4 text-[15px] leading-6 text-slate-600`}
                style={entrada(250)}
              >
                {modo === "login"
                  ? "Ingresa con tus credenciales institucionales para continuar."
                  : modo === "forgot"
                  ? "Te enviaremos un enlace al correo real registrado en tu cuenta."
                  : "Ingresa y confirma tu nueva contraseña para recuperar el acceso."}
              </p>
            </div>

            <div
              className="mt-7"
              style={sacudir ? { animation: "lg-shake .6s cubic-bezier(.36,.07,.19,.97) both" } : undefined}
            >
              {modo === "login" && (
              <form onSubmit={enviar} className="space-y-4">
                {/* Correo */}
                <div className={claseEntrada} style={entrada(300)}>
                  <div className={`lg-field ${conError ? "lg-err" : ""}`}>
                    <span className="lg-ico pointer-events-none absolute left-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl bg-white text-slate-400 shadow-sm">
                      <UserRound size={18} />
                    </span>
                    <input
                      id="lg-correo"
                      type="email"
                      required
                      aria-invalid={conError}
                      autoFocus={abierto}
                      value={correo}
                      onChange={(e) => {
                        setCorreo(e.target.value);
                        if (conError) setConError(false);
                      }}
                      placeholder="usuario@instituto.edu.pe"
                      autoComplete="username"
                      className="h-[4.25rem] w-full bg-transparent pb-0.5 pl-[3.75rem] pr-5 pt-6 text-[15px] font-medium text-slate-900 outline-none"
                    />
                    <label htmlFor="lg-correo">Correo institucional</label>
                    <span className="lg-line" />
                  </div>
                </div>

                {/* Contraseña */}
                <div className={claseEntrada} style={entrada(400)}>
                  <div className={`lg-field ${conError ? "lg-err" : ""}`}>
                    <span className="lg-ico pointer-events-none absolute left-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl bg-white text-slate-400 shadow-sm">
                      <LockKeyhole size={18} />
                    </span>
                    <input
                      id="lg-pass"
                      type={ver ? "text" : "password"}
                      required
                      aria-invalid={conError}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (conError) setConError(false);
                      }}
                      placeholder="Ingresa tu contraseña"
                      autoComplete="current-password"
                      className="h-[4.25rem] w-full bg-transparent pb-0.5 pl-[3.75rem] pr-14 pt-6 text-[15px] font-medium text-slate-900 outline-none"
                    />
                    <label htmlFor="lg-pass">Contraseña</label>
                    <button
                      type="button"
                      onClick={() => setVer((visible) => !visible)}
                      aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"}
                      className="absolute right-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-slate-400 transition hover:bg-slate-200/60 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
                    >
                      {ver ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                    <span className="lg-line" />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setCorreoRecuperacion(correo);
                      setModo("forgot");
                      setToast(null);
                    }}
                    className="text-xs font-semibold text-blue-700 transition hover:text-blue-900"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                {/* Botón: se contrae en círculo al enviar y confirma con un check */}
                <div className={`${claseEntrada} flex justify-center pt-3`} style={entrada(500)}>
                  <button
                    type="submit"
                    disabled={cargando}
                    aria-label={
                      fase === "cargando"
                        ? "Validando credenciales"
                        : fase === "exito"
                        ? "Acceso correcto"
                        : "Ingresar al sistema"
                    }
                    style={{
                      width: enMorph ? "3.75rem" : "100%",
                      borderRadius: enMorph ? "9999px" : "0.875rem",
                      transition:
                        "width .5s cubic-bezier(.7,0,.2,1), border-radius .5s cubic-bezier(.7,0,.2,1), background-color .3s ease, transform .15s ease",
                    }}
                    className={`group relative flex h-[3.75rem] items-center justify-center overflow-hidden text-sm font-bold text-white shadow-lg shadow-blue-900/25 focus:outline-none focus:ring-4 focus:ring-blue-500/25 active:scale-[.98] disabled:cursor-default ${
                      fase === "exito" ? "bg-emerald-600" : "bg-blue-700 hover:bg-blue-800"
                    }`}
                  >
                    {/* Texto */}
                    <span
                      className="absolute inset-0 flex items-center justify-center gap-2 whitespace-nowrap transition-opacity duration-200"
                      style={{ opacity: enMorph ? 0 : 1 }}
                    >
                      Ingresar al sistema
                      <ArrowRight
                        size={17}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </span>

                    {/* Cargando: arco que crece y se encoge mientras gira */}
                    <svg
                      viewBox="0 0 50 50"
                      fill="none"
                      className="absolute h-7 w-7 transition-opacity duration-200"
                      style={{
                        opacity: fase === "cargando" ? 1 : 0,
                        animation: "lg-rot 1.4s linear infinite",
                      }}
                      aria-hidden="true"
                    >
                      <circle cx="25" cy="25" r="20" stroke="rgba(255,255,255,.25)" strokeWidth="4.5" />
                      <circle
                        cx="25"
                        cy="25"
                        r="20"
                        stroke="#fff"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        style={{ animation: "lg-dash 1.5s ease-in-out infinite" }}
                      />
                    </svg>

                    {/* Éxito */}
                    <svg viewBox="0 0 24 24" fill="none" className="absolute h-7 w-7" aria-hidden="true">
                      {fase === "exito" && (
                        <path
                          d="M5 12.5l4.5 4.5L19 7.5"
                          stroke="#fff"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          pathLength="1"
                          strokeDasharray="1"
                          strokeDashoffset="1"
                          style={{ animation: "lg-draw .45s ease-out .2s forwards" }}
                        />
                      )}
                    </svg>
                  </button>
                </div>
              </form>
              )}

              {modo === "forgot" && (
                <form onSubmit={solicitarEnlace} className="space-y-4">
                  <label className="block space-y-2 text-sm font-semibold text-slate-700">
                    Correo real de la cuenta
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={correoRecuperacion}
                      onChange={(e) => setCorreoRecuperacion(e.target.value)}
                      placeholder="nombre@dominio.com"
                      className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-normal text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={cargando}
                    className="h-12 w-full rounded-xl bg-blue-700 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
                  >
                    {cargando ? "Enviando..." : "Enviar enlace de recuperación"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setModo("login")}
                    className="w-full py-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
                  >
                    Volver al inicio de sesión
                  </button>
                </form>
              )}

              {modo === "reset" && (
                <form onSubmit={restablecerPassword} className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Crea una nueva contraseña para <strong>{correoRecuperacion}</strong>.
                  </p>
                  <label className="block space-y-2 text-sm font-semibold text-slate-700">
                    Nueva contraseña
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={nuevaPassword}
                      onChange={(e) => setNuevaPassword(e.target.value)}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-normal text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </label>
                  <label className="block space-y-2 text-sm font-semibold text-slate-700">
                    Confirmar contraseña
                    <input
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmacionPassword}
                      onChange={(e) => setConfirmacionPassword(e.target.value)}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-normal text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={cargando}
                    className="h-12 w-full rounded-xl bg-blue-700 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
                  >
                    {cargando ? "Restableciendo..." : "Guardar nueva contraseña"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setModo("forgot")}
                    className="w-full py-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
                  >
                    Solicitar otro enlace
                  </button>
                </form>
              )}
            </div>

            <p
              className={`${claseEntrada} mt-6 text-xs leading-5 text-slate-500`}
              style={entrada(650)}
            >
              {modo === "login"
                ? "La sesión se cerrará automáticamente al volver a abrir el sistema. Si no puedes ingresar, recupera tu contraseña con el correo real asociado a tu cuenta."
                : modo === "forgot"
                ? "El enlace solo puede enviarse a una dirección real asociada a la cuenta."
                : "El enlace de recuperación es temporal y solo puede utilizarse una vez."}
            </p>

            <p
              className={`${claseEntrada} mt-4 text-xs leading-5 text-slate-400`}
              style={entrada(750)}
            >
              Tus datos se utilizan únicamente para acceder a las herramientas institucionales.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
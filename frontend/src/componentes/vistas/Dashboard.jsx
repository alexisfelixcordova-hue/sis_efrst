import { useEffect, useState, useMemo, useRef, useCallback } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
} from 'recharts'
import api, { getCachedData } from '../../api/axios'
import { normalizarNombreModulo } from '../../utils/moduloSistema'

/* ---------- Iconos ---------- */
const Icon = ({ d, className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    {d}
  </svg>
)
const SearchIcon = () => (
  <Icon d={<><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>} />
)
const SortIcon = () => <Icon d={<path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3" />} />
const FilterIcon = () => <Icon d={<path d="M3 5h18l-7 8v6l-4 2v-8L3 5z" />} />
const StudentsIcon = () => (
  <Icon className="h-5 w-5" d={<><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>} />
)
const ReviewsIcon = () => (
  <Icon className="h-5 w-5" d={<><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M9 4V3h6v1M8 12l2.5 2.5L16 9" /></>} />
)
const HoursIcon = () => (
  <Icon className="h-5 w-5" d={<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>} />
)
const AdvisorsIcon = () => (
  <Icon className="h-5 w-5" d={<><path d="m22 10-10-5-10 5 10 5 10-5Z" /><path d="M6 12v5c3.5 3 8.5 3 12 0v-5M22 10v6" /></>} />
)

const estadoStyle = {
  Aprobado: 'bg-[#e6f7ee] text-[#16a34a]',
  APROBADO: 'bg-[#e6f7ee] text-[#16a34a]',
  'En Progreso': 'bg-[#eff6ff] text-[#3b82f6]',
  'EN PROGRESO': 'bg-[#eff6ff] text-[#3b82f6]',
  Observado: 'bg-[#fde8ea] text-[#ef4444]',
  OBSERVADO: 'bg-[#fde8ea] text-[#ef4444]',
}

/* ---------- Persistencia en localStorage (sin recargas entre secciones) ---------- */
const LS_KEYS = {
  resumen: 'dashboard_efsrt_resumen_v2',
  docentes: 'dashboard_efsrt_docentes_v1',
  expedientes: 'dashboard_efsrt_expedientes_v1',
  alumnos: 'dashboard_efsrt_alumnos_v1',
  alumnosRecientes: 'efsrt_alumnos_recientes_v1',
  rolUsuario: 'dashboard_efsrt_rol_usuario_v1',
}

const MENSAJES_BIENVENIDA = [
  { saludo: 'Buenos días', mensaje: 'Gestión y control de prácticas preprofesionales EFSRT.', cara: ';)' },
  { saludo: '¡Hola de nuevo', mensaje: 'Tu seguimiento ayuda a mantener las prácticas en marcha.', cara: ':0' },
  { saludo: '¡Qué gusto verte', mensaje: 'Cada avance impulsa nuevas oportunidades para los estudiantes.', cara: ':D' },
  { saludo: '¡Vamos con todo', mensaje: 'Un paso más hacia una gestión EFSRT organizada.', cara: ';(' },
]

const leerLocal = (key) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const guardarLocal = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignorar cuota o restricciones de almacenamiento */
  }
}

const urlFotoPublica = (valor) => {
  const foto = String(valor || '').trim()
  if (!foto) return ''
  if (/^(https?:|data:|blob:)/i.test(foto)) return foto
  const origen = String(api.defaults.baseURL || '').replace(/\/api\/?$/, '')
  return `${origen}/${foto.replace(/^\/+/, '')}`
}

/* ---------- Resolución del rol del usuario que accede ---------- */
const formatearRol = (valor) => {
  if (!valor) return ''
  if (Array.isArray(valor)) {
    const primero = valor[0]
    if (!primero) return ''
    valor = typeof primero === 'string'
      ? primero
      : (primero.nombre || primero.name || primero.rol || primero.role || '')
  }
  if (typeof valor === 'object') {
    valor = valor.nombre || valor.name || valor.rol || valor.role || valor.descripcion || ''
  }
  const limpio = String(valor).trim()
  if (!limpio) return ''

  const mapa = {
    admin: 'Administrador',
    administrador: 'Administrador',
    superadmin: 'Super Administrador',
    docente: 'Docente',
    asesor: 'Asesor EFSRT',
    coordinador: 'Coordinador',
    estudiante: 'Estudiante',
    alumno: 'Alumno',
    secretaria: 'Secretaría Académica',
  }
  const clave = limpio.toLowerCase()
  if (mapa[clave]) return mapa[clave]

  return limpio
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

const extraerRolDeObjeto = (obj) => {
  if (!obj || typeof obj !== 'object') return ''
  const objetivo = obj.user && typeof obj.user === 'object'
    ? obj.user
    : (obj.usuario && typeof obj.usuario === 'object' ? obj.usuario : obj)

  const candidatos = [
    objetivo.rol,
    objetivo.role,
    objetivo.tipo_usuario,
    objetivo.perfil,
    objetivo.cargo,
    objetivo.roles,
    obj.rol,
    obj.role,
    obj.tipo_usuario,
    obj.roles,
  ]

  for (const c of candidatos) {
    const rolFormateado = formatearRol(c)
    if (rolFormateado) return rolFormateado
  }
  return ''
}

const obtenerRolActual = (apiPayload) => {
  const desdeApi = extraerRolDeObjeto(apiPayload)
  if (desdeApi) {
    guardarLocal(LS_KEYS.rolUsuario, desdeApi)
    return desdeApi
  }

  const keysUsuario = [
    'user',
    'usuario',
    'auth_user',
    'perfil',
    'sesion',
    'rol',
    'role',
    'tipo_usuario',
    'user_role',
  ]
  for (const k of keysUsuario) {
    try {
      const raw = localStorage.getItem(k)
      if (!raw) continue
      try {
        const parsed = JSON.parse(raw)
        const rolObj = extraerRolDeObjeto(parsed) || formatearRol(parsed)
        if (rolObj) {
          guardarLocal(LS_KEYS.rolUsuario, rolObj)
          return rolObj
        }
      } catch {
        const rolTexto = formatearRol(raw)
        if (rolTexto) {
          guardarLocal(LS_KEYS.rolUsuario, rolTexto)
          return rolTexto
        }
      }
    } catch {
      /* ignorar error */
    }
  }

  const guardado = leerLocal(LS_KEYS.rolUsuario)
  if (typeof guardado === 'string' && guardado.trim()) return guardado.trim()

  return 'Usuario'
}

/* ---------- Helpers para extraer listas y campos de respuestas Laravel ---------- */
const extraerLista = (data) => {
  if (Array.isArray(data)) return data
  if (!data || typeof data !== 'object') return []
  if (Array.isArray(data.items)) return data.items
  if (Array.isArray(data.data)) return data.data
  if (Array.isArray(data.expedientes)) return data.expedientes
  if (Array.isArray(data.docentes)) return data.docentes
  if (Array.isArray(data.estudiantes)) return data.estudiantes
  if (Array.isArray(data.alumnos)) return data.alumnos
  if (data.data && Array.isArray(data.data.data)) return data.data.data
  return []
}

const normalizarDocente = (d = {}) => {
  const nombre =
    d.name ||
    d.nombre ||
    [d.nombres, d.apellidos].filter(Boolean).join(' ') ||
    d.usuario?.name ||
    'Docente'
  const rol =
    d.role ||
    d.especialidad ||
    d.cargo ||
    d.modulo ||
    d.modulo_nombre ||
    'Asesor EFSRT'
  const estado = d.status || d.estado || (d.activo === false ? 'En Revisión' : 'Activo')
  const rawImg = d.img || d.foto_perfil || d.usuario?.foto_perfil || d.foto_url || d.foto || d.avatar || ''
  const foto = urlFotoPublica(rawImg)
  const img =
    foto && !foto.includes('pravatar')
      ? foto
      : `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=e8f0ff&color=2f6bff`

  return {
    id: d.id ?? d.docente_id ?? nombre,
    name: nombre,
    role: rol,
    status: estado,
    img,
    raw: d,
  }
}

const normalizarExpediente = (r = {}, idx = 0) => {
  const estObj = r.estudiante || r.alumno || null
  const nombreEst =
    r.est ||
    r.estudiante_nombre ||
    r.nombre ||
    (typeof estObj === 'string' ? estObj : '') ||
    (estObj
      ? estObj.name || estObj.nombre || [estObj.nombres, estObj.apellidos].filter(Boolean).join(' ')
      : '') ||
    '-'

  const horasNum = r.horas ?? r.horas_efsrt ?? r.horas_acumuladas ?? r.total_horas
  const hrs =
    r.hrs ||
    (horasNum !== undefined && horasNum !== null && horasNum !== ''
      ? String(horasNum).includes('hr')
        ? String(horasNum)
        : `${horasNum} hrs`
      : '-')

  const fechaRaw = r.fecha || r.fecha_emision || r.fecha_registro || r.fecha_inicio || r.created_at || ''
  const fecha = fechaRaw ? String(fechaRaw).slice(0, 10) : '-'

  return {
    id: r.id ?? r.id_expediente ?? r.codigo ?? r.numero_expediente ?? `EXP-${idx + 1}`,
    idEstudiante:
      r.id_estudiante ??
      estObj?.id_estudiante ??
      estObj?.estudiante_id ??
      estObj?.id ??
      r.estudiante_id ??
      null,
    fecha,
    est: nombreEst,
    hrs,
    estado: r.estado || r.estado_efsrt || r.estado_revision || 'En Progreso',
    raw: r,
  }
}

const normalizarAlumno = (a = {}, idx = 0) => {
  const nombre =
    a.name ||
    a.nombre ||
    [a.nombres, a.apellidos].filter(Boolean).join(' ') ||
    a.usuario?.name ||
    `Alumno ${idx + 1}`
  const tag = String(a.tag || a.rol || a.tipo || a.estado || 'ALUMNO').toUpperCase()
  const color = tag.includes('DOC') ? 'text-[#3b82f6]' : 'text-[#16a34a]'
  const rawImg = a.img || a.foto_url || a.foto || a.avatar || ''
  const foto = urlFotoPublica(rawImg)
  const img = foto && !foto.includes('pravatar') ? foto : ''
  const iniciales = nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join('')
    .toUpperCase()

  return {
    id: a.id ?? a.id_estudiante ?? a.estudiante_id ?? `alu-${idx + 1}`,
    name: nombre,
    tag,
    color,
    img,
    iniciales: iniciales || 'AL',
    raw: a,
  }
}

const desempaquetarObjeto = (data, fallback) => {
  if (!data || typeof data !== 'object') return fallback
  return data.data && typeof data.data === 'object' && !Array.isArray(data.data)
    ? { ...fallback, ...data.data }
    : { ...fallback, ...data }
}

/* ---------- Piezas reutilizables ---------- */
const Card = ({ children, className = '', style }) => (
  <div className={`bg-white rounded-2xl border border-[#eceef3] p-4 ${className}`} style={style}>{children}</div>
)

const Badge = ({ children }) => (
  <span className="text-[10px] font-semibold text-[#16a34a] bg-[#e6f7ee] rounded-md px-1.5 py-0.5">
    {children}
  </span>
)

const SearchBox = ({ placeholder, w = 'w-40', value, onChange, size = 'sm' }) => {
  const grande = size === 'lg'
  return (
    <div className={`flex items-center border border-[#e3e6ee] text-[#9aa1b2] ${w} ${
      grande ? 'min-h-10 gap-2 rounded-xl px-3 py-2 text-xs' : 'gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px]'
    }`}>
      <SearchIcon />
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`outline-none bg-transparent text-[#111827] w-full placeholder:text-[#9aa1b2] ${grande ? 'text-xs' : ''}`}
      />
    </div>
  )
}

const GhostBtn = ({ icon, children, onClick, type = 'button', disabled = false, ariaPressed, className = '' }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    aria-pressed={ariaPressed}
    className={`flex items-center gap-1.5 border border-[#e3e6ee] rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#374151] bg-white hover:bg-[#f9fafb] transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
  >
    {icon}{children}
  </button>
)

const AvatarAlumno = ({ alumno, darkMode }) => {
  const [fotoFallida, setFotoFallida] = useState(false)

  if (!alumno.img || fotoFallida) {
    return (
      <span className={`grid h-[152px] w-full place-items-center ${darkMode ? 'bg-[#22262a]' : 'bg-[#edf1f7]'}`}>
        <span className={`grid h-[76px] w-[76px] place-items-center rounded-full text-2xl font-bold shadow-sm ${darkMode ? 'bg-[#2c3035] text-[#b8bec5]' : 'bg-white text-[#52627a]'}`}>
          {alumno.iniciales}
        </span>
      </span>
    )
  }

  return (
    <img
      src={alumno.img}
      alt=""
      onError={() => setFotoFallida(true)}
      className={`h-[152px] w-full object-cover transition-all duration-300 group-hover:scale-105 ${darkMode ? 'grayscale' : ''}`}
    />
  )
}

const TooltipResumen = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-[#e3e6ee] bg-white px-3 py-2 shadow-lg">
      <p className="mb-1 text-[10px] font-bold text-[#374151]">{label || payload[0]?.name}</p>
      {payload.map((dato) => (
        <p key={dato.dataKey} className="text-[10px] font-medium" style={{ color: dato.color }}>
          {dato.name}: {Math.abs(Number(dato.value) || 0).toLocaleString('es-PE')}
        </p>
      ))}
    </div>
  )
}

const RESUMEN_BASE = {
  alumnosRegistrados: 0,
  varAlumnos: '0%',
  revisionesEfsrt: 0,
  varRevisiones: '0%',
  horasValidadas: 0,
  varHoras: '0%',
  metaInstitucional: 0,
  docentesAsesores: 0,
  totalDocentesAsignados: 0,
  revisionesSemanalesTotal: 0,
  varSemanal: '0%',
  horasModuloTotal: '0 hrs',
  varModulo: '0%',
  sparkBars: [],
  sparkLine: [],
  semanal: [],
  modulos: [],
  totalesModulos: [
    [0, 'Total de horas'],
    [0, 'EFSRT'],
    [0, 'Alumnos'],
    [0, 'Con Retraso'],
  ],
}

/* ---------- Vista ---------- */
export default function Dashboard({ setVista, setEstudiante, onVerDocente, onVerEstudiante, darkMode }) {
  const prefersReducedMotion = useReducedMotion()
  const [rolUsuario, setRolUsuario] = useState(() => obtenerRolActual())
  const [indiceBienvenida, setIndiceBienvenida] = useState(0)
  const [mensajeEnCurso, setMensajeEnCurso] = useState({ indice: -1, texto: '' })
  const mensajeEscrito = mensajeEnCurso.indice === indiceBienvenida ? mensajeEnCurso.texto : ''
  const [periodoModulo, setPeriodoModulo] = useState('Sem')
  const [estadoSeleccionado, setEstadoSeleccionado] = useState('')
  const [moduloSeleccionado, setModuloSeleccionado] = useState('')
  const [buscarExpediente, setBuscarExpediente] = useState('')
  const [buscarAlumno, setBuscarAlumno] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('')
  const [ordenExp, setOrdenExp] = useState('desc')
  const [pagina, setPagina] = useState(1)
  const [resumen, setResumen] = useState(() => {
    const cached = getCachedData('/dashboard/resumen', { periodo: 'Sem' }) || leerLocal(LS_KEYS.resumen)
    return desempaquetarObjeto(cached, RESUMEN_BASE)
  })

  const [docentes, setDocentes] = useState(() => {
    const cached = getCachedData('/docentes', { all: true }) || leerLocal(LS_KEYS.docentes)
    return cached ? extraerLista(cached).map(normalizarDocente) : []
  })

  const [expedientes, setExpedientes] = useState(() => {
    const cached = getCachedData('/constancias-efsrt') || leerLocal(LS_KEYS.expedientes)
    return cached ? extraerLista(cached).map(normalizarExpediente) : []
  })

  const [alumnos, setAlumnos] = useState(() => {
    const cached = getCachedData('/estudiantes', { all: true }) || leerLocal(LS_KEYS.alumnos)
    return cached ? extraerLista(cached).map(normalizarAlumno) : []
  })

  const [soloPracticaActiva, setSoloPracticaActiva] = useState(false)
  const [masRecientesPrimero, setMasRecientesPrimero] = useState(true)
  const carrilAlumnosRef = useRef(null)
  const [limitesCarril, setLimitesCarril] = useState({ inicio: true, fin: true })
  const actualizarLimitesCarril = useCallback(() => {
    const carril = carrilAlumnosRef.current
    if (!carril) return
    const maximo = carril.scrollWidth - carril.clientWidth
    setLimitesCarril({
      inicio: carril.scrollLeft <= 1,
      fin: maximo <= 1 || carril.scrollLeft >= maximo - 1,
    })
  }, [])

  useEffect(() => {
    const intervalo = window.setInterval(() => {
      setIndiceBienvenida((actual) => (actual + 1) % MENSAJES_BIENVENIDA.length)
    }, 15 * 60 * 1000)
    return () => window.clearInterval(intervalo)
  }, [])

  useEffect(() => {
    const mensaje = MENSAJES_BIENVENIDA[indiceBienvenida].mensaje
    let temporizador
    if (prefersReducedMotion) {
      temporizador = window.setTimeout(
        () => setMensajeEnCurso({ indice: indiceBienvenida, texto: mensaje }),
        0,
      )
      return () => window.clearTimeout(temporizador)
    }

    let posicion = 0
    const escribirSiguienteCaracter = () => {
      posicion += 1
      setMensajeEnCurso({ indice: indiceBienvenida, texto: mensaje.slice(0, posicion) })
      if (posicion < mensaje.length) {
        temporizador = window.setTimeout(escribirSiguienteCaracter, 28)
      }
    }

    temporizador = window.setTimeout(escribirSiguienteCaracter, 100)
    return () => window.clearTimeout(temporizador)
  }, [indiceBienvenida, prefersReducedMotion])

  // Carga paralela de datos reales con respaldo inmediato en caché y localStorage
  useEffect(() => {
    let activo = true

    setRolUsuario(obtenerRolActual())

    const cachedRes = getCachedData('/dashboard/resumen', { periodo: periodoModulo })
    if (cachedRes) setResumen((prev) => desempaquetarObjeto(cachedRes, prev))

    const cachedDoc = getCachedData('/docentes', { all: true })
    if (cachedDoc) setDocentes(extraerLista(cachedDoc).map(normalizarDocente))

    const cachedExp = getCachedData('/constancias-efsrt')
    if (cachedExp) setExpedientes(extraerLista(cachedExp).map(normalizarExpediente))

    const cachedAlu = getCachedData('/estudiantes', { all: true })
    if (cachedAlu) setAlumnos(extraerLista(cachedAlu).map(normalizarAlumno))

    async function cargarTodo() {
      const [resEst, resDoc, resExp, resAlu, resPerfil] = await Promise.allSettled([
        api.get('/dashboard/resumen', { params: { periodo: periodoModulo } }),
        api.get('/docentes', { params: { all: true } }),
        api.get('/constancias-efsrt'),
        api.get('/estudiantes', { params: { all: true } }),
        api.get('/perfil'),
      ])

      if (!activo) return

      if (resPerfil.status === 'fulfilled' && resPerfil.value?.data) {
        setRolUsuario(obtenerRolActual(resPerfil.value.data))
      }

      let totalDocentesCalc = null
      let totalAlumnosCalc = null

      if (resDoc.status === 'fulfilled' && resDoc.value?.data) {
        const d = resDoc.value.data
        const lista = extraerLista(d).map(normalizarDocente)
        setDocentes(lista)
        guardarLocal(LS_KEYS.docentes, lista)
        totalDocentesCalc = typeof d?.total === 'number'
          ? d.total
          : (typeof d?.meta?.total === 'number' ? d.meta.total : lista.length)
      }

      if (resAlu.status === 'fulfilled' && resAlu.value?.data) {
        const a = resAlu.value.data
        const lista = extraerLista(a).map(normalizarAlumno)
        setAlumnos(lista)
        guardarLocal(LS_KEYS.alumnos, lista)
        totalAlumnosCalc = typeof a?.total === 'number'
          ? a.total
          : (typeof a?.meta?.total === 'number' ? a.meta.total : lista.length)
      }

      if (resEst.status === 'fulfilled' && resEst.value?.data) {
        setRolUsuario((rActual) => obtenerRolActual(resEst.value.data) || rActual)
        setResumen((prev) => {
          const next = desempaquetarObjeto(resEst.value.data, prev)
          const actualizado = {
            ...next,
            ...(totalDocentesCalc !== null ? { totalDocentesAsignados: totalDocentesCalc } : {}),
            ...(totalAlumnosCalc !== null && !next.alumnosRegistrados
              ? { alumnosRegistrados: totalAlumnosCalc }
              : {}),
          }
          guardarLocal(LS_KEYS.resumen, actualizado)
          return actualizado
        })
      } else if (totalDocentesCalc !== null || totalAlumnosCalc !== null) {
        setResumen((prev) => {
          const actualizado = {
            ...prev,
            ...(totalDocentesCalc !== null ? { totalDocentesAsignados: totalDocentesCalc } : {}),
            ...(totalAlumnosCalc !== null && !prev.alumnosRegistrados
              ? { alumnosRegistrados: totalAlumnosCalc }
              : {}),
          }
          guardarLocal(LS_KEYS.resumen, actualizado)
          return actualizado
        })
      }

      if (resExp.status === 'fulfilled' && resExp.value?.data) {
        const e = resExp.value.data
        const lista = extraerLista(e).map(normalizarExpediente)
        setExpedientes(lista)
        guardarLocal(LS_KEYS.expedientes, lista)
      }
    }

    cargarTodo()
    return () => { activo = false }
  }, [periodoModulo])

  const listaDocentesCompleta = Array.isArray(docentes) ? docentes : []
  const listaExpedientesCompleta = Array.isArray(expedientes) ? expedientes : []
  const listaAlumnosCompleta = Array.isArray(alumnos) ? alumnos : []
  const idsAlumnosConPracticas = useMemo(
    () =>
      new Set(
        listaAlumnosCompleta
          .filter((alumno) => alumno.raw?.practica_activa === true)
          .map((alumno) => alumno.raw?.id_estudiante ?? alumno.id)
          .filter((id) => id !== null && id !== undefined)
          .map(String)
      ),
    [listaAlumnosCompleta]
  )

  // Expedientes filtrados, ordenados y paginados
  const expedientesFiltrados = useMemo(() => {
    const q = buscarExpediente.trim().toLowerCase()
    const base = listaExpedientesCompleta.filter((r) => {
      if (r.idEstudiante == null || !idsAlumnosConPracticas.has(String(r.idEstudiante))) {
        return false
      }
      const coincideTexto =
        !q ||
        String(r.id).toLowerCase().includes(q) ||
        String(r.est).toLowerCase().includes(q) ||
        String(r.estado).toLowerCase().includes(q)
      const coincideEstado =
        !filtroEstado || String(r.estado).toLowerCase() === filtroEstado.toLowerCase()
      return coincideTexto && coincideEstado
    })
    return [...base].sort((a, b) => {
      const cmp = String(a.id).localeCompare(String(b.id), 'es', { numeric: true })
      return ordenExp === 'asc' ? cmp : -cmp
    })
  }, [listaExpedientesCompleta, idsAlumnosConPracticas, buscarExpediente, filtroEstado, ordenExp])

  const porPaginaExp = 5
  const totalExpedientes = expedientesFiltrados.length
  const totalPaginas = Math.max(1, Math.ceil(totalExpedientes / porPaginaExp))
  const paginaSegura = Math.min(pagina, totalPaginas)
  const listaExpedientes = useMemo(() => {
    const inicio = (paginaSegura - 1) * porPaginaExp
    return expedientesFiltrados.slice(inicio, inicio + porPaginaExp)
  }, [expedientesFiltrados, paginaSegura])

  // Todos los alumnos reales filtrados y ordenados
  const alumnosFiltrados = useMemo(() => {
    const q = buscarAlumno.trim().toLowerCase()
    let recientes = []
    try {
      const guardado = JSON.parse(localStorage.getItem(LS_KEYS.alumnosRecientes) || '[]')
      recientes = Array.isArray(guardado) ? guardado : []
    } catch {
      recientes = []
    }

    const coincideReciente = (a) => {
      const raw = a.raw || {}
      const id = a.id ?? raw.id_estudiante ?? raw.estudiante_id ?? raw.id
      const nombre = String(a.name || '').trim().toLowerCase()
      return recientes.some((item) =>
        item?.clave === `id:${id}` ||
        item?.clave === `nombre:${nombre}` ||
        (item?.nombre && String(item.nombre).trim().toLowerCase() === nombre)
      )
    }
    const base = listaAlumnosCompleta.filter(coincideReciente).filter((a) => {
      const coincideTexto = !q || [
        a.name,
        a.dni,
        a.tag,
        a.raw?.correo,
        a.raw?.email,
        a.raw?.programa_estudios,
      ].some((valor) => String(valor || '').toLowerCase().includes(q))
      if (!coincideTexto) return false
      return !soloPracticaActiva || a.raw?.practica_activa === true
    })
    return [...base].sort((a, b) => {
      const posicionDe = (alumno) => {
        const raw = alumno.raw || {}
        const id = alumno.id ?? raw.id_estudiante ?? raw.estudiante_id ?? raw.id
        const nombre = String(alumno.name || '').trim().toLowerCase()
        const indice = recientes.findIndex((item) =>
          item?.clave === `id:${id}` ||
          item?.clave === `nombre:${nombre}` ||
          (item?.nombre && String(item.nombre).trim().toLowerCase() === nombre)
        )
        return indice >= 0 ? indice : 999
      }
      const posicionA = posicionDe(a)
      const posicionB = posicionDe(b)
      if (posicionA !== posicionB) return masRecientesPrimero ? posicionA - posicionB : posicionB - posicionA
      const cmp = String(a.name).localeCompare(String(b.name), 'es', { sensitivity: 'base' })
      return cmp
    })
  }, [listaAlumnosCompleta, buscarAlumno, soloPracticaActiva, masRecientesPrimero])

  useEffect(() => {
    if (carrilAlumnosRef.current) {
      carrilAlumnosRef.current.scrollTo({ left: 0, behavior: 'smooth' })
      window.requestAnimationFrame(actualizarLimitesCarril)
    }
  }, [buscarAlumno, soloPracticaActiva, masRecientesPrimero, alumnosFiltrados.length, actualizarLimitesCarril])

  const avanzarCarrilAlumnos = (direccion = 1) => {
    const carril = carrilAlumnosRef.current
    if (!carril) return
    const primerTarjeta = carril.querySelector('[data-alumno-carril]')
    const espacio = Number.parseFloat(window.getComputedStyle(carril).columnGap) || 0
    const ancho = primerTarjeta ? primerTarjeta.getBoundingClientRect().width + espacio : 280
    carril.scrollBy({ left: ancho * direccion, behavior: 'smooth' })
  }

  const alternarFiltroEstado = () => {
    const ciclos = ['', 'Aprobado', 'En Progreso', 'Observado']
    const siguiente = ciclos[(ciclos.indexOf(filtroEstado) + 1) % ciclos.length]
    setFiltroEstado(siguiente)
    setPagina(1)
  }

  const alternarFiltroAlumno = () => {
    setSoloPracticaActiva((actual) => !actual)
  }

  const totalAlumnosReal = resumen.alumnosRegistrados || listaAlumnosCompleta.length
  const totalDocentesReal = resumen.totalDocentesAsignados || listaDocentesCompleta.length
  const totalDocentesActivos = resumen.docentesAsesores || listaDocentesCompleta.length

  const sparkBarsData = Array.isArray(resumen.sparkBars) ? resumen.sparkBars : []
  const sparkLineData = Array.isArray(resumen.sparkLine) ? resumen.sparkLine : []
  const estadosRevisionesBase = Array.isArray(resumen.estadosRevisiones)
    ? resumen.estadosRevisiones
    : (() => {
        const conteo = { Aprobados: 0, 'En revisión': 0, Observados: 0 }
        listaExpedientesCompleta.forEach((expediente) => {
          const estado = String(
            expediente.raw?.estado_efsrt ??
            expediente.raw?.estado_revision ??
            expediente.raw?.estado ??
            expediente.estado
          ).trim().toLowerCase()
          if (['calificado', 'aprobado', 'cerrado', 'completado', 'validado', 'verificado'].includes(estado)) {
            conteo.Aprobados += 1
          } else if (estado === 'observado') {
            conteo.Observados += 1
          } else {
            conteo['En revisión'] += 1
          }
        })
        return Object.entries(conteo).map(([estado, total]) => ({ estado, total }))
      })()
  const estadosRevisionesData = estadosRevisionesBase.map((item) => ({
    estado: item.estado,
    total: Math.max(0, Number(item.total) || 0),
  }))
  const modulosData = (Array.isArray(resumen.modulos) ? resumen.modulos : [])
    .slice()
    .sort((a, b) => Number(a.numero_modulo || 0) - Number(b.numero_modulo || 0))
    .slice(0, 3)
    .map((modulo, idx) => ({
      ...modulo,
      numero_modulo: Number(modulo.numero_modulo) || idx + 1,
      m: normalizarNombreModulo(
        modulo.nombre_modulo || modulo.m || modulo.nombre || `Módulo ${idx + 1}`
      ),
      horas: Math.max(0, Number(modulo.horas) || 0),
      proy: Math.max(0, Number(modulo.proy) || 0),
    }))
  const totalesModulosData = Array.isArray(resumen.totalesModulos) ? resumen.totalesModulos : []
  const coloresModulos = darkMode
    ? ['#c0c5ca', '#9fa6ad', '#7b838b']
    : ['#2f6bff', '#12a88a', '#f59e0b']
  const totalHorasModulos = modulosData.reduce((total, modulo) => total + modulo.horas, 0)
  const totalEstadosRevisiones = estadosRevisionesData.reduce((total, item) => total + item.total, 0)
  const coloresEstadosRevisiones = darkMode
    ? {
        Aprobados: '#9fa6ad',
        'En revisión': '#c0c5ca',
        Observados: '#7b838b',
      }
    : {
        Aprobados: '#12a88a',
        'En revisión': '#2f6bff',
        Observados: '#f4778b',
      }
  const estadoActivo = estadosRevisionesData.find((item) => item.estado === estadoSeleccionado)
  const maxHorasModulo = Math.max(0, ...modulosData.map((modulo) => modulo.horas))
  const maxProyectosModulo = Math.max(0, ...modulosData.map((modulo) => modulo.proy))
  const moduloActivo = modulosData.find(
    (modulo) => String(moduloSeleccionado) === String(modulo.id_modulo ?? modulo.numero_modulo ?? modulo.m)
  )

  return (
    <div
      className="dashboard-admin min-h-full w-full bg-[#f4f6fa] text-[#111827]"
      data-theme={darkMode ? "dark" : "light"}
      style={{ fontFamily: "'Plus Jakarta Sans', 'DM Sans', system-ui, sans-serif" }}
    >
      <div className="mx-auto w-full max-w-[2500px] min-w-0 space-y-8  ">

        {/* Encabezado */}
        <div className="dashboard-enter flex flex-wrap items-start justify-between gap-7" style={{ animationDelay: '0ms' }}>
          <div>
            <div>
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight">
                <span key={`saludo-${indiceBienvenida}`} className="dashboard-greeting-copy">
                  {MENSAJES_BIENVENIDA[indiceBienvenida].saludo}, {rolUsuario}.
                </span>
                <span
                  key={`cara-${indiceBienvenida}`}
                  aria-hidden="true"
                  className="dashboard-greeting-face ml-2 inline-block align-middle text-xl"
                >
                  {MENSAJES_BIENVENIDA[indiceBienvenida].cara}
                </span>
              </h1>
              <p aria-hidden="true" className="dashboard-greeting-caption mt-1 text-sm text-[#8b92a5]">
                {mensajeEscrito}
                {mensajeEscrito.length < MENSAJES_BIENVENIDA[indiceBienvenida].mensaje.length && (
                  <motion.span
                    aria-hidden="true"
                    className="ml-0.5 inline-block font-light"
                    animate={prefersReducedMotion ? { opacity: 1 } : { opacity: [1, 0.25, 1] }}
                    transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.85, repeat: Infinity }}
                  >
                    |
                  </motion.span>
                )}
              </p>
              <p className="sr-only" aria-live="polite" aria-atomic="true">
                {MENSAJES_BIENVENIDA[indiceBienvenida].mensaje}
              </p>
            </div>
          </div>
        </div>

        {/* Fila 1: métricas */}
        <div className="dashboard-enter grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4" style={{ animationDelay: '80ms' }}>
          <Card className="dashboard-item-enter group flex min-h-[154px] flex-col justify-between shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md" style={{ animationDelay: '0ms' }}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eef4ff] text-[#2f6bff] transition-transform duration-300 group-hover:scale-105">
                  <StudentsIcon />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-[#344054]">Alumnos registrados</p>
                  <p className="mt-0.5 text-[9px] text-[#8b92a5]">Total en el sistema</p>
                </div>
              </div>
              <Badge>{resumen.varAlumnos}</Badge>
            </div>
            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <div className="dashboard-metric-enter text-[30px] font-extrabold leading-none tracking-tight" style={{ animationDelay: '100ms' }}>{totalAlumnosReal}</div>
                <p className="mt-1 text-[9px] text-[#8b92a5]">estudiantes</p>
              </div>
              <div className="h-12 w-24 rounded-lg bg-[#f7f9fc] p-1.5">
                <ResponsiveContainer>
                  <BarChart data={sparkBarsData} barCategoryGap={2}>
                    <Bar dataKey="v" fill={darkMode ? '#b8bec5' : '#2f6bff'} radius={[3, 3, 0, 0]} animationDuration={900} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>

          <Card className="dashboard-item-enter group flex min-h-[154px] flex-col justify-between shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md" style={{ animationDelay: '70ms' }}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e9f8f4] text-[#11977d] transition-transform duration-300 group-hover:scale-105">
                  <ReviewsIcon />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-[#344054]">Revisiones EFSRT</p>
                  <p className="mt-0.5 text-[9px] text-[#8b92a5]">Expedientes en seguimiento</p>
                </div>
              </div>
              <Badge>{resumen.varRevisiones}</Badge>
            </div>
            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <div className="dashboard-metric-enter text-[30px] font-extrabold leading-none tracking-tight" style={{ animationDelay: '170ms' }}>{resumen.revisionesEfsrt}</div>
                <p className="mt-1 text-[9px] text-[#8b92a5]">revisiones registradas</p>
              </div>
              <div className="h-12 w-24 rounded-lg bg-[#f4faf8] p-1.5">
                <ResponsiveContainer>
                  <LineChart data={sparkLineData}>
                    <Line type="monotone" dataKey="v" stroke={darkMode ? '#9fa6ad' : '#11977d'} strokeWidth={2.5} dot={false} animationDuration={1100} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>

          <Card className="dashboard-item-enter group flex min-h-[154px] flex-col justify-between shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md" style={{ animationDelay: '140ms' }}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff6e8] text-[#d98a14] transition-transform duration-300 group-hover:scale-105">
                  <HoursIcon />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-[#344054]">Horas validadas</p>
                  <p className="mt-0.5 text-[9px] text-[#8b92a5]">Avance institucional</p>
                </div>
              </div>
              <Badge>{resumen.varHoras}</Badge>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-2">
                <div className="dashboard-metric-enter text-[30px] font-extrabold leading-none tracking-tight" style={{ animationDelay: '240ms' }}>{resumen.horasValidadas}</div>
                <span className="text-[10px] font-semibold text-[#8b92a5]">horas</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[9px] text-[#6b7280]">
                <span className="font-medium">Meta institucional</span>
                <span className="font-bold text-[#344054]">{resumen.metaInstitucional}%</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-[#f3eee5]">
              <div
                  className={`dashboard-progress-enter h-1.5 rounded-full ${darkMode ? 'bg-[#b8bec5]' : 'bg-[#e7a63b]'}`}
                  style={{ width: `${Math.min(100, Math.max(0, Number(resumen.metaInstitucional) || 0))}%`, animationDelay: '320ms' }}
              />
              </div>
            </div>
          </Card>

          <Card className="dashboard-item-enter group flex min-h-[154px] flex-col justify-between shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md" style={{ animationDelay: '210ms' }}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f2efff] text-[#7253c7] transition-transform duration-300 group-hover:scale-105">
                  <AdvisorsIcon />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-[#344054]">Docentes asesores</p>
                  <p className="mt-0.5 text-[9px] text-[#8b92a5]">Equipo de acompañamiento</p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e6f7ee] px-2 py-1 text-[9px] font-semibold text-[#16835d]">
                <i className="h-1.5 w-1.5 rounded-full bg-[#16a34a] motion-safe:animate-pulse" />
                Activos
              </span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-3">
              <div className="dashboard-metric-enter text-[30px] font-extrabold leading-none tracking-tight" style={{ animationDelay: '310ms' }}>{totalDocentesActivos}</div>
              <div className="flex -space-x-2.5">
                {listaDocentesCompleta.slice(0, 3).map((d, idx) => (
                  <img
                    key={d.id ?? `avatar-doc-${idx}`}
                    src={d.img}
                    alt={d.name || 'Asesor'}
                    className="h-8 w-8 rounded-full border-2 border-white object-cover shadow-sm"
                  />
                ))}
                {totalDocentesReal > 3 && (
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-[#273247] text-[9px] font-bold text-white shadow-sm">
                    +{totalDocentesReal - 3}
                  </span>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Fila 2: docentes completos + revisiones semanales */}
        <div className="dashboard-enter grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[0.85fr_1.15fr]" style={{ animationDelay: '150ms' }}>
          <Card className="min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[13px] font-bold">Docentes y Asesores</h3>
                <p className="text-[10px] text-[#8b92a5] mt-0.5 max-w-[220px] leading-snug">
                  Seguimiento de tutores de prácticas
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#f1f4f8] px-2.5 py-1 text-[9px] font-semibold text-[#52627a]">
                {totalDocentesReal} asesores
              </span>
            </div>

            <div className="mt-3 grid max-h-[210px] grid-cols-1 gap-x-3 gap-y-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {listaDocentesCompleta.length === 0 ? (
                <div className="col-span-full py-6 text-center text-[10px] text-[#8b92a5]">
                  No hay docentes registrados.
                </div>
              ) : (
                listaDocentesCompleta.map((d, idx) => (
                  <div
                    key={d.id ?? `doc-${idx}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => onVerDocente?.(d.raw || d)}
                    style={{ animationDelay: `${Math.min(idx, 5) * 55}ms` }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onVerDocente?.(d.raw || d)
                      }
                    }}
                    className="dashboard-item-enter group flex items-center gap-2 border border-[#eceef3] rounded-xl p-2 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2f6bff]"
                  >
                    <img src={d.img} alt={d.name || 'Docente'} className="w-8 h-8 rounded-full object-cover" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-bold truncate">{d.name}</div>
                      <div className="text-[9px] text-[#8b92a5] truncate">{d.role}</div>
                    </div>
                    <span className={`text-[8px] font-semibold rounded px-1.5 py-0.5 ${
                      String(d.status).toLowerCase() === 'activo' ? 'bg-[#e6f7ee] text-[#16a34a]' : 'bg-[#e8f0ff] text-[#2f6bff]'
                    }`}>{d.status}</span>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between mt-3 text-[10px]">
              <span className="text-[#8b92a5]">
                {listaDocentesCompleta.length} de {totalDocentesReal} docentes asignados
              </span>
              <button
                type="button"
                onClick={() => setVista && setVista('Plantel Docente')}
                className="text-[#2f6bff] font-semibold cursor-pointer bg-transparent border-0 p-0"
              >
                Administrar todos los asesores
              </button>
            </div>
          </Card>

          <Card>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[13px] font-bold">Estado de revisiones</h3>
                <p className="mt-0.5 text-[9px] text-[#8b92a5]">Distribución real de los expedientes EFSRT</p>
              </div>
              <Badge>{totalEstadosRevisiones.toLocaleString('es-PE')} expedientes</Badge>
            </div>

            <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-[220px_1fr]">
              <div className="relative mx-auto h-[220px] w-full max-w-[230px]" aria-label="Distribución de expedientes por estado">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={estadosRevisionesData}
                      dataKey="total"
                      nameKey="estado"
                      innerRadius={66}
                      outerRadius={94}
                      paddingAngle={totalEstadosRevisiones ? 4 : 0}
                      stroke={darkMode ? '#22262a' : 'white'}
                      strokeWidth={3}
                      cursor="pointer"
                      onClick={(dato) => {
                        const estado = dato?.estado || dato?.payload?.estado
                        if (estado) {
                          setEstadoSeleccionado((actual) => actual === estado ? '' : estado)
                        }
                      }}
                    >
                      {estadosRevisionesData.map((item) => (
                        <Cell
                          key={item.estado}
                          fill={coloresEstadosRevisiones[item.estado] || '#94a3b8'}
                          opacity={!estadoSeleccionado || estadoSeleccionado === item.estado ? 1 : 0.22}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<TooltipResumen />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="max-w-[84px] truncate text-[9px] font-semibold text-[#8b92a5]">
                    {estadoActivo?.estado || 'Expedientes'}
                  </span>
                  <span className="text-[25px] font-extrabold leading-tight">
                    {(estadoActivo?.total ?? totalEstadosRevisiones).toLocaleString('es-PE')}
                  </span>
                  <span className="text-[8px] text-[#8b92a5]">
                    {estadoActivo ? 'seleccionados' : 'registrados'}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5" role="group" aria-label="Filtrar por estado de revisión">
                {estadosRevisionesData.map((item, idx) => {
                  const color = coloresEstadosRevisiones[item.estado] || '#94a3b8'
                  const porcentaje = totalEstadosRevisiones
                    ? Math.round((item.total / totalEstadosRevisiones) * 100)
                    : 0
                  const activo = estadoSeleccionado === item.estado
                  return (
                    <button
                      key={item.estado}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => setEstadoSeleccionado(activo ? '' : item.estado)}
                      style={{ borderColor: activo ? color : undefined }}
                      className="group w-full cursor-pointer rounded-xl border border-[#eceef3] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2f6bff]"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[10px] font-semibold text-[#374151]">
                          <i className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                          {item.estado}
                        </span>
                        <b className="text-[11px] text-[#172033]">{item.total.toLocaleString('es-PE')}</b>
                      </span>
                      <span className="mt-1.5 flex items-center gap-2">
                        <span className="block h-1.5 flex-1 overflow-hidden rounded-full bg-[#eef0f5]">
                          <span className="dashboard-progress-enter block h-full rounded-full" style={{ width: `${porcentaje}%`, backgroundColor: color, animationDelay: `${idx * 80 + 180}ms` }} />
                        </span>
                        <span className="w-8 text-right text-[8px] text-[#8b92a5]">{porcentaje}%</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
            <p className="mt-1 text-center text-[8px] text-[#8b92a5] sm:text-right">
              Selecciona un estado para resaltarlo en el gráfico
            </p>
          </Card>
        </div>

        {/* Fila 3: módulos + tabla */}
        <div className="dashboard-enter grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[1.05fr_0.95fr]" style={{ animationDelay: '220ms' }}>
          <Card className="dashboard-enter" style={{ animationDelay: '290ms' }}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-[14px] font-bold">Resumen de Módulos</h3>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-[24px] font-extrabold leading-none">
                    {moduloActivo ? `${moduloActivo.horas.toLocaleString('es-PE')} h` : `${totalHorasModulos.toLocaleString('es-PE')} h`}
                  </span>
                  <Badge>{moduloActivo ? `${moduloActivo.proy} proyectos` : `${modulosData.length} módulos`}</Badge>
                </div>
              </div>
              <div className="flex shrink-0 gap-0.5 rounded-xl border border-[#e3e6ee] bg-[#f7f8fb] p-1 text-[10px] font-semibold">
                {['Sem', 'Mes', 'Año', 'All'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPeriodoModulo(t)}
                    aria-pressed={periodoModulo === t}
                    className={`rounded-lg px-3 py-1.5 cursor-pointer transition-colors ${
                      periodoModulo === t ? 'bg-[#2f6bff] text-white shadow-sm' : 'bg-transparent text-[#6b7280] hover:bg-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5">
              <p className="mb-3 text-[10px] text-[#8b92a5]" aria-live="polite">
                {moduloActivo ? `${moduloActivo.m} seleccionado` : 'Selecciona un módulo para destacar sus métricas'}
              </p>
              {modulosData.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#d9deea] px-3 py-8 text-center text-[10px] text-[#8b92a5]">
                  No hay módulos profesionales disponibles.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {modulosData.map((modulo, idx) => {
                    const color = coloresModulos[idx % coloresModulos.length]
                    const clave = String(modulo.id_modulo ?? modulo.numero_modulo ?? modulo.m)
                    const activo = moduloSeleccionado === clave
                    const pctHoras = maxHorasModulo ? (modulo.horas / maxHorasModulo) * 100 : 0
                    const pctProyectos = maxProyectosModulo ? (modulo.proy / maxProyectosModulo) * 100 : 0
                    return (
                      <button
                        key={clave}
                        type="button"
                        aria-pressed={activo}
                        aria-label={`${modulo.m}: ${modulo.horas} horas validadas y ${modulo.proy} proyectos activos`}
                        onClick={() => setModuloSeleccionado(activo ? '' : clave)}
                        style={{ animationDelay: `${idx * 70}ms` }}
                        className={`dashboard-item-enter group flex min-w-0 flex-col cursor-pointer rounded-xl border border-[#eceef3] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2f6bff] sm:min-h-[180px] sm:p-5 ${
                          activo ? 'bg-[#f7f9fc] shadow-sm ring-1 ring-[#dce2eb]' : 'bg-white'
                        }`}
                      >
                        <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide" style={{ color }}>
                          <i className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                          Módulo {modulo.numero_modulo}
                        </span>
                        <span title={modulo.m} className="mt-2 block min-h-[40px] break-words text-[11px] font-bold leading-snug text-[#273247]">
                          {modulo.m}
                        </span>
                        <span className="mt-4 flex items-center justify-between gap-2 text-[10px]">
                          <span className="text-[#6b7280]">Horas validadas</span>
                          <b className="text-[#273247]">{modulo.horas.toLocaleString('es-PE')} h</b>
                        </span>
                        <span
                          role="progressbar"
                          aria-label={`Horas validadas en ${modulo.m}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={Math.round(pctHoras)}
                          className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#eef0f5]"
                        >
                          <span className="dashboard-progress-enter block h-full rounded-full" style={{ width: `${pctHoras}%`, backgroundColor: color, animationDelay: `${idx * 70 + 180}ms` }} />
                        </span>
                        <span className="mt-3 flex items-center justify-between gap-2 text-[10px]">
                          <span className="text-[#6b7280]">Proyectos activos</span>
                          <b className="text-[#273247]">{modulo.proy.toLocaleString('es-PE')}</b>
                        </span>
                        <span
                          role="progressbar"
                          aria-label={`Proyectos activos en ${modulo.m}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={Math.round(pctProyectos)}
                          className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#eef0f5]"
                        >
                          <span className="dashboard-progress-enter block h-full rounded-full" style={{ width: `${pctProyectos}%`, backgroundColor: color, animationDelay: `${idx * 70 + 260}ms` }} />
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-y-4 border-t border-[#eceef3] pt-4 text-center sm:grid-cols-4">
              {totalesModulosData.map((item, idx) => {
                const v = idx === 0
                  ? totalHorasModulos.toLocaleString('es-PE')
                  : Array.isArray(item) ? item[0] : item?.valor ?? 0
                const l = Array.isArray(item) ? item[1] : item?.etiqueta ?? ''
                return (
                  <div key={l || `tot-${idx}`}>
                    <div className="text-[13px] font-bold">{v}</div>
                    <div className="mt-1 text-[9px] text-[#8b92a5]">{l}</div>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card className="min-w-0 p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="max-w-[220px] text-base font-extrabold leading-snug">
                Últimas Actualizaciones de Prácticas
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <SearchBox
                  placeholder="Buscar ID..."
                  w="w-36"
                  size="lg"
                  value={buscarExpediente}
                  onChange={(e) => { setBuscarExpediente(e.target.value); setPagina(1) }}
                />
                <GhostBtn
                  icon={<SortIcon />}
                  onClick={() => setOrdenExp((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
                  className="min-h-10 px-3 py-2 text-xs"
                >
                  Ordenar
                </GhostBtn>
                <GhostBtn icon={<FilterIcon />} onClick={alternarFiltroEstado} className="min-h-10 px-3 py-2 text-xs">
                  {filtroEstado || 'Filtrar'}
                </GhostBtn>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-separate border-spacing-y-1.5 text-left text-[11px]">
                <thead>
                  <tr className="text-[10px] font-semibold uppercase tracking-wide text-[#8b92a5]">
                    {['ID Expediente', 'Fecha', 'Estudiante', 'Horas EFSRT', 'Estado', 'Acción'].map((h, idx) => (
                      <th
                        key={h}
                        className={`bg-[#f7f8fb] px-3 py-3 ${
                          idx === 0 ? 'rounded-l-xl' : 'border-l border-[#eceef3]'
                        } ${idx === 5 ? 'rounded-r-xl' : ''}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {listaExpedientes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-xs text-[#8b92a5]">
                        No se encontraron expedientes en la base de datos.
                      </td>
                    </tr>
                  ) : (
                    listaExpedientes.map((r, i) => (
                      <tr
                        key={`${r.id}-${i}`}
                        onClick={() => {
                          const estudianteExpediente =
                            r.raw?.estudiante ||
                            r.raw?.alumno ||
                            r.raw?.estudiante_data ||
                            { name: r.est, nombres: r.est, id_estudiante: r.raw?.id_estudiante, id: r.raw?.id_estudiante || r.id }
                          onVerEstudiante?.(estudianteExpediente)
                        }}
                        className="group cursor-pointer text-[11px]"
                      >
                        <td className="whitespace-nowrap rounded-l-xl bg-white px-3 py-3 font-semibold text-[#2f6bff] transition-colors group-hover:bg-[#f7f8fb]">
                          {r.id}
                        </td>
                        <td className="whitespace-nowrap border-l border-[#eceef3] bg-white px-3 py-3 text-[#6b7280] transition-colors group-hover:bg-[#f7f8fb]">
                          {r.fecha}
                        </td>
                        <td className="border-l border-[#eceef3] bg-white px-3 py-3 font-semibold transition-colors group-hover:bg-[#f7f8fb]">
                          {r.est}
                        </td>
                        <td className="whitespace-nowrap border-l border-[#eceef3] bg-white px-3 py-3 font-semibold text-[#2f6bff] transition-colors group-hover:bg-[#f7f8fb]">
                          {r.hrs}
                        </td>
                        <td className="whitespace-nowrap border-l border-[#eceef3] bg-white px-3 py-3 transition-colors group-hover:bg-[#f7f8fb]">
                          <span className={`rounded-md px-2 py-1 text-[10px] font-semibold ${estadoStyle[r.estado] || 'bg-[#f3f4f6] text-[#374151]'}`}>
                            {r.estado}
                          </span>
                        </td>
                        <td className="rounded-r-xl border-l border-[#eceef3] bg-white px-3 py-3 text-base text-[#9aa1b2] transition-colors group-hover:bg-[#f7f8fb]">
                          ⋮
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#eceef3] pt-4 text-[11px] text-[#8b92a5]">
              <span>Mostrando {listaExpedientes.length} de {totalExpedientes} expedientes</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPagina((p) => Math.max(1, p - 1))}
                  disabled={paginaSegura === 1}
                  aria-label="Página anterior"
                  className="h-7 min-w-7 rounded-lg border border-[#e3e6ee] px-2 text-xs disabled:opacity-40"
                >
                  ‹
                </button>
                {Array.from({ length: totalPaginas }, (_, idx) => idx + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPagina(n)}
                    aria-current={paginaSegura === n ? 'page' : undefined}
                    className={`h-7 min-w-7 rounded-lg px-2 text-[11px] font-semibold cursor-pointer ${
                      paginaSegura === n ? 'bg-[#2f6bff] text-white' : 'border border-[#e3e6ee] text-[#374151]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                  disabled={paginaSegura === totalPaginas}
                  aria-label="Página siguiente"
                  className="h-7 min-w-7 rounded-lg border border-[#e3e6ee] px-2 text-xs disabled:opacity-40"
                >
                  ›
                </button>
              </div>
            </div>
          </Card>
        </div>

        {/* Fila 4: todos los alumnos reales */}
        <Card className="shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-extrabold leading-tight">
                Alumnos vistos recientemente
              </h3>
              <p className="mt-1 text-[10px] text-[#8b92a5]">
                Solo se muestran los alumnos que hayas abierto recientemente.
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#f1f4f8] px-2.5 py-1 text-[9px] font-semibold text-[#52627a]">
                <i className="h-1.5 w-1.5 rounded-full bg-[#12a88a]" />
                {alumnosFiltrados.length} {alumnosFiltrados.length === 1 ? 'alumno' : 'alumnos'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SearchBox
                placeholder="Buscar alumno..."
                w="w-36"
                value={buscarAlumno}
                onChange={(e) => setBuscarAlumno(e.target.value)}
              />
              <GhostBtn
                icon={<SortIcon />}
                onClick={() => setMasRecientesPrimero((v) => !v)}
                ariaPressed={masRecientesPrimero}
              >
                {masRecientesPrimero ? 'Más recientes' : 'Más antiguos'}
              </GhostBtn>
              <GhostBtn icon={<FilterIcon />} onClick={alternarFiltroAlumno} ariaPressed={soloPracticaActiva}>
                {soloPracticaActiva ? 'Con práctica activa' : 'Todos'}
              </GhostBtn>
              <div className="flex items-center gap-1 rounded-xl bg-[#f1f4f8] p-1">
                <GhostBtn
                  icon={<span aria-hidden="true">‹</span>}
                  onClick={() => avanzarCarrilAlumnos(-1)}
                  disabled={limitesCarril.inicio}
                >
                  Anterior
                </GhostBtn>
                <GhostBtn
                  icon={<span aria-hidden="true">›</span>}
                  onClick={() => avanzarCarrilAlumnos(1)}
                  disabled={limitesCarril.fin}
                >
                  Siguiente
                </GhostBtn>
              </div>
            </div>
          </div>
          <div
            ref={carrilAlumnosRef}
            onScroll={actualizarLimitesCarril}
            dir="ltr"
            className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-3 pr-1 sm:gap-4"
            role="region"
            aria-label="Carrusel de alumnos registrados"
          >
            {alumnosFiltrados.length === 0 ? (
              <div className="w-full py-6 text-center text-[10px] text-[#8b92a5]">
                {buscarAlumno.trim()
                  ? 'No hay alumnos recientes que coincidan con la búsqueda.'
                  : 'Aún no has abierto el expediente de ningún alumno.'}
              </div>
            ) : (
              alumnosFiltrados.map((a, idx) => (
                <button
                  type="button"
                  key={a.id ?? `alu-${idx}`}
                  data-alumno-carril
                  aria-label={`Abrir expediente de ${a.name}`}
                  onClick={() => onVerEstudiante?.(a.raw || a)}
                  style={{ animationDelay: `${Math.min(idx, 6) * 55}ms` }}
                  className="dashboard-item-enter group relative w-[232px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#e7eaf0] bg-white p-3 text-left cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2f6bff] sm:w-[260px]"
                >
                  <span className={`relative block overflow-hidden rounded-xl ${darkMode ? 'bg-[#22262a]' : 'bg-[#eef2f8]'}`}>
                    <AvatarAlumno alumno={a} darkMode={darkMode} />
                    <span className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[8px] font-bold uppercase tracking-wide shadow-sm ${darkMode ? 'bg-[#2c3035] text-[#b8bec5]' : 'bg-white/90 text-[#52627a]'}`}>
                      Reciente
                    </span>
                  </span>
                  <span className="mt-3 flex items-center justify-between gap-2">
                    <span className={`truncate rounded-full bg-[#f3f5f8] px-2 py-1 text-[8px] font-bold tracking-wide ${a.color}`}>{a.tag}</span>
                    <span aria-hidden="true" className="text-sm text-[#9aa1b2] transition-transform group-hover:translate-x-1 group-hover:text-[#52627a]">↗</span>
                  </span>
                  <span className="mt-2 block min-h-[36px] line-clamp-2 text-[13px] font-bold leading-snug text-[#273247]">{a.name}</span>
                </button>
              ))
            )}
          </div>
        </Card>

      </div>
    </div>
  )
}
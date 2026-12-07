--
-- PostgreSQL database dump
--

\restrict SwZ10rlh3ZfMwWI3lhAKi81ry37PUmt0yUhEv4QU5Cho2cGIazMxmm1Ke5gjZzN

-- Dumped from database version 16.15
-- Dumped by pg_dump version 16.15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.usuarios DROP CONSTRAINT IF EXISTS fk_usuario_rol;
ALTER TABLE IF EXISTS ONLY public.calendario_tareas DROP CONSTRAINT IF EXISTS fk_tarea_usuario;
ALTER TABLE IF EXISTS ONLY public.proyectos DROP CONSTRAINT IF EXISTS fk_proyecto_usuario;
ALTER TABLE IF EXISTS ONLY public.proyectos DROP CONSTRAINT IF EXISTS fk_proyecto_modulo;
ALTER TABLE IF EXISTS ONLY public.proyectos DROP CONSTRAINT IF EXISTS fk_proyecto_estudiante;
ALTER TABLE IF EXISTS ONLY public.proyectos DROP CONSTRAINT IF EXISTS fk_proyecto_empresa;
ALTER TABLE IF EXISTS ONLY public.notas DROP CONSTRAINT IF EXISTS fk_nota_usuario;
ALTER TABLE IF EXISTS ONLY public.nota_items DROP CONSTRAINT IF EXISTS fk_nota_item_nota;
ALTER TABLE IF EXISTS ONLY public.nota_imagenes DROP CONSTRAINT IF EXISTS fk_nota_imagen_nota;
ALTER TABLE IF EXISTS ONLY public.notas DROP CONSTRAINT IF EXISTS fk_nota_categoria;
ALTER TABLE IF EXISTS ONLY public.evidencias_efsrt DROP CONSTRAINT IF EXISTS fk_evidencia_expediente;
ALTER TABLE IF EXISTS ONLY public.eventos DROP CONSTRAINT IF EXISTS fk_evento_usuario;
ALTER TABLE IF EXISTS ONLY public.eventos DROP CONSTRAINT IF EXISTS fk_evento_estudiante;
ALTER TABLE IF EXISTS ONLY public.eventos DROP CONSTRAINT IF EXISTS fk_evento_empresa;
ALTER TABLE IF EXISTS ONLY public.expediente_efsrt DROP CONSTRAINT IF EXISTS fk_efsrt_representante_empresa;
ALTER TABLE IF EXISTS ONLY public.expediente_efsrt DROP CONSTRAINT IF EXISTS fk_efsrt_modulo;
ALTER TABLE IF EXISTS ONLY public.expediente_efsrt DROP CONSTRAINT IF EXISTS fk_efsrt_estudiante;
ALTER TABLE IF EXISTS ONLY public.expediente_efsrt DROP CONSTRAINT IF EXISTS fk_efsrt_empresa;
ALTER TABLE IF EXISTS ONLY public.expediente_efsrt DROP CONSTRAINT IF EXISTS fk_efsrt_docente;
ALTER TABLE IF EXISTS ONLY public.documentos DROP CONSTRAINT IF EXISTS fk_documento_usuario;
ALTER TABLE IF EXISTS ONLY public.documentos DROP CONSTRAINT IF EXISTS fk_documento_carpeta;
ALTER TABLE IF EXISTS ONLY public.contactos DROP CONSTRAINT IF EXISTS fk_contacto_usuario;
ALTER TABLE IF EXISTS ONLY public.contactos DROP CONSTRAINT IF EXISTS fk_contacto_empresa;
ALTER TABLE IF EXISTS ONLY public.constancias_emitidas DROP CONSTRAINT IF EXISTS fk_constancia_modulo;
ALTER TABLE IF EXISTS ONLY public.constancias_emitidas DROP CONSTRAINT IF EXISTS fk_constancia_estudiante;
ALTER TABLE IF EXISTS ONLY public.constancias_emitidas DROP CONSTRAINT IF EXISTS fk_constancia_admin;
ALTER TABLE IF EXISTS ONLY public.carpetas DROP CONSTRAINT IF EXISTS fk_carpeta_usuario;
ALTER TABLE IF EXISTS ONLY public.carpetas DROP CONSTRAINT IF EXISTS fk_carpeta_padre;
ALTER TABLE IF EXISTS ONLY public.calendario_notas DROP CONSTRAINT IF EXISTS fk_calnota_usuario;
ALTER TABLE IF EXISTS ONLY public.asignacion_asesores DROP CONSTRAINT IF EXISTS fk_asig_modulo;
ALTER TABLE IF EXISTS ONLY public.asignacion_asesores DROP CONSTRAINT IF EXISTS fk_asig_estudiante;
ALTER TABLE IF EXISTS ONLY public.asignacion_asesores DROP CONSTRAINT IF EXISTS fk_asig_docente;
ALTER TABLE IF EXISTS ONLY public.empresas_convenio DROP CONSTRAINT IF EXISTS empresas_convenio_id_representante_empresa_fkey;
ALTER TABLE IF EXISTS ONLY public.empresa_representantes DROP CONSTRAINT IF EXISTS empresa_representantes_id_empresa_fkey;
ALTER TABLE IF EXISTS ONLY public.docentes DROP CONSTRAINT IF EXISTS docentes_id_usuario_fkey;
ALTER TABLE IF EXISTS ONLY public.constancias_emitidas DROP CONSTRAINT IF EXISTS constancias_emitidas_id_expediente_foreign;
DROP TRIGGER IF EXISTS trg_proyectos_updated ON public.proyectos;
DROP TRIGGER IF EXISTS trg_notas_updated ON public.notas;
DROP TRIGGER IF EXISTS trg_eventos_updated ON public.eventos;
DROP TRIGGER IF EXISTS trg_documentos_updated ON public.documentos;
DROP TRIGGER IF EXISTS trg_contactos_updated ON public.contactos;
DROP TRIGGER IF EXISTS trg_carpetas_updated ON public.carpetas;
DROP TRIGGER IF EXISTS trg_calendario_notas_updated ON public.calendario_notas;
DROP INDEX IF EXISTS public.uq_evento_repetido;
DROP INDEX IF EXISTS public.uq_documento_nombre;
DROP INDEX IF EXISTS public.uq_contacto_correo;
DROP INDEX IF EXISTS public.uq_carpeta_nombre;
DROP INDEX IF EXISTS public.sessions_user_id_index;
DROP INDEX IF EXISTS public.sessions_last_activity_index;
DROP INDEX IF EXISTS public.personal_access_tokens_tokenable_type_tokenable_id_index;
DROP INDEX IF EXISTS public.personal_access_tokens_expires_at_index;
DROP INDEX IF EXISTS public.notifications_notifiable_type_notifiable_id_index;
DROP INDEX IF EXISTS public.jobs_queue_index;
DROP INDEX IF EXISTS public.idx_usuarios_rol;
DROP INDEX IF EXISTS public.idx_tareas_usuario;
DROP INDEX IF EXISTS public.idx_proyectos_usuario;
DROP INDEX IF EXISTS public.idx_proyectos_estudiante;
DROP INDEX IF EXISTS public.idx_proyectos_estado;
DROP INDEX IF EXISTS public.idx_proyectos_empresa;
DROP INDEX IF EXISTS public.idx_notas_usuario;
DROP INDEX IF EXISTS public.idx_nota_items_nota;
DROP INDEX IF EXISTS public.idx_nota_imagenes_nota;
DROP INDEX IF EXISTS public.idx_expediente_modulo;
DROP INDEX IF EXISTS public.idx_expediente_estudiante;
DROP INDEX IF EXISTS public.idx_expediente_estado;
DROP INDEX IF EXISTS public.idx_expediente_empresa;
DROP INDEX IF EXISTS public.idx_expediente_docente;
DROP INDEX IF EXISTS public.idx_evidencias_expediente;
DROP INDEX IF EXISTS public.idx_eventos_usuario_fecha;
DROP INDEX IF EXISTS public.idx_estudiantes_dni_apellidos;
DROP INDEX IF EXISTS public.idx_documentos_carpeta;
DROP INDEX IF EXISTS public.idx_constancias_estudiante;
DROP INDEX IF EXISTS public.idx_asignacion_estudiante;
DROP INDEX IF EXISTS public.idx_asignacion_docente;
DROP INDEX IF EXISTS public.failed_jobs_connection_queue_failed_at_index;
DROP INDEX IF EXISTS public.cache_locks_expiration_index;
DROP INDEX IF EXISTS public.cache_expiration_index;
ALTER TABLE IF EXISTS ONLY public.usuarios DROP CONSTRAINT IF EXISTS usuarios_pkey;
ALTER TABLE IF EXISTS ONLY public.usuarios DROP CONSTRAINT IF EXISTS usuarios_dni_key;
ALTER TABLE IF EXISTS ONLY public.usuarios DROP CONSTRAINT IF EXISTS usuarios_correo_key;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_unique;
ALTER TABLE IF EXISTS ONLY public.nota_categorias DROP CONSTRAINT IF EXISTS uq_nota_categoria_nombre;
ALTER TABLE IF EXISTS ONLY public.asignacion_asesores DROP CONSTRAINT IF EXISTS uq_estudiante_modulo_periodo;
ALTER TABLE IF EXISTS ONLY public.expediente_efsrt DROP CONSTRAINT IF EXISTS uq_estudiante_modulo_efsrt;
ALTER TABLE IF EXISTS ONLY public.sessions DROP CONSTRAINT IF EXISTS sessions_pkey;
ALTER TABLE IF EXISTS ONLY public.roles DROP CONSTRAINT IF EXISTS roles_pkey;
ALTER TABLE IF EXISTS ONLY public.roles DROP CONSTRAINT IF EXISTS roles_nombre_rol_key;
ALTER TABLE IF EXISTS ONLY public.proyectos DROP CONSTRAINT IF EXISTS proyectos_pkey;
ALTER TABLE IF EXISTS ONLY public.personal_access_tokens DROP CONSTRAINT IF EXISTS personal_access_tokens_token_unique;
ALTER TABLE IF EXISTS ONLY public.personal_access_tokens DROP CONSTRAINT IF EXISTS personal_access_tokens_pkey;
ALTER TABLE IF EXISTS ONLY public.password_reset_tokens DROP CONSTRAINT IF EXISTS password_reset_tokens_pkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_pkey;
ALTER TABLE IF EXISTS ONLY public.notas DROP CONSTRAINT IF EXISTS notas_pkey;
ALTER TABLE IF EXISTS ONLY public.nota_items DROP CONSTRAINT IF EXISTS nota_items_pkey;
ALTER TABLE IF EXISTS ONLY public.nota_imagenes DROP CONSTRAINT IF EXISTS nota_imagenes_pkey;
ALTER TABLE IF EXISTS ONLY public.nota_categorias DROP CONSTRAINT IF EXISTS nota_categorias_pkey;
ALTER TABLE IF EXISTS ONLY public.modulos_profesionales DROP CONSTRAINT IF EXISTS modulos_profesionales_pkey;
ALTER TABLE IF EXISTS ONLY public.migrations DROP CONSTRAINT IF EXISTS migrations_pkey;
ALTER TABLE IF EXISTS ONLY public.jobs DROP CONSTRAINT IF EXISTS jobs_pkey;
ALTER TABLE IF EXISTS ONLY public.job_batches DROP CONSTRAINT IF EXISTS job_batches_pkey;
ALTER TABLE IF EXISTS ONLY public.failed_jobs DROP CONSTRAINT IF EXISTS failed_jobs_uuid_unique;
ALTER TABLE IF EXISTS ONLY public.failed_jobs DROP CONSTRAINT IF EXISTS failed_jobs_pkey;
ALTER TABLE IF EXISTS ONLY public.expediente_efsrt DROP CONSTRAINT IF EXISTS expediente_efsrt_pkey;
ALTER TABLE IF EXISTS ONLY public.evidencias_efsrt DROP CONSTRAINT IF EXISTS evidencias_efsrt_pkey;
ALTER TABLE IF EXISTS ONLY public.eventos DROP CONSTRAINT IF EXISTS eventos_pkey;
ALTER TABLE IF EXISTS ONLY public.estudiantes DROP CONSTRAINT IF EXISTS estudiantes_pkey;
ALTER TABLE IF EXISTS ONLY public.estudiantes DROP CONSTRAINT IF EXISTS estudiantes_dni_key;
ALTER TABLE IF EXISTS ONLY public.empresas_convenio DROP CONSTRAINT IF EXISTS empresas_convenio_ruc_key;
ALTER TABLE IF EXISTS ONLY public.empresas_convenio DROP CONSTRAINT IF EXISTS empresas_convenio_pkey;
ALTER TABLE IF EXISTS ONLY public.empresa_representantes DROP CONSTRAINT IF EXISTS empresa_representantes_pkey;
ALTER TABLE IF EXISTS ONLY public.documentos DROP CONSTRAINT IF EXISTS documentos_pkey;
ALTER TABLE IF EXISTS ONLY public.docentes DROP CONSTRAINT IF EXISTS docentes_pkey;
ALTER TABLE IF EXISTS ONLY public.docentes DROP CONSTRAINT IF EXISTS docentes_id_usuario_key;
ALTER TABLE IF EXISTS ONLY public.docentes DROP CONSTRAINT IF EXISTS docentes_codigo_key;
ALTER TABLE IF EXISTS ONLY public.contactos DROP CONSTRAINT IF EXISTS contactos_pkey;
ALTER TABLE IF EXISTS ONLY public.constancias_emitidas DROP CONSTRAINT IF EXISTS constancias_emitidas_pkey;
ALTER TABLE IF EXISTS ONLY public.constancias_emitidas DROP CONSTRAINT IF EXISTS constancias_emitidas_codigo_documento_key;
ALTER TABLE IF EXISTS ONLY public.carpetas DROP CONSTRAINT IF EXISTS carpetas_pkey;
ALTER TABLE IF EXISTS ONLY public.calendario_tareas DROP CONSTRAINT IF EXISTS calendario_tareas_pkey;
ALTER TABLE IF EXISTS ONLY public.calendario_notas DROP CONSTRAINT IF EXISTS calendario_notas_pkey;
ALTER TABLE IF EXISTS ONLY public.cache DROP CONSTRAINT IF EXISTS cache_pkey;
ALTER TABLE IF EXISTS ONLY public.cache_locks DROP CONSTRAINT IF EXISTS cache_locks_pkey;
ALTER TABLE IF EXISTS ONLY public.asignacion_asesores DROP CONSTRAINT IF EXISTS asignacion_asesores_pkey;
ALTER TABLE IF EXISTS ONLY public.app_datos DROP CONSTRAINT IF EXISTS app_datos_pkey;
ALTER TABLE IF EXISTS ONLY public.app_datos DROP CONSTRAINT IF EXISTS app_datos_id_usuario_aplicacion_unique;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.personal_access_tokens ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.migrations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.jobs ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.failed_jobs ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.docentes ALTER COLUMN id_docente DROP DEFAULT;
ALTER TABLE IF EXISTS public.app_datos ALTER COLUMN id_dato DROP DEFAULT;
DROP VIEW IF EXISTS public.v_proyectos_resumen;
DROP VIEW IF EXISTS public.v_proyectos;
DROP VIEW IF EXISTS public.v_notas;
DROP VIEW IF EXISTS public.v_explorador;
DROP TABLE IF EXISTS public.usuarios;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.sessions;
DROP TABLE IF EXISTS public.roles;
DROP TABLE IF EXISTS public.proyectos;
DROP SEQUENCE IF EXISTS public.personal_access_tokens_id_seq;
DROP TABLE IF EXISTS public.personal_access_tokens;
DROP TABLE IF EXISTS public.password_reset_tokens;
DROP TABLE IF EXISTS public.notifications;
DROP TABLE IF EXISTS public.notas;
DROP TABLE IF EXISTS public.nota_items;
DROP TABLE IF EXISTS public.nota_imagenes;
DROP TABLE IF EXISTS public.nota_categorias;
DROP TABLE IF EXISTS public.modulos_profesionales;
DROP SEQUENCE IF EXISTS public.migrations_id_seq;
DROP TABLE IF EXISTS public.migrations;
DROP SEQUENCE IF EXISTS public.jobs_id_seq;
DROP TABLE IF EXISTS public.jobs;
DROP TABLE IF EXISTS public.job_batches;
DROP SEQUENCE IF EXISTS public.failed_jobs_id_seq;
DROP TABLE IF EXISTS public.failed_jobs;
DROP TABLE IF EXISTS public.expediente_efsrt;
DROP TABLE IF EXISTS public.evidencias_efsrt;
DROP TABLE IF EXISTS public.eventos;
DROP TABLE IF EXISTS public.estudiantes;
DROP TABLE IF EXISTS public.empresas_convenio;
DROP TABLE IF EXISTS public.empresa_representantes;
DROP TABLE IF EXISTS public.documentos;
DROP SEQUENCE IF EXISTS public.docentes_id_docente_seq;
DROP TABLE IF EXISTS public.docentes;
DROP TABLE IF EXISTS public.contactos;
DROP TABLE IF EXISTS public.constancias_emitidas;
DROP TABLE IF EXISTS public.carpetas;
DROP TABLE IF EXISTS public.calendario_tareas;
DROP TABLE IF EXISTS public.calendario_notas;
DROP TABLE IF EXISTS public.cache_locks;
DROP TABLE IF EXISTS public.cache;
DROP TABLE IF EXISTS public.asignacion_asesores;
DROP SEQUENCE IF EXISTS public.app_datos_id_dato_seq;
DROP TABLE IF EXISTS public.app_datos;
DROP FUNCTION IF EXISTS public.set_updated_at();
--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END $$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: app_datos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.app_datos (
    id_dato bigint NOT NULL,
    id_usuario bigint NOT NULL,
    aplicacion character varying(32) NOT NULL,
    datos json NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: app_datos_id_dato_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.app_datos_id_dato_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: app_datos_id_dato_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.app_datos_id_dato_seq OWNED BY public.app_datos.id_dato;


--
-- Name: asignacion_asesores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.asignacion_asesores (
    id_asignacion bigint NOT NULL,
    id_docente bigint NOT NULL,
    id_estudiante bigint NOT NULL,
    id_modulo bigint NOT NULL,
    periodo_academico character varying(20) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: asignacion_asesores_id_asignacion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.asignacion_asesores ALTER COLUMN id_asignacion ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.asignacion_asesores_id_asignacion_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: cache; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cache (
    key character varying(255) NOT NULL,
    value text NOT NULL,
    expiration bigint NOT NULL
);


--
-- Name: cache_locks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cache_locks (
    key character varying(255) NOT NULL,
    owner character varying(255) NOT NULL,
    expiration bigint NOT NULL
);


--
-- Name: calendario_notas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.calendario_notas (
    id_usuario bigint NOT NULL,
    contenido text DEFAULT ''::text NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: calendario_tareas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.calendario_tareas (
    id_tarea bigint NOT NULL,
    id_usuario bigint NOT NULL,
    texto character varying(255) NOT NULL,
    hecha boolean DEFAULT false NOT NULL,
    orden integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: calendario_tareas_id_tarea_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.calendario_tareas ALTER COLUMN id_tarea ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.calendario_tareas_id_tarea_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: carpetas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.carpetas (
    id_carpeta bigint NOT NULL,
    id_usuario bigint NOT NULL,
    id_carpeta_padre bigint,
    nombre character varying(100) NOT NULL,
    icono character varying(30) DEFAULT 'folder'::character varying NOT NULL,
    color character varying(7) DEFAULT '#2563eb'::character varying NOT NULL,
    eliminada_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_carpeta_no_es_su_padre CHECK ((id_carpeta_padre IS DISTINCT FROM id_carpeta))
);


--
-- Name: carpetas_id_carpeta_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.carpetas ALTER COLUMN id_carpeta ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.carpetas_id_carpeta_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: constancias_emitidas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.constancias_emitidas (
    id_constancia bigint NOT NULL,
    id_estudiante bigint NOT NULL,
    id_modulo bigint NOT NULL,
    id_administrador bigint NOT NULL,
    codigo_documento character varying(50) NOT NULL,
    tipo_emision character varying(20) DEFAULT 'Original'::character varying,
    fecha_emision timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    ruta_archivo_pdf character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    id_expediente bigint,
    CONSTRAINT constancias_emitidas_tipo_emision_check CHECK (((tipo_emision)::text = ANY (ARRAY[('Original'::character varying)::text, ('Duplicado'::character varying)::text])))
);


--
-- Name: constancias_emitidas_id_constancia_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.constancias_emitidas ALTER COLUMN id_constancia ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.constancias_emitidas_id_constancia_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: contactos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contactos (
    id_contacto bigint NOT NULL,
    id_usuario bigint NOT NULL,
    id_empresa bigint,
    nombres character varying(100) NOT NULL,
    apellidos character varying(100),
    cargo character varying(100),
    correo character varying(150),
    telefono character varying(20),
    notas text,
    favorito boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: contactos_id_contacto_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.contactos ALTER COLUMN id_contacto ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.contactos_id_contacto_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: docentes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.docentes (
    id_docente bigint NOT NULL,
    id_usuario bigint NOT NULL,
    codigo character varying(20) NOT NULL,
    departamento character varying(100),
    grado character varying(150),
    especialidad character varying(150),
    condicion character varying(100),
    telefono character varying(20),
    capacidad smallint DEFAULT 12 NOT NULL,
    sede character varying(100),
    biografia text,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: docentes_id_docente_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.docentes_id_docente_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: docentes_id_docente_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.docentes_id_docente_seq OWNED BY public.docentes.id_docente;


--
-- Name: documentos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.documentos (
    id_documento bigint NOT NULL,
    id_usuario bigint NOT NULL,
    id_carpeta bigint,
    nombre character varying(150) NOT NULL,
    extension character varying(10),
    mime_type character varying(100),
    tamano_bytes bigint DEFAULT 0 NOT NULL,
    ruta_archivo character varying(255) NOT NULL,
    eliminado_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_documento_tamano CHECK ((tamano_bytes >= 0))
);


--
-- Name: documentos_id_documento_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.documentos ALTER COLUMN id_documento ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.documentos_id_documento_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: empresa_representantes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.empresa_representantes (
    id_representante_empresa bigint NOT NULL,
    id_empresa bigint NOT NULL,
    nombre character varying(150) NOT NULL,
    cargo character varying(100),
    telefono character varying(50),
    correo character varying(150),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: empresa_representantes_id_representante_empresa_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.empresa_representantes ALTER COLUMN id_representante_empresa ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.empresa_representantes_id_representante_empresa_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: empresas_convenio; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.empresas_convenio (
    id_empresa bigint NOT NULL,
    ruc character varying(20) NOT NULL,
    razon_social character varying(150) NOT NULL,
    estado_convenio character varying(20) DEFAULT 'Activo'::character varying,
    documento_convenio_ruta character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    estado character varying(30),
    condicion character varying(30),
    tipo_contribuyente character varying(100),
    departamento character varying(100),
    provincia character varying(100),
    distrito character varying(100),
    ubigeo character varying(6),
    telefono character varying(50),
    correo_electronico character varying(255),
    direccion character varying(500),
    id_representante_empresa bigint,
    CONSTRAINT empresas_convenio_estado_convenio_check CHECK (((estado_convenio)::text = ANY (ARRAY[('Activo'::character varying)::text, ('Vencido'::character varying)::text, ('Suspendido'::character varying)::text])))
);


--
-- Name: empresas_convenio_id_empresa_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.empresas_convenio ALTER COLUMN id_empresa ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.empresas_convenio_id_empresa_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: estudiantes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.estudiantes (
    id_estudiante bigint NOT NULL,
    dni character varying(15) NOT NULL,
    nombres character varying(100) NOT NULL,
    apellidos character varying(100) NOT NULL,
    programa_estudios character varying(100) DEFAULT 'Diseño y Programación Web'::character varying,
    semestre character varying(20) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    correo character varying(100),
    telefono character varying(20),
    direccion character varying(150),
    estado character varying(50) DEFAULT 'Al día'::character varying,
    foto_url character varying(255)
);


--
-- Name: estudiantes_id_estudiante_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.estudiantes ALTER COLUMN id_estudiante ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.estudiantes_id_estudiante_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: eventos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.eventos (
    id_evento bigint NOT NULL,
    id_usuario bigint NOT NULL,
    id_empresa bigint,
    id_estudiante bigint,
    titulo character varying(150) NOT NULL,
    nota text,
    tipo character varying(10) DEFAULT 'Reunión'::character varying NOT NULL,
    fecha date NOT NULL,
    hora_inicio time without time zone NOT NULL,
    hora_fin time without time zone NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_evento_horas CHECK ((hora_fin > hora_inicio)),
    CONSTRAINT chk_evento_tipo CHECK (((tipo)::text = ANY (ARRAY[('Reunión'::character varying)::text, ('Entrega'::character varying)::text, ('Visita'::character varying)::text, ('Otro'::character varying)::text])))
);


--
-- Name: eventos_id_evento_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.eventos ALTER COLUMN id_evento ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.eventos_id_evento_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: evidencias_efsrt; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.evidencias_efsrt (
    id_evidencia bigint NOT NULL,
    id_expediente bigint NOT NULL,
    tipo_evidencia character varying(50) NOT NULL,
    titulo_evidencia character varying(150) NOT NULL,
    ruta_archivo_o_url character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT evidencias_efsrt_tipo_evidencia_check CHECK (((tipo_evidencia)::text = ANY ((ARRAY['Ficha Asistencia'::character varying, 'Informe Semanal'::character varying, 'Evaluación Empresa'::character varying, 'Enlace Repositorio Web'::character varying, 'Bitácora semanal'::character varying, 'Informe parcial'::character varying, 'Informe final'::character varying])::text[])))
);


--
-- Name: evidencias_efsrt_id_evidencia_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.evidencias_efsrt ALTER COLUMN id_evidencia ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.evidencias_efsrt_id_evidencia_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: expediente_efsrt; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.expediente_efsrt (
    id_expediente bigint NOT NULL,
    id_estudiante bigint NOT NULL,
    id_modulo bigint NOT NULL,
    id_empresa bigint,
    id_docente_asesor bigint NOT NULL,
    horas_acumuladas integer DEFAULT 0,
    estado_efsrt character varying(30) DEFAULT 'No efectuó'::character varying,
    portafolio_fisico_revisado boolean DEFAULT false,
    observaciones text,
    fecha_validacion timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    fecha_inicio date,
    id_representante_empresa bigint,
    fecha_fin date,
    nota numeric(5,2),
    detalle_evaluacion json,
    CONSTRAINT expediente_efsrt_estado_efsrt_check CHECK (((estado_efsrt IS NULL) OR ((estado_efsrt)::text = ANY (ARRAY[('No efectuó'::character varying)::text, ('Por verificar'::character varying)::text, ('En proceso'::character varying)::text, ('En evaluación'::character varying)::text, ('Observado'::character varying)::text, ('Aprobado'::character varying)::text, ('Verificado'::character varying)::text, ('Completado'::character varying)::text, ('Cerrado'::character varying)::text])))),
    CONSTRAINT expediente_efsrt_horas_acumuladas_check CHECK ((horas_acumuladas >= 0))
);


--
-- Name: expediente_efsrt_id_expediente_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.expediente_efsrt ALTER COLUMN id_expediente ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.expediente_efsrt_id_expediente_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: failed_jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.failed_jobs (
    id bigint NOT NULL,
    uuid character varying(255) NOT NULL,
    connection character varying(255) NOT NULL,
    queue character varying(255) NOT NULL,
    payload text NOT NULL,
    exception text NOT NULL,
    failed_at timestamp(0) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: failed_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.failed_jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: failed_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.failed_jobs_id_seq OWNED BY public.failed_jobs.id;


--
-- Name: job_batches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_batches (
    id character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    total_jobs integer NOT NULL,
    pending_jobs integer NOT NULL,
    failed_jobs integer NOT NULL,
    failed_job_ids text NOT NULL,
    options text,
    cancelled_at integer,
    created_at integer NOT NULL,
    finished_at integer
);


--
-- Name: jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.jobs (
    id bigint NOT NULL,
    queue character varying(255) NOT NULL,
    payload text NOT NULL,
    attempts smallint NOT NULL,
    reserved_at integer,
    available_at integer NOT NULL,
    created_at integer NOT NULL
);


--
-- Name: jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.jobs_id_seq OWNED BY public.jobs.id;


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    migration character varying(255) NOT NULL,
    batch integer NOT NULL
);


--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: modulos_profesionales; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.modulos_profesionales (
    id_modulo bigint NOT NULL,
    numero_modulo integer NOT NULL,
    nombre_modulo character varying(150) NOT NULL,
    horas_requeridas integer DEFAULT 160 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT modulos_profesionales_horas_requeridas_check CHECK ((horas_requeridas > 0)),
    CONSTRAINT modulos_profesionales_numero_modulo_check CHECK (((numero_modulo >= 1) AND (numero_modulo <= 3)))
);


--
-- Name: modulos_profesionales_id_modulo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.modulos_profesionales ALTER COLUMN id_modulo ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.modulos_profesionales_id_modulo_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: nota_categorias; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nota_categorias (
    id_categoria bigint NOT NULL,
    nombre character varying(50) NOT NULL,
    color character varying(7) DEFAULT '#94a3b8'::character varying NOT NULL,
    orden smallint DEFAULT 0 NOT NULL
);


--
-- Name: nota_categorias_id_categoria_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.nota_categorias ALTER COLUMN id_categoria ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.nota_categorias_id_categoria_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: nota_imagenes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nota_imagenes (
    id_imagen bigint NOT NULL,
    id_nota bigint NOT NULL,
    nombre character varying(150),
    ruta character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: nota_imagenes_id_imagen_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.nota_imagenes ALTER COLUMN id_imagen ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.nota_imagenes_id_imagen_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: nota_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nota_items (
    id_item bigint NOT NULL,
    id_nota bigint NOT NULL,
    texto character varying(255) NOT NULL,
    hecho boolean DEFAULT false NOT NULL,
    orden integer DEFAULT 0 NOT NULL
);


--
-- Name: nota_items_id_item_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.nota_items ALTER COLUMN id_item ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.nota_items_id_item_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: notas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notas (
    id_nota bigint NOT NULL,
    id_usuario bigint NOT NULL,
    id_categoria bigint,
    titulo character varying(150),
    contenido text,
    tipo character varying(10) DEFAULT 'texto'::character varying NOT NULL,
    fijada boolean DEFAULT false NOT NULL,
    archivada boolean DEFAULT false NOT NULL,
    eliminada_at timestamp with time zone,
    orden integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_nota_tipo CHECK (((tipo)::text = ANY (ARRAY[('texto'::character varying)::text, ('checklist'::character varying)::text])))
);


--
-- Name: notas_id_nota_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.notas ALTER COLUMN id_nota ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.notas_id_nota_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id uuid NOT NULL,
    type character varying(255) NOT NULL,
    notifiable_type character varying(255) NOT NULL,
    notifiable_id bigint NOT NULL,
    data json NOT NULL,
    read_at timestamp(0) without time zone,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: password_reset_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.password_reset_tokens (
    email character varying(255) NOT NULL,
    token character varying(255) NOT NULL,
    created_at timestamp(0) without time zone
);


--
-- Name: personal_access_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.personal_access_tokens (
    id bigint NOT NULL,
    tokenable_type character varying(255) NOT NULL,
    tokenable_id bigint NOT NULL,
    name text NOT NULL,
    token character varying(64) NOT NULL,
    abilities text,
    last_used_at timestamp(0) without time zone,
    expires_at timestamp(0) without time zone,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.personal_access_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.personal_access_tokens_id_seq OWNED BY public.personal_access_tokens.id;


--
-- Name: proyectos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.proyectos (
    id_proyecto bigint NOT NULL,
    id_usuario bigint NOT NULL,
    id_empresa bigint NOT NULL,
    id_estudiante bigint NOT NULL,
    id_modulo bigint,
    titulo character varying(150) NOT NULL,
    descripcion text,
    estado character varying(20) DEFAULT 'Por iniciar'::character varying NOT NULL,
    avance smallint DEFAULT 0 NOT NULL,
    fecha_limite date,
    orden integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_proyecto_avance CHECK (((avance >= 0) AND (avance <= 100))),
    CONSTRAINT chk_proyecto_estado CHECK (((estado)::text = ANY (ARRAY[('Por iniciar'::character varying)::text, ('En curso'::character varying)::text, ('En revisión'::character varying)::text, ('Finalizado'::character varying)::text])))
);


--
-- Name: proyectos_id_proyecto_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.proyectos ALTER COLUMN id_proyecto ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.proyectos_id_proyecto_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id_rol bigint NOT NULL,
    nombre_rol character varying(50) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp(0) without time zone
);


--
-- Name: roles_id_rol_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.roles ALTER COLUMN id_rol ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.roles_id_rol_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    id character varying(255) NOT NULL,
    user_id bigint,
    ip_address character varying(45),
    user_agent text,
    payload text NOT NULL,
    last_activity integer NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    email_verified_at timestamp(0) without time zone,
    password character varying(255) NOT NULL,
    remember_token character varying(100),
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios (
    id_usuario bigint NOT NULL,
    dni character varying(15) NOT NULL,
    nombres character varying(100) NOT NULL,
    apellidos character varying(100) NOT NULL,
    correo character varying(150) NOT NULL,
    contrasena_hash character varying(255) NOT NULL,
    estado_cuenta character varying(20) DEFAULT 'Activo'::character varying,
    id_rol bigint NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    foto_perfil character varying(255),
    telefono character varying(20),
    preferencias_notificaciones json,
    CONSTRAINT usuarios_estado_cuenta_check CHECK (((estado_cuenta)::text = ANY (ARRAY[('Activo'::character varying)::text, ('Suspendido'::character varying)::text, ('Inactivo'::character varying)::text])))
);


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.usuarios ALTER COLUMN id_usuario ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.usuarios_id_usuario_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: v_explorador; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_explorador WITH (security_invoker='true') AS
 SELECT 'carpeta'::text AS clase,
    f.id_carpeta AS id,
    f.id_usuario,
    f.id_carpeta_padre AS id_padre,
    f.nombre,
    'Carpeta'::text AS tipo,
    NULL::character varying AS extension,
    NULL::bigint AS tamano_bytes,
    (( SELECT count(*) AS count
           FROM public.carpetas h
          WHERE ((h.id_carpeta_padre = f.id_carpeta) AND (h.eliminada_at IS NULL))) + ( SELECT count(*) AS count
           FROM public.documentos d
          WHERE ((d.id_carpeta = f.id_carpeta) AND (d.eliminado_at IS NULL)))) AS elementos,
    f.icono,
    f.color,
    f.updated_at AS modificado,
    f.eliminada_at
   FROM public.carpetas f
UNION ALL
 SELECT 'documento'::text AS clase,
    d.id_documento AS id,
    d.id_usuario,
    d.id_carpeta AS id_padre,
    d.nombre,
        CASE lower((COALESCE(d.extension, ''::character varying))::text)
            WHEN 'xlsx'::text THEN 'Documento Excel'::text
            WHEN 'xls'::text THEN 'Documento Excel'::text
            WHEN 'docx'::text THEN 'Documento Word'::text
            WHEN 'doc'::text THEN 'Documento Word'::text
            WHEN 'pdf'::text THEN 'Documento PDF'::text
            WHEN 'pptx'::text THEN 'Presentación'::text
            WHEN 'png'::text THEN 'Imagen'::text
            WHEN 'jpg'::text THEN 'Imagen'::text
            WHEN 'jpeg'::text THEN 'Imagen'::text
            WHEN 'webp'::text THEN 'Imagen'::text
            ELSE 'Archivo'::text
        END AS tipo,
    d.extension,
    d.tamano_bytes,
    NULL::bigint AS elementos,
    NULL::character varying AS icono,
    NULL::character varying AS color,
    d.updated_at AS modificado,
    d.eliminado_at AS eliminada_at
   FROM public.documentos d;


--
-- Name: v_notas; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_notas WITH (security_invoker='true') AS
 SELECT n.id_nota,
    n.id_usuario,
    n.id_categoria,
    n.titulo,
    n.contenido,
    n.tipo,
    n.fijada,
    n.archivada,
    n.eliminada_at,
    n.orden,
    n.created_at,
    n.updated_at,
    c.nombre AS categoria,
    c.color AS categoria_color,
    ( SELECT count(*) AS count
           FROM public.nota_items i
          WHERE (i.id_nota = n.id_nota)) AS items_total,
    ( SELECT count(*) AS count
           FROM public.nota_items i
          WHERE ((i.id_nota = n.id_nota) AND i.hecho)) AS items_hechos
   FROM (public.notas n
     LEFT JOIN public.nota_categorias c ON ((c.id_categoria = n.id_categoria)));


--
-- Name: v_proyectos; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_proyectos WITH (security_invoker='true') AS
 SELECT p.id_proyecto,
    p.id_usuario,
    p.titulo,
    p.descripcion,
    p.estado,
    p.avance,
    p.fecha_limite,
    p.orden,
    p.id_empresa,
    e.razon_social AS entidad,
    p.id_estudiante,
    (((s.nombres)::text || ' '::text) || (s.apellidos)::text) AS alumno,
    p.id_modulo,
    p.created_at,
    p.updated_at,
    (p.fecha_limite - CURRENT_DATE) AS dias_restantes,
    (((p.estado)::text <> 'Finalizado'::text) AND (p.fecha_limite < CURRENT_DATE)) AS vencido,
    (((p.estado)::text <> 'Finalizado'::text) AND ((p.fecha_limite >= CURRENT_DATE) AND (p.fecha_limite <= (CURRENT_DATE + 7)))) AS por_vencer
   FROM ((public.proyectos p
     JOIN public.empresas_convenio e ON ((e.id_empresa = p.id_empresa)))
     JOIN public.estudiantes s ON ((s.id_estudiante = p.id_estudiante)));


--
-- Name: v_proyectos_resumen; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_proyectos_resumen WITH (security_invoker='true') AS
 SELECT id_usuario,
    count(*) AS total,
    COALESCE(round(avg(avance)), (0)::numeric) AS avance_promedio,
    count(*) FILTER (WHERE ((estado)::text = 'Por iniciar'::text)) AS por_iniciar,
    count(*) FILTER (WHERE ((estado)::text = 'En curso'::text)) AS en_curso,
    count(*) FILTER (WHERE ((estado)::text = 'En revisión'::text)) AS en_revision,
    count(*) FILTER (WHERE ((estado)::text = 'Finalizado'::text)) AS finalizado,
    count(*) FILTER (WHERE por_vencer) AS por_vencer
   FROM public.v_proyectos
  GROUP BY id_usuario;


--
-- Name: app_datos id_dato; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_datos ALTER COLUMN id_dato SET DEFAULT nextval('public.app_datos_id_dato_seq'::regclass);


--
-- Name: docentes id_docente; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.docentes ALTER COLUMN id_docente SET DEFAULT nextval('public.docentes_id_docente_seq'::regclass);


--
-- Name: failed_jobs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.failed_jobs ALTER COLUMN id SET DEFAULT nextval('public.failed_jobs_id_seq'::regclass);


--
-- Name: jobs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs ALTER COLUMN id SET DEFAULT nextval('public.jobs_id_seq'::regclass);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: personal_access_tokens id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.personal_access_tokens ALTER COLUMN id SET DEFAULT nextval('public.personal_access_tokens_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: app_datos app_datos_id_usuario_aplicacion_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_datos
    ADD CONSTRAINT app_datos_id_usuario_aplicacion_unique UNIQUE (id_usuario, aplicacion);


--
-- Name: app_datos app_datos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_datos
    ADD CONSTRAINT app_datos_pkey PRIMARY KEY (id_dato);


--
-- Name: asignacion_asesores asignacion_asesores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.asignacion_asesores
    ADD CONSTRAINT asignacion_asesores_pkey PRIMARY KEY (id_asignacion);


--
-- Name: cache_locks cache_locks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cache_locks
    ADD CONSTRAINT cache_locks_pkey PRIMARY KEY (key);


--
-- Name: cache cache_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cache
    ADD CONSTRAINT cache_pkey PRIMARY KEY (key);


--
-- Name: calendario_notas calendario_notas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calendario_notas
    ADD CONSTRAINT calendario_notas_pkey PRIMARY KEY (id_usuario);


--
-- Name: calendario_tareas calendario_tareas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calendario_tareas
    ADD CONSTRAINT calendario_tareas_pkey PRIMARY KEY (id_tarea);


--
-- Name: carpetas carpetas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carpetas
    ADD CONSTRAINT carpetas_pkey PRIMARY KEY (id_carpeta);


--
-- Name: constancias_emitidas constancias_emitidas_codigo_documento_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.constancias_emitidas
    ADD CONSTRAINT constancias_emitidas_codigo_documento_key UNIQUE (codigo_documento);


--
-- Name: constancias_emitidas constancias_emitidas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.constancias_emitidas
    ADD CONSTRAINT constancias_emitidas_pkey PRIMARY KEY (id_constancia);


--
-- Name: contactos contactos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contactos
    ADD CONSTRAINT contactos_pkey PRIMARY KEY (id_contacto);


--
-- Name: docentes docentes_codigo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.docentes
    ADD CONSTRAINT docentes_codigo_key UNIQUE (codigo);


--
-- Name: docentes docentes_id_usuario_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.docentes
    ADD CONSTRAINT docentes_id_usuario_key UNIQUE (id_usuario);


--
-- Name: docentes docentes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.docentes
    ADD CONSTRAINT docentes_pkey PRIMARY KEY (id_docente);


--
-- Name: documentos documentos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documentos
    ADD CONSTRAINT documentos_pkey PRIMARY KEY (id_documento);


--
-- Name: empresa_representantes empresa_representantes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.empresa_representantes
    ADD CONSTRAINT empresa_representantes_pkey PRIMARY KEY (id_representante_empresa);


--
-- Name: empresas_convenio empresas_convenio_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.empresas_convenio
    ADD CONSTRAINT empresas_convenio_pkey PRIMARY KEY (id_empresa);


--
-- Name: empresas_convenio empresas_convenio_ruc_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.empresas_convenio
    ADD CONSTRAINT empresas_convenio_ruc_key UNIQUE (ruc);


--
-- Name: estudiantes estudiantes_dni_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estudiantes
    ADD CONSTRAINT estudiantes_dni_key UNIQUE (dni);


--
-- Name: estudiantes estudiantes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estudiantes
    ADD CONSTRAINT estudiantes_pkey PRIMARY KEY (id_estudiante);


--
-- Name: eventos eventos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos
    ADD CONSTRAINT eventos_pkey PRIMARY KEY (id_evento);


--
-- Name: evidencias_efsrt evidencias_efsrt_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evidencias_efsrt
    ADD CONSTRAINT evidencias_efsrt_pkey PRIMARY KEY (id_evidencia);


--
-- Name: expediente_efsrt expediente_efsrt_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expediente_efsrt
    ADD CONSTRAINT expediente_efsrt_pkey PRIMARY KEY (id_expediente);


--
-- Name: failed_jobs failed_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_pkey PRIMARY KEY (id);


--
-- Name: failed_jobs failed_jobs_uuid_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_uuid_unique UNIQUE (uuid);


--
-- Name: job_batches job_batches_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_batches
    ADD CONSTRAINT job_batches_pkey PRIMARY KEY (id);


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: modulos_profesionales modulos_profesionales_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.modulos_profesionales
    ADD CONSTRAINT modulos_profesionales_pkey PRIMARY KEY (id_modulo);


--
-- Name: nota_categorias nota_categorias_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nota_categorias
    ADD CONSTRAINT nota_categorias_pkey PRIMARY KEY (id_categoria);


--
-- Name: nota_imagenes nota_imagenes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nota_imagenes
    ADD CONSTRAINT nota_imagenes_pkey PRIMARY KEY (id_imagen);


--
-- Name: nota_items nota_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nota_items
    ADD CONSTRAINT nota_items_pkey PRIMARY KEY (id_item);


--
-- Name: notas notas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notas
    ADD CONSTRAINT notas_pkey PRIMARY KEY (id_nota);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (email);


--
-- Name: personal_access_tokens personal_access_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_pkey PRIMARY KEY (id);


--
-- Name: personal_access_tokens personal_access_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_token_unique UNIQUE (token);


--
-- Name: proyectos proyectos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyectos
    ADD CONSTRAINT proyectos_pkey PRIMARY KEY (id_proyecto);


--
-- Name: roles roles_nombre_rol_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_nombre_rol_key UNIQUE (nombre_rol);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id_rol);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: expediente_efsrt uq_estudiante_modulo_efsrt; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expediente_efsrt
    ADD CONSTRAINT uq_estudiante_modulo_efsrt UNIQUE (id_estudiante, id_modulo);


--
-- Name: asignacion_asesores uq_estudiante_modulo_periodo; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.asignacion_asesores
    ADD CONSTRAINT uq_estudiante_modulo_periodo UNIQUE (id_estudiante, id_modulo, periodo_academico);


--
-- Name: nota_categorias uq_nota_categoria_nombre; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nota_categorias
    ADD CONSTRAINT uq_nota_categoria_nombre UNIQUE (nombre);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: usuarios usuarios_correo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_correo_key UNIQUE (correo);


--
-- Name: usuarios usuarios_dni_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_dni_key UNIQUE (dni);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id_usuario);


--
-- Name: cache_expiration_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX cache_expiration_index ON public.cache USING btree (expiration);


--
-- Name: cache_locks_expiration_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX cache_locks_expiration_index ON public.cache_locks USING btree (expiration);


--
-- Name: failed_jobs_connection_queue_failed_at_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX failed_jobs_connection_queue_failed_at_index ON public.failed_jobs USING btree (connection, queue, failed_at);


--
-- Name: idx_asignacion_docente; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_asignacion_docente ON public.asignacion_asesores USING btree (id_docente);


--
-- Name: idx_asignacion_estudiante; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_asignacion_estudiante ON public.asignacion_asesores USING btree (id_estudiante);


--
-- Name: idx_constancias_estudiante; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_constancias_estudiante ON public.constancias_emitidas USING btree (id_estudiante);


--
-- Name: idx_documentos_carpeta; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_documentos_carpeta ON public.documentos USING btree (id_carpeta);


--
-- Name: idx_estudiantes_dni_apellidos; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_estudiantes_dni_apellidos ON public.estudiantes USING btree (dni, apellidos);


--
-- Name: idx_eventos_usuario_fecha; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_usuario_fecha ON public.eventos USING btree (id_usuario, fecha, hora_inicio);


--
-- Name: idx_evidencias_expediente; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_evidencias_expediente ON public.evidencias_efsrt USING btree (id_expediente);


--
-- Name: idx_expediente_docente; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_expediente_docente ON public.expediente_efsrt USING btree (id_docente_asesor);


--
-- Name: idx_expediente_empresa; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_expediente_empresa ON public.expediente_efsrt USING btree (id_empresa);


--
-- Name: idx_expediente_estado; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_expediente_estado ON public.expediente_efsrt USING btree (estado_efsrt);


--
-- Name: idx_expediente_estudiante; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_expediente_estudiante ON public.expediente_efsrt USING btree (id_estudiante);


--
-- Name: idx_expediente_modulo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_expediente_modulo ON public.expediente_efsrt USING btree (id_modulo);


--
-- Name: idx_nota_imagenes_nota; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nota_imagenes_nota ON public.nota_imagenes USING btree (id_nota);


--
-- Name: idx_nota_items_nota; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nota_items_nota ON public.nota_items USING btree (id_nota, orden);


--
-- Name: idx_notas_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notas_usuario ON public.notas USING btree (id_usuario, archivada, eliminada_at);


--
-- Name: idx_proyectos_empresa; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_proyectos_empresa ON public.proyectos USING btree (id_empresa);


--
-- Name: idx_proyectos_estado; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_proyectos_estado ON public.proyectos USING btree (estado, orden);


--
-- Name: idx_proyectos_estudiante; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_proyectos_estudiante ON public.proyectos USING btree (id_estudiante);


--
-- Name: idx_proyectos_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_proyectos_usuario ON public.proyectos USING btree (id_usuario);


--
-- Name: idx_tareas_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tareas_usuario ON public.calendario_tareas USING btree (id_usuario, hecha, orden);


--
-- Name: idx_usuarios_rol; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_usuarios_rol ON public.usuarios USING btree (id_rol);


--
-- Name: jobs_queue_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX jobs_queue_index ON public.jobs USING btree (queue);


--
-- Name: notifications_notifiable_type_notifiable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX notifications_notifiable_type_notifiable_id_index ON public.notifications USING btree (notifiable_type, notifiable_id);


--
-- Name: personal_access_tokens_expires_at_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX personal_access_tokens_expires_at_index ON public.personal_access_tokens USING btree (expires_at);


--
-- Name: personal_access_tokens_tokenable_type_tokenable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX personal_access_tokens_tokenable_type_tokenable_id_index ON public.personal_access_tokens USING btree (tokenable_type, tokenable_id);


--
-- Name: sessions_last_activity_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_last_activity_index ON public.sessions USING btree (last_activity);


--
-- Name: sessions_user_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_user_id_index ON public.sessions USING btree (user_id);


--
-- Name: uq_carpeta_nombre; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_carpeta_nombre ON public.carpetas USING btree (id_usuario, COALESCE(id_carpeta_padre, (0)::bigint), lower((nombre)::text)) WHERE (eliminada_at IS NULL);


--
-- Name: uq_contacto_correo; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_contacto_correo ON public.contactos USING btree (id_usuario, lower((correo)::text)) WHERE (correo IS NOT NULL);


--
-- Name: uq_documento_nombre; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_documento_nombre ON public.documentos USING btree (id_usuario, COALESCE(id_carpeta, (0)::bigint), lower((nombre)::text)) WHERE (eliminado_at IS NULL);


--
-- Name: uq_evento_repetido; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_evento_repetido ON public.eventos USING btree (id_usuario, fecha, hora_inicio, lower((titulo)::text));


--
-- Name: calendario_notas trg_calendario_notas_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_calendario_notas_updated BEFORE UPDATE ON public.calendario_notas FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: carpetas trg_carpetas_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_carpetas_updated BEFORE UPDATE ON public.carpetas FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: contactos trg_contactos_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_contactos_updated BEFORE UPDATE ON public.contactos FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: documentos trg_documentos_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_documentos_updated BEFORE UPDATE ON public.documentos FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: eventos trg_eventos_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_eventos_updated BEFORE UPDATE ON public.eventos FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: notas trg_notas_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_notas_updated BEFORE UPDATE ON public.notas FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: proyectos trg_proyectos_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_proyectos_updated BEFORE UPDATE ON public.proyectos FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: constancias_emitidas constancias_emitidas_id_expediente_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.constancias_emitidas
    ADD CONSTRAINT constancias_emitidas_id_expediente_foreign FOREIGN KEY (id_expediente) REFERENCES public.expediente_efsrt(id_expediente) ON DELETE SET NULL;


--
-- Name: docentes docentes_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.docentes
    ADD CONSTRAINT docentes_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE;


--
-- Name: empresa_representantes empresa_representantes_id_empresa_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.empresa_representantes
    ADD CONSTRAINT empresa_representantes_id_empresa_fkey FOREIGN KEY (id_empresa) REFERENCES public.empresas_convenio(id_empresa) ON DELETE CASCADE;


--
-- Name: empresas_convenio empresas_convenio_id_representante_empresa_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.empresas_convenio
    ADD CONSTRAINT empresas_convenio_id_representante_empresa_fkey FOREIGN KEY (id_representante_empresa) REFERENCES public.empresa_representantes(id_representante_empresa) ON DELETE SET NULL;


--
-- Name: asignacion_asesores fk_asig_docente; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.asignacion_asesores
    ADD CONSTRAINT fk_asig_docente FOREIGN KEY (id_docente) REFERENCES public.usuarios(id_usuario) ON DELETE RESTRICT;


--
-- Name: asignacion_asesores fk_asig_estudiante; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.asignacion_asesores
    ADD CONSTRAINT fk_asig_estudiante FOREIGN KEY (id_estudiante) REFERENCES public.estudiantes(id_estudiante) ON DELETE CASCADE;


--
-- Name: asignacion_asesores fk_asig_modulo; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.asignacion_asesores
    ADD CONSTRAINT fk_asig_modulo FOREIGN KEY (id_modulo) REFERENCES public.modulos_profesionales(id_modulo) ON DELETE RESTRICT;


--
-- Name: calendario_notas fk_calnota_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calendario_notas
    ADD CONSTRAINT fk_calnota_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: carpetas fk_carpeta_padre; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carpetas
    ADD CONSTRAINT fk_carpeta_padre FOREIGN KEY (id_carpeta_padre) REFERENCES public.carpetas(id_carpeta);


--
-- Name: carpetas fk_carpeta_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carpetas
    ADD CONSTRAINT fk_carpeta_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: constancias_emitidas fk_constancia_admin; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.constancias_emitidas
    ADD CONSTRAINT fk_constancia_admin FOREIGN KEY (id_administrador) REFERENCES public.usuarios(id_usuario) ON DELETE RESTRICT;


--
-- Name: constancias_emitidas fk_constancia_estudiante; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.constancias_emitidas
    ADD CONSTRAINT fk_constancia_estudiante FOREIGN KEY (id_estudiante) REFERENCES public.estudiantes(id_estudiante) ON DELETE RESTRICT;


--
-- Name: constancias_emitidas fk_constancia_modulo; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.constancias_emitidas
    ADD CONSTRAINT fk_constancia_modulo FOREIGN KEY (id_modulo) REFERENCES public.modulos_profesionales(id_modulo) ON DELETE RESTRICT;


--
-- Name: contactos fk_contacto_empresa; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contactos
    ADD CONSTRAINT fk_contacto_empresa FOREIGN KEY (id_empresa) REFERENCES public.empresas_convenio(id_empresa) ON DELETE SET NULL;


--
-- Name: contactos fk_contacto_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contactos
    ADD CONSTRAINT fk_contacto_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: documentos fk_documento_carpeta; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documentos
    ADD CONSTRAINT fk_documento_carpeta FOREIGN KEY (id_carpeta) REFERENCES public.carpetas(id_carpeta);


--
-- Name: documentos fk_documento_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documentos
    ADD CONSTRAINT fk_documento_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: expediente_efsrt fk_efsrt_docente; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expediente_efsrt
    ADD CONSTRAINT fk_efsrt_docente FOREIGN KEY (id_docente_asesor) REFERENCES public.usuarios(id_usuario) ON DELETE RESTRICT;


--
-- Name: expediente_efsrt fk_efsrt_empresa; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expediente_efsrt
    ADD CONSTRAINT fk_efsrt_empresa FOREIGN KEY (id_empresa) REFERENCES public.empresas_convenio(id_empresa) ON DELETE RESTRICT;


--
-- Name: expediente_efsrt fk_efsrt_estudiante; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expediente_efsrt
    ADD CONSTRAINT fk_efsrt_estudiante FOREIGN KEY (id_estudiante) REFERENCES public.estudiantes(id_estudiante) ON DELETE CASCADE;


--
-- Name: expediente_efsrt fk_efsrt_modulo; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expediente_efsrt
    ADD CONSTRAINT fk_efsrt_modulo FOREIGN KEY (id_modulo) REFERENCES public.modulos_profesionales(id_modulo) ON DELETE RESTRICT;


--
-- Name: expediente_efsrt fk_efsrt_representante_empresa; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expediente_efsrt
    ADD CONSTRAINT fk_efsrt_representante_empresa FOREIGN KEY (id_representante_empresa) REFERENCES public.empresa_representantes(id_representante_empresa) ON DELETE SET NULL;


--
-- Name: eventos fk_evento_empresa; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos
    ADD CONSTRAINT fk_evento_empresa FOREIGN KEY (id_empresa) REFERENCES public.empresas_convenio(id_empresa) ON DELETE SET NULL;


--
-- Name: eventos fk_evento_estudiante; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos
    ADD CONSTRAINT fk_evento_estudiante FOREIGN KEY (id_estudiante) REFERENCES public.estudiantes(id_estudiante) ON DELETE SET NULL;


--
-- Name: eventos fk_evento_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos
    ADD CONSTRAINT fk_evento_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: evidencias_efsrt fk_evidencia_expediente; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evidencias_efsrt
    ADD CONSTRAINT fk_evidencia_expediente FOREIGN KEY (id_expediente) REFERENCES public.expediente_efsrt(id_expediente) ON DELETE CASCADE;


--
-- Name: notas fk_nota_categoria; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notas
    ADD CONSTRAINT fk_nota_categoria FOREIGN KEY (id_categoria) REFERENCES public.nota_categorias(id_categoria) ON DELETE SET NULL;


--
-- Name: nota_imagenes fk_nota_imagen_nota; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nota_imagenes
    ADD CONSTRAINT fk_nota_imagen_nota FOREIGN KEY (id_nota) REFERENCES public.notas(id_nota) ON DELETE CASCADE;


--
-- Name: nota_items fk_nota_item_nota; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nota_items
    ADD CONSTRAINT fk_nota_item_nota FOREIGN KEY (id_nota) REFERENCES public.notas(id_nota) ON DELETE CASCADE;


--
-- Name: notas fk_nota_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notas
    ADD CONSTRAINT fk_nota_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: proyectos fk_proyecto_empresa; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyectos
    ADD CONSTRAINT fk_proyecto_empresa FOREIGN KEY (id_empresa) REFERENCES public.empresas_convenio(id_empresa);


--
-- Name: proyectos fk_proyecto_estudiante; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyectos
    ADD CONSTRAINT fk_proyecto_estudiante FOREIGN KEY (id_estudiante) REFERENCES public.estudiantes(id_estudiante);


--
-- Name: proyectos fk_proyecto_modulo; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyectos
    ADD CONSTRAINT fk_proyecto_modulo FOREIGN KEY (id_modulo) REFERENCES public.modulos_profesionales(id_modulo);


--
-- Name: proyectos fk_proyecto_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyectos
    ADD CONSTRAINT fk_proyecto_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: calendario_tareas fk_tarea_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calendario_tareas
    ADD CONSTRAINT fk_tarea_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: usuarios fk_usuario_rol; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol) REFERENCES public.roles(id_rol) ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict SwZ10rlh3ZfMwWI3lhAKi81ry37PUmt0yUhEv4QU5Cho2cGIazMxmm1Ke5gjZzN


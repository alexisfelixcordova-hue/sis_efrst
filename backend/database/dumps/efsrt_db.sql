--
-- PostgreSQL database dump
--

\restrict 69jpB8QU6I4N185hHTpZF4iJnQGP1gprp94JKKNzIbxWrxYXHZeihhWXOzbL1v3

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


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
    CONSTRAINT evidencias_efsrt_tipo_evidencia_check CHECK (((tipo_evidencia)::text = ANY (ARRAY[('Ficha Asistencia'::character varying)::text, ('Informe Semanal'::character varying)::text, ('Evaluación Empresa'::character varying)::text, ('Enlace Repositorio Web'::character varying)::text, ('Bitácora semanal'::character varying)::text, ('Informe parcial'::character varying)::text, ('Informe final'::character varying)::text])))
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
    CONSTRAINT expediente_efsrt_estado_efsrt_check CHECK (((estado_efsrt IS NULL) OR ((estado_efsrt)::text = ANY ((ARRAY['No efectuó'::character varying, 'Por verificar'::character varying, 'En proceso'::character varying, 'En evaluación'::character varying, 'Observado'::character varying, 'Aprobado'::character varying, 'Verificado'::character varying, 'Completado'::character varying, 'Cerrado'::character varying])::text[])))),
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
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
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
-- Data for Name: app_datos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.app_datos (id_dato, id_usuario, aplicacion, datos, created_at, updated_at) FROM stdin;
1	2	notas	[{"id":"17957528581928574","titulo":"Reuni\\u00f3n con asesor","tipo":"lista","contenido":null,"items":[{"id":"17957528569604275","texto":"Presentar avance de horas","hecho":false},{"id":"17957528569604745","texto":"Consultar dudas del informe","hecho":false},{"id":"17957528569605131","texto":"Revisar documentos pendientes","hecho":false},{"id":"17957528569608491","texto":"Acordar fecha de la pr\\u00f3xima reuni\\u00f3n","hecho":false}],"imagen":null,"categoria":"Pr\\u00e1cticas","fijada":false,"estado":"activa","creada":"2026-11-27T04:14:18.192Z","editada":"2026-11-27T04:14:18.192Z"}]	2026-11-27 04:14:19	2026-11-27 04:14:19
2	2	archivos	{"items":[{"id":"e5f4c589-d23b-4699-8a25-010e20036730","padre":null,"tipo":"archivo","nombre":"Manual_del_Programador_Gu\\u00eda.docx","tam":50540,"fecha":"2026-11-27","mime_type":"application\\/vnd.openxmlformats-officedocument.wordprocessingml.document","ruta_almacenamiento":"apps\\/2\\/e5f4c589-d23b-4699-8a25-010e20036730"}],"papelera":[]}	2026-11-27 04:14:24	2026-11-27 04:14:35
\.


--
-- Data for Name: asignacion_asesores; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.asignacion_asesores (id_asignacion, id_docente, id_estudiante, id_modulo, periodo_academico, created_at) FROM stdin;
9	23	29	3	2026-II	2026-11-23 02:47:38-05
10	23	100	3	2026-II	2026-11-23 02:47:38-05
11	23	101	3	2026-II	2026-11-23 02:47:38-05
12	23	104	3	2026-II	2026-11-23 02:47:38-05
13	23	102	3	2026-II	2026-11-23 02:47:38-05
14	23	98	3	2026-II	2026-11-23 02:47:38-05
23	23	100	1	2026-II	2026-11-23 04:31:31-05
24	23	101	1	2026-II	2026-11-23 04:31:31-05
27	23	98	1	2026-II	2026-11-23 04:31:31-05
28	22	106	1	2026-II	2026-11-26 23:41:10-05
29	22	104	1	2026-II	2026-11-26 23:41:10-05
30	22	102	1	2026-II	2026-11-26 23:41:10-05
43	2	105	1	2026-II	2026-11-27 04:13:35-05
49	24	29	1	2026-II	2026-11-27 23:06:54-05
50	24	30	1	2026-II	2026-11-27 23:06:54-05
\.


--
-- Data for Name: cache; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cache (key, value, expiration) FROM stdin;
\.


--
-- Data for Name: cache_locks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cache_locks (key, owner, expiration) FROM stdin;
\.


--
-- Data for Name: calendario_notas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.calendario_notas (id_usuario, contenido, updated_at) FROM stdin;
\.


--
-- Data for Name: calendario_tareas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.calendario_tareas (id_tarea, id_usuario, texto, hecha, orden, created_at) FROM stdin;
1	23	hola	t	1	2026-11-26 06:10:55-05
2	23	revison de calendario	t	2	2026-11-26 06:11:03-05
4	1	Enviar Regalos	f	2	2026-11-26 23:30:08-05
3	1	Saludar	t	1	2026-11-26 23:30:02-05
\.


--
-- Data for Name: carpetas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.carpetas (id_carpeta, id_usuario, id_carpeta_padre, nombre, icono, color, eliminada_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: constancias_emitidas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.constancias_emitidas (id_constancia, id_estudiante, id_modulo, id_administrador, codigo_documento, tipo_emision, fecha_emision, ruta_archivo_pdf, created_at) FROM stdin;
1	98	1	1	CONST-EFSRT-2026-GMX6	Original	2026-11-23 05:28:08-05	storage/constancias/constancia_CONST-EFSRT-2026-GMX6.pdf	2026-11-23 05:28:08-05
\.


--
-- Data for Name: contactos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contactos (id_contacto, id_usuario, id_empresa, nombres, apellidos, cargo, correo, telefono, notas, favorito, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: docentes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.docentes (id_docente, id_usuario, codigo, departamento, grado, especialidad, condicion, telefono, capacidad, sede, biografia, created_at, updated_at) FROM stdin;
3	2	DOC-2026-002	Computación e Informática	Ingeniero de Sistemas	Desarrollo Web y Bases de Datos	\N	+51 900 000 000	12	Campus Central – Sede Lima	\N	2026-11-08 19:23:04.765096	2026-11-08 19:23:04.765096
\.


--
-- Data for Name: documentos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.documentos (id_documento, id_usuario, id_carpeta, nombre, extension, mime_type, tamano_bytes, ruta_archivo, eliminado_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: empresa_representantes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.empresa_representantes (id_representante_empresa, id_empresa, nombre, cargo, telefono, correo, created_at, updated_at) FROM stdin;
1	2	Ana María Poma	Gerente de Proyectos Web	\N	\N	2026-11-27 17:08:46.779878-05	2026-11-27 17:08:46.779878-05
2	4	Carlos Mendoza	Líder Técnico	\N	\N	2026-11-27 17:08:46.779878-05	2026-11-27 17:08:46.779878-05
3	1	Elmas Capito	Líder Técnico / CTO	\N	\N	2026-11-27 17:08:46.779878-05	2026-11-27 17:08:46.779878-05
4	10	Franco	Asistente	41242332	Franco.gmriakl@sc.ocm	2026-11-27 22:43:17-05	2026-11-27 22:43:40-05
5	10	Pepito	Jefe	564728095	pepito@gmai.com	2026-11-27 22:44:10-05	2026-11-27 22:44:10-05
\.


--
-- Data for Name: empresas_convenio; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.empresas_convenio (id_empresa, ruc, razon_social, estado_convenio, documento_convenio_ruta, created_at, updated_at, estado, condicion, tipo_contribuyente, departamento, provincia, distrito, ubigeo, telefono, correo_electronico, direccion, id_representante_empresa) FROM stdin;
9	20552103816	AGROLIGHT PERU S.A.C.	Activo	\N	2026-11-27 03:21:22-05	2026-11-27 03:21:22-05	SUSPENSION TEMPORAL	HABIDO	\N	LIMA	LIMA	SANTA ANITA	150137	\N	\N	PJ. JORGE BASADRE NRO 158 URB. POP LA UNIVERSAL 2DA ET.	\N
1	20555123451	Software Center Huancayo S.A.C.	Suspendido	storage/convenios/convenio_sw_center.pdf	2026-10-29 15:23:20.25242-05	2026-11-04 21:00:41-05	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	3
2	20666987652	Soluciones Digitales Centro E.I.R.L.	Activo	storage/convenios/convenio_soluciones.pdf	2026-10-29 15:23:20.25242-05	2026-10-29 15:23:20.25242-05	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	1
4	12345678910	Soluciones Informáticas Andinas S.A.C.xdxd	Activo	storage/convenios/convenio_prueba.pdf	2026-11-04 20:41:52-05	2026-11-04 20:41:52-05	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2
10	20402476452	INSTITUTO DE EDUCACION SUPERIOR TECNOLOGICO PUBLICO ANDRES AVELINO CACERES DORREGARAY	Activo	\N	2026-11-27 22:43:17-05	2026-11-27 22:43:17-05	ACTIVO	HABIDO	UNIVERSIDADES CENTROS EDUCATIVOS Y CULTURALES	JUNIN	HUANCAYO	SAN AGUSTIN	120129	41242332	Franco.gmriakl@sc.ocm	CAR. CTRAL NRO 8.9	4
\.


--
-- Data for Name: estudiantes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.estudiantes (id_estudiante, dni, nombres, apellidos, programa_estudios, semestre, created_at, updated_at, correo, telefono, direccion, estado, foto_url) FROM stdin;
1	60005485	RUTT KATERIN	VILLA JACOBI	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:09-05	2026-11-23 00:44:09-05	60005485@institutocajas.edu.pe	928812621	\N	Activo	\N
2	60005716	MAYLIN MARY	ZAMUDIO JUAN DE DIOS	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:10-05	2026-11-23 00:44:10-05	60005716@institutocajas.edu.pe	952374069	\N	Activo	\N
3	60085115	YHENNER YEINS	ALCANTARA CAJA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:11-05	2026-11-23 00:44:11-05	60085115@institutocajas.edu.pe	927435682	\N	Activo	\N
4	60100950	EVELIN NOEMI	CAPCHA ADVINCULA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:13-05	2026-11-23 00:44:13-05	60100950@institutocajas.edu.pe	954738955	\N	Activo	\N
5	60208444	JUAN SEBASTHIAN	GUERREROS RICRA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:14-05	2026-11-23 00:44:14-05	60208444@institutocajas.edu.pe	968243589	\N	Activo	\N
6	60232991	LUDWIN PEDRO	ROJAS RIOS	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:16-05	2026-11-23 00:44:16-05	60232991@institutocajas.edu.pe	975652055	\N	Activo	\N
7	60240757	EVELYN MAILY	INGA CURASMA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:17-05	2026-11-23 00:44:17-05	60240757@institutocajas.edu.pe	931620865	\N	Activo	\N
8	60252378	ALEX MISAEL	GALLEGOS INGA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:18-05	2026-11-23 00:44:18-05	60252378@institutocajas.edu.pe	953232173	\N	Activo	\N
9	60252847	KEMBERLY JOSELYN	TIRACCAYA ALANYA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:20-05	2026-11-23 00:44:20-05	60252847@institutocajas.edu.pe	965625159	\N	Activo	\N
10	60256090	MIJAEL JAIRO	HUAMAN CHIPANA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:21-05	2026-11-23 00:44:21-05	60256090@institutocajas.edu.pe	948488994	\N	Activo	\N
11	60514781	ANTONY	ROMERO HINOSTROZA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:22-05	2026-11-23 00:44:22-05	60514781@institutocajas.edu.pe	901631596	\N	Activo	\N
12	60534329	JHANPIER SAMAEL	VALDERRAMA ROMERO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:24-05	2026-11-23 00:44:24-05	60534329@institutocajas.edu.pe	987171585	\N	Activo	\N
13	60546167	HUBER DANIEL	PAREJAS DURAN	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:25-05	2026-11-23 00:44:25-05	60546167@institutocajas.edu.pe	927440986	\N	Activo	\N
14	60559919	DILBER ESTIBEN	ROQUE HURTADO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:27-05	2026-11-23 00:44:27-05	60559919@institutocajas.edu.pe	946532107	\N	Activo	\N
15	60612256	JOSE JOEL	CHOQUE ROMERO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:28-05	2026-11-23 00:44:28-05	60612256@institutocajas.edu.pe	904561774	\N	Activo	\N
16	60733938	JOS? EDUARDO	ALARC?N LAUREANO	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:30-05	2026-11-23 00:44:30-05	60733938@institutocajas.edu.pe	961635096	\N	Activo	\N
17	60744985	ANGIE JANELA	MU?OZ JULIAN	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:31-05	2026-11-23 00:44:31-05	60744985@institutocajas.edu.pe	943859432	\N	Activo	\N
18	60761106	HENRY DANIEL	VILCHEZ CAMAVILCA	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:44:32-05	2026-11-23 00:44:32-05	60761106@institutocajas.edu.pe	930293068	\N	Activo	\N
19	60761676	ADRIAN ALEJANDRO	VALENCIA SANCHEZ	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:34-05	2026-11-23 00:44:34-05	60761676@institutocajas.edu.pe	900651800	\N	Activo	\N
20	60829841	CRISTHIAN ESNAIDER	RIVERA AUJATOMA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:36-05	2026-11-23 00:44:36-05	60829841@institutocajas.edu.pe	931109628	\N	Activo	\N
21	60846946	STEVEN EFRAIN	ATAU DE LA CRUZ	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:37-05	2026-11-23 00:44:37-05	60846946@institutocajas.edu.pe	985998883	\N	Activo	\N
22	60847274	CARLOS JOSUE	RAMOS MOYA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:38-05	2026-11-23 00:44:38-05	60847274@institutocajas.edu.pe	926151306	\N	Activo	\N
23	60891297	JOSEP TAYWA	TUNQUE MEZA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:39-05	2026-11-23 00:44:39-05	60891297@institutocajas.edu.pe	988552195	\N	Activo	\N
24	60905690	YOSELIN SOFIA	CHUCO PEREZ	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:39-05	2026-11-23 00:44:39-05	60905690@institutocajas.edu.pe	932409973	\N	Activo	\N
25	60931370	MARIELA XIOMARA	CHANCOS HUAMAN	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:40-05	2026-11-23 00:44:40-05	60931370@institutocajas.edu.pe	904409401	\N	Activo	\N
26	60981811	DIEGO SEBASTIAN	ALANYA GAMARRA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:41-05	2026-11-23 00:44:41-05	60981811@institutocajas.edu.pe	960460948	\N	Activo	\N
27	61060784	RODRIGO ALONSO	CONTRERAS TRUJILLO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:42-05	2026-11-23 00:44:42-05	61060784@institutocajas.edu.pe	970189208	\N	Activo	\N
28	61061245	JUAN GABRIEL	LOPEZ PARADO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:44-05	2026-11-23 00:44:44-05	61061245@institutocajas.edu.pe	916962100	\N	Activo	\N
30	61114712	RODRIGO ALEXIS	GASPAR ALIAGA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:48-05	2026-11-23 00:44:48-05	61114712@institutocajas.edu.pe	981760140	\N	Activo	\N
31	61159372	OSCAR NELSON	NINALAYA VEGA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:49-05	2026-11-23 00:44:49-05	61159372@institutocajas.edu.pe	947769688	\N	Activo	\N
32	61203839	AXEL FABRICIO	CAPARO TRUJILLANO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:50-05	2026-11-23 00:44:50-05	61203839@institutocajas.edu.pe	920523268	\N	Activo	\N
33	61206494	ANIBAL SMITH	CHAVEZ TORRES	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:51-05	2026-11-23 00:44:51-05	61206494@institutocajas.edu.pe	904561774	\N	Activo	\N
34	61289866	SHIRLEY YAHANA	PEREZ RAMOS	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:52-05	2026-11-23 00:44:52-05	61289866@institutocajas.edu.pe	963084218	\N	Activo	\N
35	61342653	EMELY	VILA S?NCHEZ	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:53-05	2026-11-23 00:44:53-05	61342653@institutocajas.edu.pe	971962556	\N	Activo	\N
36	61712695	HILDER YAMPIER	ROCHA HUAROC	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:53-05	2026-11-23 00:44:53-05	61712695@institutocajas.edu.pe	903094656	\N	Activo	\N
37	61957140	GERARDO KEVIN	REYNOSO JAUREGUI	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:44:54-05	2026-11-23 00:44:54-05	61957140@institutocajas.edu.pe	999999999	\N	Activo	\N
38	62831340	CARLOS ALBERTO	MENDOZA PAUCAR	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:54-05	2026-11-23 00:44:54-05	62831340@institutocajas.edu.pe	900275978	\N	Activo	\N
39	70302213	JOSE MANUEL	PALOMINO BARBA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:55-05	2026-11-23 00:44:55-05	70302213@institutocajas.edu.pe	931584467	\N	Activo	\N
40	70308211	ANTONY JOSE	ALVAREZ POVIS	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:44:56-05	2026-11-23 00:44:56-05	70308211@institutocajas.edu.pe	931364392	\N	Activo	\N
41	70531769	BRAYAN SEBASTIAN	RIVAS PIZARRO	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:44:56-05	2026-11-23 00:44:56-05	70531769@institutocajas.edu.pe	922694680	\N	Activo	\N
42	70693427	CARLOS ALFREDO	FALCONI LIRA	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:44:57-05	2026-11-23 00:44:57-05	70693427@institutocajas.edu.pe	987755125	\N	Activo	\N
43	70853743	MANUEL FRANZ	ROSALES YAPIAS	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:57-05	2026-11-23 00:44:57-05	70853743@institutocajas.edu.pe	974718412	\N	Activo	\N
44	71190421	JOS?AS BENJAM?N	TAIPE VELASQUEZ	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:58-05	2026-11-23 00:44:58-05	71190421@institutocajas.edu.pe	904699590	\N	Activo	\N
45	71249797	SAUL PATRICK	COTRINA VALERIO	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:44:59-05	2026-11-23 00:44:59-05	71249797@institutocajas.edu.pe	997701605	\N	Activo	\N
46	71312970	JUNIOR MAICOL	CRISTOBAL TORPOCO	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:44:59-05	2026-11-23 00:44:59-05	71312970@institutocajas.edu.pe	981360545	\N	Activo	\N
47	71313187	FELIX DANIEL	DE LA CRUZ MATA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:00-05	2026-11-23 00:45:00-05	71313187@institutocajas.edu.pe	999999999	\N	Activo	\N
48	71350180	MIGUEL	QUISPE CURO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:02-05	2026-11-23 00:45:02-05	71350180@institutocajas.edu.pe	925465575	\N	Activo	\N
49	71450145	FLOR JANELA	ROMAN OCHOA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:03-05	2026-11-23 00:45:03-05	71450145@institutocajas.edu.pe	944923644	\N	Activo	\N
50	71468748	FERNANDO JAIME	ARIAS MALLQUI	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:04-05	2026-11-23 00:45:04-05	71468748@institutocajas.edu.pe	972600413	\N	Activo	\N
51	71598363	ANTONIO	PRADO HINOSTROZA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:06-05	2026-11-23 00:45:06-05	71598363@institutocajas.edu.pe	991175654	\N	Activo	\N
52	71607320	ANSELMO	ALMINAGORDA ALMERCO	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:08-05	2026-11-23 00:45:08-05	71607320@institutocajas.edu.pe	972805067	\N	Activo	\N
53	71849439	JAMYL BRANDOM	LUIS GOMEZ	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:09-05	2026-11-23 00:45:09-05	71849439@institutocajas.edu.pe	920504763	\N	Activo	\N
54	71922520	JACK YULER	LOYOLA REQUIEN	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:10-05	2026-11-23 00:45:10-05	71922520@institutocajas.edu.pe	968475067	\N	Activo	\N
55	71944025	JAREN JHONY	ORE DE LA CRUZ	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:12-05	2026-11-23 00:45:12-05	71944025@institutocajas.edu.pe	978659891	\N	Activo	\N
56	71988658	CHRISTOFER ANTONY	YALE PONCE	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:13-05	2026-11-23 00:45:13-05	71988658@institutocajas.edu.pe	973873114	\N	Activo	\N
57	72309767	LEONARDO FAVIO	COTERA ARRIETA	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:14-05	2026-11-23 00:45:14-05	72309767@institutocajas.edu.pe	924654441	\N	Activo	\N
58	72438097	SADITH DANITZA	MELO CABANILLAS	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:14-05	2026-11-23 00:45:14-05	72438097@institutocajas.edu.pe	970894017	\N	Activo	\N
59	72571243	GABRIEL FRANCIS	RAPRI CAPCHA	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:16-05	2026-11-23 00:45:16-05	72571243@institutocajas.edu.pe	958684615	\N	Activo	\N
60	72670265	JEMINA	SULLCA VARGAS	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:17-05	2026-11-23 00:45:17-05	72670265@institutocajas.edu.pe	904561774	\N	Activo	\N
61	72748273	TATIANA DAMARIS	SOLORZANO CHAUCA	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:18-05	2026-11-23 00:45:18-05	72748273@institutocajas.edu.pe	951038386	\N	Activo	\N
62	72979547	ABRAHAM	PAREJAS ARAUJO	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:19-05	2026-11-23 00:45:19-05	72979547@institutocajas.edu.pe	906250556	\N	Activo	\N
63	73027729	SAMIRA TAYLI	SOLLER RIVERA	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:20-05	2026-11-23 00:45:20-05	73027729@institutocajas.edu.pe	964902460	\N	Activo	\N
64	73127152	FABRIZZIO RICARDO	ROJAS POMA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:22-05	2026-11-23 00:45:22-05	73127152@institutocajas.edu.pe	930509329	\N	Activo	\N
65	73145710	ELEAZAR NATANAEL	MEJICO DE LA CRUZ	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:23-05	2026-11-23 00:45:23-05	73145710@institutocajas.edu.pe	935691026	\N	Activo	\N
66	73423141	ANAMARIA DEL PILAR	SANCHEZ BALDEON	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:24-05	2026-11-23 00:45:24-05	73423141@institutocajas.edu.pe	903180962	\N	Activo	\N
67	73611118	JHON EDGAR	CONTRERAS HINOSTROZA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:26-05	2026-11-23 00:45:26-05	73611118@institutocajas.edu.pe	972163584	\N	Activo	\N
68	73616299	MAX EDWARD	OLARTE ZUASNABAR	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:26-05	2026-11-23 00:45:26-05	73616299@institutocajas.edu.pe	992029773	\N	Activo	\N
69	73779071	CHRIS GISENIA	VALERO CAINICELA	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:28-05	2026-11-23 00:45:28-05	73779071@institutocajas.edu.pe	986602090	\N	Activo	\N
70	73936233	GIANCARLO ABEL	MEZA HUAMAN	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:29-05	2026-11-23 00:45:29-05	73936233@institutocajas.edu.pe	925602410	\N	Activo	\N
71	74801208	BIANCA NATHALY	CALSIN JULI	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:30-05	2026-11-23 00:45:30-05	74801208@institutocajas.edu.pe	936260986	\N	Activo	\N
72	74805347	ZULEMA DELCY	ROJAS SUC?O	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:31-05	2026-11-23 00:45:31-05	74805347@institutocajas.edu.pe	977568296	\N	Activo	\N
73	74885840	ALVARO RENATO	MAGUI?A SUTACORO	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:32-05	2026-11-23 00:45:32-05	74885840@institutocajas.edu.pe	925423424	\N	Activo	\N
74	74961805	GIANELLA GIOVANA	POMA ATAHUAMAN	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:33-05	2026-11-23 00:45:33-05	74961805@institutocajas.edu.pe	931239168	\N	Activo	\N
75	74978089	JOSE LUIS	SANTOS ALLER	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:35-05	2026-11-23 00:45:35-05	74978089@institutocajas.edu.pe	901009168	\N	Activo	\N
76	75026154	SERGIO ALEX	ARREDONDO VALERO	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:37-05	2026-11-23 00:45:37-05	75026154@institutocajas.edu.pe	920864203	\N	Activo	\N
77	75047364	FRANCO OMAR	DAVILA SAMANIEGO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:38-05	2026-11-23 00:45:38-05	75047364@institutocajas.edu.pe	931514061	\N	Activo	\N
78	75100007	THALIA YENIFER	LLANTOY APOLINARIO	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:39-05	2026-11-23 00:45:39-05	75100007@institutocajas.edu.pe	920306840	\N	Activo	\N
79	75100055	ELVIS FARIT	MORALES SEGURA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:41-05	2026-11-23 00:45:41-05	75100055@institutocajas.edu.pe	918185504	\N	Activo	\N
80	75212411	OSWALDO JUNIOR	PEREZ PAREDES	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:42-05	2026-11-23 00:45:42-05	75212411@institutocajas.edu.pe	910509218	\N	Activo	\N
81	75241371	KALET MAURICIO	CCASANI PAINADO	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:43-05	2026-11-23 00:45:43-05	75241371@institutocajas.edu.pe	900771943	\N	Activo	\N
82	75285913	DENZEL DUDIKOFF	FERNANDEZ HUACCHO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:44-05	2026-11-23 00:45:44-05	75285913@institutocajas.edu.pe	931892438	\N	Activo	\N
83	75435152	CARLOS JOSE	PE?A PONCE	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:45-05	2026-11-23 00:45:45-05	75435152@institutocajas.edu.pe	929996163	\N	Activo	\N
84	75460820	ADHERLY JESUS	MEDRANO ROJAS	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:47-05	2026-11-23 00:45:47-05	75460820@institutocajas.edu.pe	929956310	\N	Activo	\N
85	75557502	EXAR WILLIAMS	ATAO PAUCAR	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:48-05	2026-11-23 00:45:48-05	75557502@institutocajas.edu.pe	916694173	\N	Activo	\N
86	75575578	ANNETTE STEFANY	LOZANO CASO	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:49-05	2026-11-23 00:45:49-05	75575578@institutocajas.edu.pe	921395935	\N	Activo	\N
87	75610161	GUSTAVO PIERO	GRANADOS ORELLANA	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:50-05	2026-11-23 00:45:50-05	75610161@institutocajas.edu.pe	948368662	\N	Activo	\N
88	75655848	JOSE JHEFERSON	CARDENAS CAMARGO	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:52-05	2026-11-23 00:45:52-05	75655848@institutocajas.edu.pe	924153238	\N	Activo	\N
89	75689415	CARLOS JESUS	HUAYTA MELCHOR	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:53-05	2026-11-23 00:45:53-05	75689415@institutocajas.edu.pe	904396512	\N	Activo	\N
90	75704479	ANGY NIKOLL	HUARCAYA CULQUI	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:54-05	2026-11-23 00:45:54-05	75704479@institutocajas.edu.pe	971283090	\N	Activo	\N
91	75889758	ANTONY JHOSEPS	FLORES CASTILLON	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:45:56-05	2026-11-23 00:45:56-05	75889758@institutocajas.edu.pe	962238836	\N	Activo	\N
92	75971346	RICARDO SAMUEL	CORONEL ROJAS	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:45:57-05	2026-11-23 00:45:57-05	75971346@institutocajas.edu.pe	984936361	\N	Activo	\N
93	75990566	JUAN ARTURO	ADARMES ZENTENO	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:45:58-05	2026-11-23 00:45:58-05	75990566@institutocajas.edu.pe	978901387	\N	Activo	\N
94	75991660	CYNTHIA ABIGAIL	HUERTA YLANZO	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:46:00-05	2026-11-23 00:46:00-05	75991660@institutocajas.edu.pe	991213838	\N	Activo	\N
95	75995021	MORELIA FATIMA	LAZO HUAMAN	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:46:01-05	2026-11-23 00:46:01-05	75995021@institutocajas.edu.pe	912661254	\N	Activo	\N
96	75998829	RONALDO JESUS	CAMPOS CALLUPE	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:46:03-05	2026-11-23 00:46:03-05	75998829@institutocajas.edu.pe	968393666	\N	Activo	\N
97	76120800	MARITH SELENA	PACHECO TORRES	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:46:04-05	2026-11-23 00:46:04-05	76120800@institutocajas.edu.pe	929479984	\N	Activo	\N
98	76525718	CARLOS DANIEL	HUAYCA?E FLORES	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:46:06-05	2026-11-23 00:46:06-05	76525718@institutocajas.edu.pe	904229462	\N	Activo	\N
99	76560607	PEDRO JHAMPIERE	VIVAS MEZA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:46:08-05	2026-11-23 00:46:08-05	76560607@institutocajas.edu.pe	983731486	\N	Activo	\N
100	76840236	WILLIAM FLORENCIO	HUANUCO CORI	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:46:09-05	2026-11-23 00:46:09-05	76840236@institutocajas.edu.pe	997282373	\N	Activo	\N
101	77277836	ASTRID LUCERO	ARROYO PRIALE	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:46:11-05	2026-11-23 00:46:11-05	77277836@institutocajas.edu.pe	951141619	\N	Activo	\N
102	77356832	JUAN BEN HUR	PACHECO HUAMAN	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:46:12-05	2026-11-23 00:46:12-05	77356832@institutocajas.edu.pe	921528201	\N	Activo	\N
103	77797728	MOISES	MOLINA CRISPIN	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:46:14-05	2026-11-23 00:46:14-05	77797728@institutocajas.edu.pe	953856494	\N	Activo	\N
104	77903101	HELEN	CHUQUILLANQUI APOLINARIO	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:46:15-05	2026-11-23 00:46:15-05	77903101@institutocajas.edu.pe	902351973	\N	Activo	\N
106	78109774	AISHA YADHIRA	MIGUEL HUAMANI	DISEÑO Y PROGRAMACIÓN WEB	VI	2026-11-23 00:46:16-05	2026-11-23 00:46:16-05	78109774@institutocajas.edu.pe	936145081	\N	Activo	\N
105	78005772	ALCEDES IDER	ALIAGA MENDOZA	DISEÑO Y PROGRAMACIÓN WEB	IV	2026-11-23 00:46:15-05	2026-11-27 03:55:56-05	78005772@institutocajas.edu.pe	990041526	\N	Activo	/storage/estudiantes/BlAPPUuECByB6Bg8L4VZjqZXAQ922Wa9hDhcvqgW.jpg
29	61061388	ALEXIS YESHUA	FELIX CORDOVA	DISEÑO Y PROGRAMACIÓN WEB	II	2026-11-23 00:44:45-05	2026-11-27 22:45:53-05	61061388@institutocajas.edu.pe	976137483	\N	Activo	/storage/estudiantes/KzeT31ktNHs5fkNt6TEKXiXXnCWjvHrAwnuH7Ito.jpg
\.


--
-- Data for Name: eventos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.eventos (id_evento, id_usuario, id_empresa, id_estudiante, titulo, nota, tipo, fecha, hora_inicio, hora_fin, created_at, updated_at) FROM stdin;
1	23	\N	\N	xd	\N	Visita	2026-11-12	09:00:00	10:00:00	2026-11-26 06:02:28-05	2026-11-26 06:02:28-05
2	23	\N	\N	xdd	\N	Visita	2026-11-21	04:45:00	10:00:00	2026-11-26 06:07:41-05	2026-11-26 06:07:41-05
3	1	\N	\N	Cumpleaños	\N	Entrega	2026-11-26	09:00:00	10:00:00	2026-11-26 23:29:54-05	2026-11-26 23:29:54-05
4	2	\N	\N	cmpleaños2	\N	Otro	2026-11-27	09:00:00	10:00:00	2026-11-26 23:57:40-05	2026-11-26 23:57:40-05
\.


--
-- Data for Name: evidencias_efsrt; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.evidencias_efsrt (id_evidencia, id_expediente, tipo_evidencia, titulo_evidencia, ruta_archivo_o_url, created_at) FROM stdin;
\.


--
-- Data for Name: expediente_efsrt; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.expediente_efsrt (id_expediente, id_estudiante, id_modulo, id_empresa, id_docente_asesor, horas_acumuladas, estado_efsrt, portafolio_fisico_revisado, observaciones, fecha_validacion, created_at, updated_at, fecha_inicio, id_representante_empresa) FROM stdin;
6	105	1	9	2	0	No efectuó	f	\N	\N	2026-11-27 04:13:35-05	2026-11-27 04:13:35-05	2026-11-26	\N
4	29	1	10	24	0	No efectuó	f	\N	\N	2026-11-27 03:21:50-05	2026-11-27 23:06:54-05	2026-11-27	4
5	30	1	10	24	0	No efectuó	f	\N	\N	2026-11-27 03:21:50-05	2026-11-27 23:06:54-05	2026-11-27	4
\.


--
-- Data for Name: failed_jobs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.failed_jobs (id, uuid, connection, queue, payload, exception, failed_at) FROM stdin;
\.


--
-- Data for Name: job_batches; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.job_batches (id, name, total_jobs, pending_jobs, failed_jobs, failed_job_ids, options, cancelled_at, created_at, finished_at) FROM stdin;
\.


--
-- Data for Name: jobs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.jobs (id, queue, payload, attempts, reserved_at, available_at, created_at) FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.migrations (id, migration, batch) FROM stdin;
1	0001_01_01_000000_create_users_table	1
2	0001_01_01_000001_create_cache_table	1
3	0001_01_01_000002_create_jobs_table	1
4	2026_10_29_212200_create_personal_access_tokens_table	2
5	2026_11_09_000942_create_docentes_table	3
6	2026_11_26_193500_create_notifications_and_preferences	4
7	2026_11_26_194000_create_app_datos_table	5
8	2026_11_27_000000_add_sunat_details_to_empresas_convenio	6
9	2026_11_27_000100_add_practice_details_to_expediente_efsrt	7
10	2026_11_27_000200_add_photo_url_to_estudiantes	8
\.


--
-- Data for Name: modulos_profesionales; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.modulos_profesionales (id_modulo, numero_modulo, nombre_modulo, horas_requeridas, created_at) FROM stdin;
1	1	Diseño web y herramientas multimedia	160	2026-10-29 15:18:18.607448-05
3	3	Integracion de Palicaciones web y moviles	160	2026-10-29 15:18:18.607448-05
2	2	Integracion de Aplicaciones Web y Moviles	160	2026-10-29 15:18:18.607448-05
\.


--
-- Data for Name: nota_categorias; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nota_categorias (id_categoria, nombre, color, orden) FROM stdin;
1	General	#94a3b8	1
2	Bitácora	#0ea5e9	2
3	Prácticas	#10b981	3
4	Ideas	#f59e0b	4
5	Pendiente	#f43f5e	5
\.


--
-- Data for Name: nota_imagenes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nota_imagenes (id_imagen, id_nota, nombre, ruta, created_at) FROM stdin;
\.


--
-- Data for Name: nota_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nota_items (id_item, id_nota, texto, hecho, orden) FROM stdin;
\.


--
-- Data for Name: notas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notas (id_nota, id_usuario, id_categoria, titulo, contenido, tipo, fijada, archivada, eliminada_at, orden, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, type, notifiable_type, notifiable_id, data, read_at, created_at, updated_at) FROM stdin;
a400025c-e0f2-449b-abab-75ff98a99ce8	App\\Notifications\\AsignacionRecibida	App\\Models\\User	2	{"categoria":"asignaciones","titulo":"Nuevo alumno asignado","detalle":"1 alumno(s) asignado(s) al m\\u00f3dulo #1.","vista":"Mis Alumnos"}	\N	2026-11-27 03:56:19	2026-11-27 03:56:19
9b40975d-9931-455b-ab9e-869428123943	App\\Notifications\\AsignacionRecibida	App\\Models\\User	24	{"categoria":"asignaciones","titulo":"Nuevos alumnos asignados","detalle":"2 alumno(s) asignado(s) al m\\u00f3dulo #1.","vista":"Mis Alumnos"}	\N	2026-11-27 23:06:54	2026-11-27 23:06:54
\.


--
-- Data for Name: password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.password_reset_tokens (email, token, created_at) FROM stdin;
\.


--
-- Data for Name: personal_access_tokens; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.personal_access_tokens (id, tokenable_type, tokenable_id, name, token, abilities, last_used_at, expires_at, created_at, updated_at) FROM stdin;
1	App\\Models\\User	3	efsrt_auth_token	17718e07b5f5238c09a3a6db766cb1e577662f146dba7a114659392346809f5b	["*"]	2026-11-05 22:56:44	\N	2026-11-05 22:56:34	2026-11-05 22:56:44
2	App\\Models\\User	3	efsrt_auth_token	a55e8688be4360fc746e6b410e0e659de2fe2bcd819acc5eb0d5c331af093368	["*"]	\N	\N	2026-11-05 22:56:46	2026-11-05 22:56:46
4	App\\Models\\User	3	efsrt_auth_token	32b04ff28ad6925c56571d2a69a4d4c0920d8a4602a79091459816a40d3807ee	["*"]	2026-11-06 21:25:29	\N	2026-11-05 23:00:29	2026-11-06 21:25:29
5	App\\Models\\User	3	efsrt_auth_token	73d02e46e06ed952267d3401425ccb23163737766881924578a4f536b6faf9f0	["*"]	\N	\N	2026-11-06 22:20:36	2026-11-06 22:20:36
6	App\\Models\\User	3	efsrt_auth_token	e1ca2f44d8d60a7c6ae085e50d4aa9465e3aedac7f237c65f11690dee7794b15	["*"]	\N	\N	2026-11-06 22:21:57	2026-11-06 22:21:57
7	App\\Models\\User	3	efsrt_auth_token	3fceb85ffc18866dae421ce61627f206270d1b4edb70b211ce78c47e9da894e3	["*"]	\N	\N	2026-11-06 22:36:35	2026-11-06 22:36:35
3	App\\Models\\User	3	efsrt_auth_token	2462ea67177c7325ceb71a462b3387571f4d5ac7e07c51dca4d5a61df63a06fd	["*"]	2026-11-05 22:59:52	\N	2026-11-05 22:56:58	2026-11-05 22:59:52
9	App\\Models\\User	3	efsrt_auth_token	9ecb3b91d3d4b9e9e8e5673378bec92887ced8a2ee298e0b6a43b036c2a557ff	["*"]	2026-11-06 22:56:10	\N	2026-11-06 22:56:09	2026-11-06 22:56:10
8	App\\Models\\User	3	efsrt_auth_token	159aef749b865f75e0935ed7fd7756d623ffec7c911f21f9833df515005e6b16	["*"]	2026-11-06 23:06:43	\N	2026-11-06 22:53:26	2026-11-06 23:06:43
103	App\\Models\\User	23	efsrt_auth_token	a81b49658e5a06f1fa1d30a6471b71e0ac0c4fca380a0d24ef8285ef6899f453	["*"]	2026-11-23 01:24:06	\N	2026-11-23 01:03:08	2026-11-23 01:24:06
56	App\\Models\\User	14	efsrt_auth_token	3d7069e504d7bbd9d6aa513ccc45a83ef90071dac3635a069277e9592055cac9	["*"]	2026-11-16 02:58:42	\N	2026-11-16 02:19:14	2026-11-16 02:58:42
11	App\\Models\\User	3	efsrt_auth_token	1f820237684cb2a7b208ec4effa2523c2cecc6996fef2ef94b7e9bbfc781b939	["*"]	2026-11-08 04:31:35	\N	2026-11-08 04:24:25	2026-11-08 04:31:35
12	App\\Models\\User	3	efsrt_auth_token	329695cca2b7de32b6845f9a02554feca3b0d126fe820afbd64329b9e5de246a	["*"]	\N	\N	2026-11-08 04:39:23	2026-11-08 04:39:23
16	App\\Models\\User	3	efsrt_auth_token	d5bc459a2cf4ed4d21c67a65605caed4316d0d301ba8a795975cdc2e674e37e4	["*"]	2026-11-08 06:00:28	\N	2026-11-08 05:59:36	2026-11-08 06:00:28
17	App\\Models\\User	3	efsrt_auth_token	2bfa0a12cbaab0f67b7556b719be7a77f37108d9638bc36407655f2902cd5f02	["*"]	\N	\N	2026-11-08 06:13:47	2026-11-08 06:13:47
117	App\\Models\\User	1	efsrt_auth_token	1867b99e3fe2013648ae29c818ba649fb170d2bf9cfafb731e07efcbfc79c342	["*"]	2026-11-23 05:46:49	\N	2026-11-23 05:26:45	2026-11-23 05:46:49
55	App\\Models\\User	14	efsrt_auth_token	e81c52c1b43c8c1aca99faf4c268625095f29d1de6a0ef733545f9fffa34a5e8	["*"]	2026-11-15 03:49:24	\N	2026-11-15 00:50:56	2026-11-15 03:49:24
10	App\\Models\\User	3	efsrt_auth_token	1823cc78ab6d72fd7f3e95e18f2da153cfc0ba9b1699b826612da17e226c446b	["*"]	2026-11-08 05:12:01	\N	2026-11-08 04:23:54	2026-11-08 05:12:01
13	App\\Models\\User	3	efsrt_auth_token	ead41a499e06a4948183ceea30cb94b7d9267532a28665bfc82f8d741a1c2cc9	["*"]	2026-11-08 05:13:13	\N	2026-11-08 04:40:46	2026-11-08 05:13:13
77	App\\Models\\User	2	efsrt_auth_token	652069868afbda1c6a3871d6bfbb1659fc80b7546a6a67d5c13086bcc8b83b9f	["*"]	2026-11-22 04:22:17	\N	2026-11-22 03:49:37	2026-11-22 04:22:17
122	App\\Models\\User	1	efsrt_auth_token	c8b35031890779056419ba74d6f485d7a374a4f6c4d816b67ef532992d14c02b	["*"]	2026-11-27 05:04:55	\N	2026-11-26 23:25:20	2026-11-27 05:04:55
14	App\\Models\\User	3	efsrt_auth_token	b31c17bf112798ad679a1468e68fee4f02b230955e64677cfd8a75d74198c47a	["*"]	2026-11-15 00:15:45	\N	2026-11-08 04:44:32	2026-11-15 00:15:45
20	App\\Models\\User	3	efsrt_auth_token	5011a992e362d1bd13a7af85cc98e15122e24ec434e96dc3a41f1bd68c6fc822	["*"]	2026-11-08 06:45:58	\N	2026-11-08 06:41:41	2026-11-08 06:45:58
116	App\\Models\\User	1	efsrt_auth_token	9efb18c25d0af8c509ab8eac46fa59bf2785ea6ad68b87d7ba6ed2ac2cc29aa9	["*"]	2026-11-23 05:20:44	\N	2026-11-23 05:19:29	2026-11-23 05:20:44
15	App\\Models\\User	3	efsrt_auth_token	6eac1865fd51221ab7996fee118b7cadc7fc6f55198728216a59431cab7f3eb7	["*"]	2026-11-16 02:59:48	\N	2026-11-08 05:14:05	2026-11-16 02:59:48
74	App\\Models\\User	2	efsrt_auth_token	34920725d2a0c37026343694bdf85464cd40cbe5cbcdfa1e105b15c2eb7c9b92	["*"]	2026-11-22 03:33:06	\N	2026-11-22 03:15:28	2026-11-22 03:33:06
75	App\\Models\\User	2	efsrt_auth_token	c067a93b7a4faa743d01304b86232dee9e392a81275344c2a477b1c45ba1c89c	["*"]	2026-11-22 03:46:40	\N	2026-11-22 03:33:12	2026-11-22 03:46:40
76	App\\Models\\User	2	efsrt_auth_token	d940ddb76436289687a56f92764fdd2676ce32a2c5ec8d969407df6481caa0b0	["*"]	2026-11-22 03:46:53	\N	2026-11-22 03:46:48	2026-11-22 03:46:53
139	App\\Models\\User	1	efsrt_auth_token	da6ea44b9a3f4a89076070f5e9d71ab90bf2a43a64d9dc657bdd32ecffa8356f	["*"]	2026-11-27 04:34:53	\N	2026-11-27 04:34:36	2026-11-27 04:34:53
143	App\\Models\\User	1	efsrt_auth_token	15157ee81fc07b5ecf7ca7989baa9c9a75ba967d143db98384ec453154f908e8	["*"]	2026-11-27 05:06:53	\N	2026-11-27 04:57:42	2026-11-27 05:06:53
152	App\\Models\\User	1	efsrt_auth_token	74f89cdfa2e179da5a77bc7d2bcd7dde74ef2186de53000b502bdd7275404d15	["*"]	2026-11-27 22:45:53	\N	2026-11-27 22:45:26	2026-11-27 22:45:53
148	App\\Models\\User	1	efsrt_auth_token	da7b7387253fcda0e0c52f312f6d428ddafc9a268ef4400ea2e509530d68b5f2	["*"]	2026-11-27 21:21:12	\N	2026-11-27 21:21:03	2026-11-27 21:21:12
156	App\\Models\\User	1	efsrt_auth_token	35876f3b70ce706d163dcf507432684fc21fd2c5dfa61dd2840dc81b11f16f7e	["*"]	2026-11-27 22:59:57	\N	2026-11-27 22:59:17	2026-11-27 22:59:57
153	App\\Models\\User	1	efsrt_auth_token	f05d17024f01d582cd1d261f7376d9397ce606890ce674e62e67846bea6dec9f	["*"]	2026-11-27 22:51:54	\N	2026-11-27 22:50:35	2026-11-27 22:51:54
158	App\\Models\\User	24	efsrt_auth_token	be7b10fbfa305efbddde99722210a95d648eb254a6aa33716c197011be702e6a	["*"]	2026-11-27 23:09:53	\N	2026-11-27 23:07:08	2026-11-27 23:09:53
150	App\\Models\\User	1	efsrt_auth_token	af13301d9864cd3878488cd93e2530370dc75b460f947e948482464fbfb47c23	["*"]	2026-11-27 22:27:37	\N	2026-11-27 22:25:18	2026-11-27 22:27:37
154	App\\Models\\User	24	efsrt_auth_token	07e321eaedc126e230d73d7f9c83fe498412eb509b74183d5ecc46e246fe572e	["*"]	2026-11-27 22:52:14	\N	2026-11-27 22:52:08	2026-11-27 22:52:14
157	App\\Models\\User	1	efsrt_auth_token	d052602a929711b6f89103755fc216b846617cdd7f148ebb782ebc17f0c55932	["*"]	2026-11-27 23:06:55	\N	2026-11-27 23:06:24	2026-11-27 23:06:55
\.


--
-- Data for Name: proyectos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.proyectos (id_proyecto, id_usuario, id_empresa, id_estudiante, id_modulo, titulo, descripcion, estado, avance, fecha_limite, orden, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.roles (id_rol, nombre_rol, created_at) FROM stdin;
1	Administrador	2026-10-29 15:23:20.25242-05
2	Docente	2026-10-29 15:23:20.25242-05
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sessions (id, user_id, ip_address, user_agent, payload, last_activity) FROM stdin;
OVyorfPa4Zl0ykHgtfjIzCd18trCRq0t9wxxt4Pw	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.144.0 Chrome/150.0.7871.250 Electron/43.8.3 Safari/537.36	eyJfdG9rZW4iOiJuYWkzQUNpZml0MU1XSUM2M1R5R053TFh1VjFpVmhUUXVXRXcwUGdjIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19	1793308730
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, email, email_verified_at, password, remember_token, created_at, updated_at) FROM stdin;
1	Admin EFSRT	admin@caceres.edu.pe	\N	$2y$12$fV6afNW/zjQrDUdb47c5nu37brvAE/KYMcv9u7cOTGC44kHe27Yxm	\N	2026-10-29 21:52:22	2026-10-29 21:52:22
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.usuarios (id_usuario, dni, nombres, apellidos, correo, contrasena_hash, estado_cuenta, id_rol, created_at, updated_at, foto_perfil, telefono, preferencias_notificaciones) FROM stdin;
22	61061388	Alexis	Cordova	alexisfelixcordova@gmail.com	$2y$12$tpeUme5EcNPprBikkYK4Qek1dZiHsUSRciVLjJINdwgv2c2paB5gO	Activo	2	2026-11-22 05:03:07-05	2026-11-22 05:03:07-05	/storage/perfiles/usuario_1795323786_6b02778ac9a58.jpg	976137483	\N
2	45678912	Julio César	Gutarra Ramos	julio.gutarra@iestpacd.edu.pe	$2y$12$SwHEgswXW4rR8tQSxttsReBxFwf6w2AukbVffi/CdmS1g4X2K6yRK	Activo	2	2026-10-29 15:23:20.25242-05	2026-11-22 22:31:00-05	/storage/perfiles/usuario_2_1795386660.jpg	+51 976 137 483	\N
23	74628290	Sheper	Puto	sheper.puto@worldnic.edu.pe	$2y$12$OXx3k96QIHG9ujZHktPnh.3U2eQn7ebCJfBZheiPIAZRXqe85lxLy	Activo	2	2026-11-23 00:55:19-05	2026-11-23 00:55:19-05	/storage/perfiles/usuario_1795395318_6b038ef626879.webp	976137483	\N
1	70123456	Alexis Yeshua	Félix Córdova	alexis.felix@efsrt.edu.pe	$2y$12$SwHEgswXW4rR8tQSxttsReBxFwf6w2AukbVffi/CdmS1g4X2K6yRK	Activo	1	2026-10-29 15:23:20.25242-05	2026-11-27 03:28:35-05	/storage/perfiles/usuario_1_1795323353.jpg	976 137 483	{"login":true,"clave":true,"constancias":true,"revisiones":true,"sistema":true,"asignaciones":true}
24	43417890	Franco	Ruiz	franco.ruiz@worldnic.edu.pe	$2y$12$lPx4CxyNHQKpaHA.6thmXO5Nd4.kTeTRKQYUxHNE32SSnPybWVGSq	Activo	2	2026-11-27 22:51:51-05	2026-11-27 22:51:51-05	\N	976137483	\N
\.


--
-- Name: app_datos_id_dato_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.app_datos_id_dato_seq', 2, true);


--
-- Name: asignacion_asesores_id_asignacion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.asignacion_asesores_id_asignacion_seq', 50, true);


--
-- Name: calendario_tareas_id_tarea_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.calendario_tareas_id_tarea_seq', 4, true);


--
-- Name: carpetas_id_carpeta_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.carpetas_id_carpeta_seq', 1, false);


--
-- Name: constancias_emitidas_id_constancia_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.constancias_emitidas_id_constancia_seq', 1, true);


--
-- Name: contactos_id_contacto_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.contactos_id_contacto_seq', 1, false);


--
-- Name: docentes_id_docente_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.docentes_id_docente_seq', 4, true);


--
-- Name: documentos_id_documento_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.documentos_id_documento_seq', 1, false);


--
-- Name: empresa_representantes_id_representante_empresa_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.empresa_representantes_id_representante_empresa_seq', 5, true);


--
-- Name: empresas_convenio_id_empresa_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.empresas_convenio_id_empresa_seq', 10, true);


--
-- Name: estudiantes_id_estudiante_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.estudiantes_id_estudiante_seq', 108, true);


--
-- Name: eventos_id_evento_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.eventos_id_evento_seq', 4, true);


--
-- Name: evidencias_efsrt_id_evidencia_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.evidencias_efsrt_id_evidencia_seq', 1, false);


--
-- Name: expediente_efsrt_id_expediente_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.expediente_efsrt_id_expediente_seq', 6, true);


--
-- Name: failed_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.failed_jobs_id_seq', 1, false);


--
-- Name: jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.jobs_id_seq', 1, false);


--
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.migrations_id_seq', 10, true);


--
-- Name: modulos_profesionales_id_modulo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.modulos_profesionales_id_modulo_seq', 4, true);


--
-- Name: nota_categorias_id_categoria_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.nota_categorias_id_categoria_seq', 5, true);


--
-- Name: nota_imagenes_id_imagen_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.nota_imagenes_id_imagen_seq', 1, false);


--
-- Name: nota_items_id_item_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.nota_items_id_item_seq', 1, false);


--
-- Name: notas_id_nota_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notas_id_nota_seq', 1, false);


--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.personal_access_tokens_id_seq', 158, true);


--
-- Name: proyectos_id_proyecto_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.proyectos_id_proyecto_seq', 1, false);


--
-- Name: roles_id_rol_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.roles_id_rol_seq', 2, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 1, true);


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.usuarios_id_usuario_seq', 24, true);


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

\unrestrict 69jpB8QU6I4N185hHTpZF4iJnQGP1gprp94JKKNzIbxWrxYXHZeihhWXOzbL1v3


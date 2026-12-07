--
-- PostgreSQL database dump
--

\restrict 0RBH6vYm07Bo32N39MmQfONyhZ7e78edhjKuomRojLWVKbIaxAb6xFhOwsikJes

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

--
-- Data for Name: modulos_profesionales; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.modulos_profesionales (id_modulo, numero_modulo, nombre_modulo, horas_requeridas, created_at) OVERRIDING SYSTEM VALUE VALUES (1, 1, 'Diseño web y herramientas multimedia', 160, '2026-10-29 15:18:18.607448-05');
INSERT INTO public.modulos_profesionales (id_modulo, numero_modulo, nombre_modulo, horas_requeridas, created_at) OVERRIDING SYSTEM VALUE VALUES (3, 3, 'Integracion de Palicaciones web y moviles', 160, '2026-10-29 15:18:18.607448-05');
INSERT INTO public.modulos_profesionales (id_modulo, numero_modulo, nombre_modulo, horas_requeridas, created_at) OVERRIDING SYSTEM VALUE VALUES (2, 2, 'Aplicaciones Web', 160, '2026-10-29 15:18:18.607448-05');


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.roles (id_rol, nombre_rol, created_at, updated_at) OVERRIDING SYSTEM VALUE VALUES (1, 'Administrador', '2026-10-29 15:23:20.25242-05', NULL);
INSERT INTO public.roles (id_rol, nombre_rol, created_at, updated_at) OVERRIDING SYSTEM VALUE VALUES (2, 'Docente', '2026-10-29 15:23:20.25242-05', NULL);


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.usuarios (id_usuario, dni, nombres, apellidos, correo, contrasena_hash, estado_cuenta, id_rol, created_at, updated_at, foto_perfil, telefono, preferencias_notificaciones) OVERRIDING SYSTEM VALUE VALUES (22, '61061388', 'Alexis', 'Cordova', 'alexisfelixcordova@gmail.com', '$2y$12$tpeUme5EcNPprBikkYK4Qek1dZiHsUSRciVLjJINdwgv2c2paB5gO', 'Activo', 2, '2026-11-22 05:03:07-05', '2026-11-22 05:03:07-05', '/storage/perfiles/usuario_1795323786_6b02778ac9a58.jpg', '976137483', NULL);
INSERT INTO public.usuarios (id_usuario, dni, nombres, apellidos, correo, contrasena_hash, estado_cuenta, id_rol, created_at, updated_at, foto_perfil, telefono, preferencias_notificaciones) OVERRIDING SYSTEM VALUE VALUES (2, '45678912', 'Julio César', 'Gutarra Ramos', 'julio.gutarra@iestpacd.edu.pe', '$2y$12$SwHEgswXW4rR8tQSxttsReBxFwf6w2AukbVffi/CdmS1g4X2K6yRK', 'Activo', 2, '2026-10-29 15:23:20.25242-05', '2026-11-22 22:31:00-05', '/storage/perfiles/usuario_2_1795386660.jpg', '+51 976 137 483', NULL);
INSERT INTO public.usuarios (id_usuario, dni, nombres, apellidos, correo, contrasena_hash, estado_cuenta, id_rol, created_at, updated_at, foto_perfil, telefono, preferencias_notificaciones) OVERRIDING SYSTEM VALUE VALUES (23, '74628290', 'Sheper', 'Puto', 'sheper.puto@worldnic.edu.pe', '$2y$12$OXx3k96QIHG9ujZHktPnh.3U2eQn7ebCJfBZheiPIAZRXqe85lxLy', 'Activo', 2, '2026-11-23 00:55:19-05', '2026-11-23 00:55:19-05', '/storage/perfiles/usuario_1795395318_6b038ef626879.webp', '976137483', NULL);
INSERT INTO public.usuarios (id_usuario, dni, nombres, apellidos, correo, contrasena_hash, estado_cuenta, id_rol, created_at, updated_at, foto_perfil, telefono, preferencias_notificaciones) OVERRIDING SYSTEM VALUE VALUES (24, '43417890', 'Franco', 'Ruiz', 'franco.ruiz@worldnic.edu.pe', '$2y$12$lPx4CxyNHQKpaHA.6thmXO5Nd4.kTeTRKQYUxHNE32SSnPybWVGSq', 'Activo', 2, '2026-11-27 22:51:51-05', '2026-11-27 22:51:51-05', NULL, '976137483', NULL);
INSERT INTO public.usuarios (id_usuario, dni, nombres, apellidos, correo, contrasena_hash, estado_cuenta, id_rol, created_at, updated_at, foto_perfil, telefono, preferencias_notificaciones) OVERRIDING SYSTEM VALUE VALUES (1, '70123456', 'Alexis Yeshua', 'Félix Córdova', 'alexis.felix@efsrt.edu.pe', '$2y$12$SwHEgswXW4rR8tQSxttsReBxFwf6w2AukbVffi/CdmS1g4X2K6yRK', 'Activo', 1, '2026-10-29 15:23:20.25242-05', '2026-11-29 01:08:20-05', '/storage/perfiles/usuario_1_1795914500_6b0b7b042a98a.jpg', '976 137 483', '{"login":true,"clave":true,"constancias":true,"revisiones":true,"sistema":true,"asignaciones":true}');
INSERT INTO public.usuarios (id_usuario, dni, nombres, apellidos, correo, contrasena_hash, estado_cuenta, id_rol, created_at, updated_at, foto_perfil, telefono, preferencias_notificaciones) OVERRIDING SYSTEM VALUE VALUES (25, '61061389', 'Saul', 'Gudman', 'saul.gudman@worldnic.edu.pe', '$2y$12$LzQ/t0RPIR3teuECrrv62O6Scz7P80pjsbXRXBy04FJuJhBmndjkO', 'Activo', 2, '2026-11-29 01:09:39-05', '2026-11-29 16:05:45-05', '/storage/perfiles/usuario_1795914579_6b0b7b533e891.jpg', '976137483', '{"login":true,"clave":true,"constancias":true,"revisiones":true,"sistema":true,"asignaciones":true}');


--
-- Name: modulos_profesionales_id_modulo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.modulos_profesionales_id_modulo_seq', 4, true);


--
-- Name: roles_id_rol_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.roles_id_rol_seq', 2, true);


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.usuarios_id_usuario_seq', 25, true);


--
-- PostgreSQL database dump complete
--

\unrestrict 0RBH6vYm07Bo32N39MmQfONyhZ7e78edhjKuomRojLWVKbIaxAb6xFhOwsikJes


import React, { useState, useEffect, useMemo, useCallback } from "react";
import ListaEstudiantesRevision from "../Calificar/ListarEstudiantesRevision";
import DetalleRevisionEstudiante from "./DetalleRevisionEstudiante";

const obtenerIdEstudiante = (est) => {
  if (!est || typeof est !== "object") return null;
  return (
    est.id ??
    est.id_estudiante ??
    est.estudiante_id ??
    est.id_expediente ??
    null
  );
};

const normalizarDatosAsignacion = (est) => {
  if (!est || typeof est !== "object") return null;

  const estObj = est.estudiante && typeof est.estudiante === "object" ? est.estudiante : {};
  const expObj = est.expediente && typeof est.expediente === "object" ? est.expediente : {};
  const asigObj = est.asignacion && typeof est.asignacion === "object" ? est.asignacion : {};
  const empresaObj = [
    asigObj.empresa,
    asigObj.empresa_info,
    expObj.empresa,
    expObj.empresa_info,
    estObj.empresa,
    estObj.empresa_info,
    est.empresa,
    est.empresa_info,
  ].find((empresa) => empresa && typeof empresa === "object") || {};

  const empresaReal =
    empresaObj.razon_social ||
    asigObj.empresa_nombre ||
    asigObj.empresa_razon_social ||
    expObj.empresa_nombre ||
    expObj.empresa_razon_social ||
    est.empresa_nombre ||
    est.empresa_razon_social ||
    (typeof asigObj.empresa === "string" ? asigObj.empresa : "") ||
    (typeof expObj.empresa === "string" ? expObj.empresa : "") ||
    (typeof estObj.empresa === "string" ? estObj.empresa : "") ||
    (typeof est.empresa === "string" ? est.empresa : "") ||
    "";
  const empresaInfo = {
    id_empresa:
      est.id_empresa ??
      estObj.id_empresa ??
      expObj.id_empresa ??
      asigObj.id_empresa ??
      empresaObj.id_empresa ??
      null,
    razon_social: empresaReal,
    ruc:
      est.empresa_ruc ||
      est.ruc ||
      expObj.empresa_ruc ||
      empresaObj.ruc ||
      empresaObj.ruc ||
      "",
    telefono:
      est.empresa_telefono ||
      expObj.empresa_telefono ||
      asigObj.empresa_telefono ||
      empresaObj.telefono ||
      "",
    correo_electronico:
      est.empresa_correo_electronico ||
      expObj.empresa_correo_electronico ||
      asigObj.empresa_correo_electronico ||
      empresaObj.correo_electronico ||
      "",
    direccion:
      est.empresa_direccion ||
      expObj.empresa_direccion ||
      asigObj.empresa_direccion ||
      empresaObj.direccion ||
      "",
    departamento:
      est.empresa_departamento ||
      expObj.empresa_departamento ||
      empresaObj.departamento ||
      "",
    provincia:
      est.empresa_provincia ||
      expObj.empresa_provincia ||
      empresaObj.provincia ||
      "",
    distrito:
      est.empresa_distrito ||
      expObj.empresa_distrito ||
      empresaObj.distrito ||
      "",
    estado_convenio:
      est.estado_convenio ||
      est.empresa_estado_convenio ||
      expObj.estado_convenio ||
      asigObj.estado_convenio ||
      empresaObj.estado_convenio ||
      empresaObj.estado_convenio ||
      "",
  };

  const ubicacionReal =
    asigObj.ubicacion ||
    asigObj.direccion ||
    expObj.ubicacion ||
    expObj.direccion ||
    estObj.ubicacion ||
    est.ubicacion ||
    "";

  const asesorReal =
    asigObj.asesor ||
    asigObj.docente_asesor ||
    expObj.asesor ||
    expObj.docente_asesor ||
    estObj.asesor ||
    est.asesor ||
    est.docente_asesor ||
    "";
  const representanteNombre =
    asigObj.representante_empresa_nombre ||
    expObj.representante_empresa_nombre ||
    asigObj.supervisor_empresa_nombre ||
    expObj.supervisor_empresa_nombre ||
    estObj.representante_empresa_nombre ||
    estObj.supervisor_empresa_nombre ||
    est.representante_empresa_nombre ||
    est.supervisor_empresa_nombre ||
    "";
  const representanteCargo =
    asigObj.representante_empresa_cargo ||
    expObj.representante_empresa_cargo ||
    asigObj.supervisor_empresa_cargo ||
    expObj.supervisor_empresa_cargo ||
    estObj.representante_empresa_cargo ||
    estObj.supervisor_empresa_cargo ||
    est.representante_empresa_cargo ||
    est.supervisor_empresa_cargo ||
    "";
  const representanteTelefono =
    asigObj.representante_empresa_telefono ||
    expObj.representante_empresa_telefono ||
    estObj.representante_empresa_telefono ||
    est.representante_empresa_telefono ||
    "";
  const representanteCorreo =
    asigObj.representante_empresa_correo ||
    expObj.representante_empresa_correo ||
    estObj.representante_empresa_correo ||
    est.representante_empresa_correo ||
    "";
  const idModulo =
    est.id_modulo ??
    estObj.id_modulo ??
    expObj.id_modulo ??
    asigObj.id_modulo ??
    est.modulo_id ??
    null;
  const nombreModulo =
    est.modulo_nombre ||
    est.nombre_modulo ||
    est.modulo ||
    estObj.modulo_nombre ||
    expObj.nombre_modulo ||
    asigObj.modulo_nombre ||
    "";
  const modulosExistentes =
    est.modulos || estObj.modulos || expObj.modulos || asigObj.modulos;
  const modulos =
    Array.isArray(modulosExistentes) && modulosExistentes.length
      ? modulosExistentes
      : idModulo !== null && nombreModulo
        ? [
            {
              id_modulo: idModulo,
              numero_modulo:
                est.numero_modulo ?? expObj.numero_modulo ?? idModulo,
              nombre_modulo: nombreModulo,
              id_expediente: est.id_expediente ?? expObj.id_expediente ?? null,
              docente_asignado: asesorReal || "Docente no asignado",
              empresa: empresaReal || "Empresa no registrada",
              id_empresa: empresaInfo.id_empresa,
              empresa_info: empresaInfo,
              empresa_ruc: empresaInfo.ruc,
              empresa_telefono: empresaInfo.telefono,
              empresa_correo_electronico: empresaInfo.correo_electronico,
              empresa_direccion: empresaInfo.direccion,
              representante_empresa_nombre: representanteNombre,
              representante_empresa_cargo: representanteCargo,
              representante_empresa_telefono: representanteTelefono,
              representante_empresa_correo: representanteCorreo,
              horas_acumuladas: est.horas_acumuladas ?? 0,
              horas_requeridas: est.horas_requeridas ?? 160,
              nota: est.nota ?? null,
              adjuntado: Boolean(est.adjuntado_expediente || est.calificado),
            },
          ]
        : [];

  return {
    ...estObj,
    ...expObj,
    ...asigObj,
    ...est,
    id: obtenerIdEstudiante(est),
    id_estudiante: est.id_estudiante ?? estObj.id_estudiante ?? est.id ?? null,
    id_modulo: idModulo,
    modulos,
    empresa: empresaReal,
    empresa_info: empresaInfo,
    id_empresa: empresaInfo.id_empresa,
    empresa_ruc: empresaInfo.ruc,
    empresa_telefono: empresaInfo.telefono,
    empresa_correo_electronico: empresaInfo.correo_electronico,
    empresa_direccion: empresaInfo.direccion,
    representante_empresa_nombre: representanteNombre,
    representante_empresa_cargo: representanteCargo,
    representante_empresa_telefono: representanteTelefono,
    representante_empresa_correo: representanteCorreo,
    ubicacion: ubicacionReal,
    asesor: asesorReal,
    docente_asesor: asesorReal,
    horas_requeridas:
      est.horas_requeridas ?? expObj.horas_requeridas ?? asigObj.horas_requeridas ?? 160,
  };
};

export function CalificarEstudiante({
  setVista,
  estudianteInicial = null,
  usuario = null,
  darkMode = false,
  onAbrirExpediente,
}) {
  const [estudiantes, setEstudiantes] = useState([]);
  const [seleccionadoId, setSeleccionadoId] = useState(() =>
    obtenerIdEstudiante(estudianteInicial)
  );
  const [estudianteActivoDirecto, setEstudianteActivoDirecto] = useState(() =>
    estudianteInicial ? normalizarDatosAsignacion(estudianteInicial) : null
  );
  const [avisoGlobal, setAvisoGlobal] = useState(null);

  useEffect(() => {
    const idInicial = obtenerIdEstudiante(estudianteInicial);
    if (idInicial !== null) {
      setSeleccionadoId(idInicial);
      setEstudianteActivoDirecto(normalizarDatosAsignacion(estudianteInicial));
      setAvisoGlobal(null);
    }
  }, [estudianteInicial]);

  const setEstudiantesConPreservacion = useCallback((actualizador) => {
    setEstudiantes((prev) => {
      const siguiente =
        typeof actualizador === "function" ? actualizador(prev) : actualizador;
      if (!Array.isArray(siguiente)) return prev;

      return siguiente.map((item) => {
        const idItem = obtenerIdEstudiante(item);
        const anterior = prev.find((p) => String(obtenerIdEstudiante(p)) === String(idItem));
        return normalizarDatosAsignacion({
          ...anterior,
          ...item,
        });
      });
    });
  }, []);

  const seleccionado = useMemo(() => {
    if (seleccionadoId === null || seleccionadoId === undefined) return null;

    const desdeLista = estudiantes.find(
      (e) => String(obtenerIdEstudiante(e)) === String(seleccionadoId)
    );

    const baseInicial =
      estudianteActivoDirecto &&
      String(obtenerIdEstudiante(estudianteActivoDirecto)) === String(seleccionadoId)
        ? estudianteActivoDirecto
        : estudianteInicial &&
          String(obtenerIdEstudiante(estudianteInicial)) === String(seleccionadoId)
        ? normalizarDatosAsignacion(estudianteInicial)
        : null;

    if (desdeLista && baseInicial) {
      return normalizarDatosAsignacion({
        ...baseInicial,
        ...desdeLista,
        empresa: desdeLista.empresa || baseInicial.empresa,
        ubicacion: desdeLista.ubicacion || baseInicial.ubicacion,
        asesor: desdeLista.asesor || baseInicial.asesor,
        docente_asesor: desdeLista.docente_asesor || baseInicial.docente_asesor,
        horas_requeridas:
          desdeLista.horas_requeridas ?? baseInicial.horas_requeridas,
      });
    }

    return desdeLista || baseInicial;
  }, [seleccionadoId, estudiantes, estudianteActivoDirecto, estudianteInicial]);

  if (!seleccionado) {
    return (
      <ListaEstudiantesRevision
        estudiantes={estudiantes}
        setEstudiantes={setEstudiantesConPreservacion}
        onSeleccionarEstudiante={(est) => {
          const normalizado = normalizarDatosAsignacion(est);
          setEstudianteActivoDirecto(normalizado);
          setSeleccionadoId(obtenerIdEstudiante(normalizado));
          setAvisoGlobal(null);
        }}
        setVista={setVista}
        usuario={usuario}
        darkMode={darkMode}
        avisoExterno={avisoGlobal}
        onAbrirExpediente={onAbrirExpediente}
      />
    );
  }

  if (!Array.isArray(seleccionado.modulos) || seleccionado.modulos.length === 0) {
    return (
      <div className={`mx-auto max-w-xl rounded-2xl border p-6 text-center ${darkMode ? "border-slate-700 bg-slate-900 text-slate-100" : "border-slate-200 bg-white text-slate-800"}`}>
        <h2 className="text-lg font-semibold">No hay un módulo asignado</h2>
        <p className="mt-2 text-sm text-slate-500">
          Este estudiante no tiene un módulo asociado a tu asignación. No se puede registrar una calificación sin ese vínculo.
        </p>
        <button
          type="button"
          onClick={() => {
            setSeleccionadoId(null);
            setEstudianteActivoDirecto(null);
          }}
          className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Volver a mis alumnos
        </button>
      </div>
    );
  }

  return (
    <DetalleRevisionEstudiante
      estudiante={seleccionado}
      setEstudiantes={setEstudiantesConPreservacion}
      onVolver={() => {
        setSeleccionadoId(null);
        setEstudianteActivoDirecto(null);
      }}
      onGuardadoExitoso={(msg) => {
        setAvisoGlobal({ tipo: "ok", mensaje: msg });
        window.dispatchEvent(new CustomEvent("expediente:actualizado"));
      }}
      usuario={usuario}
      darkMode={darkMode}
      onAbrirExpediente={onAbrirExpediente}
    />
  );
}

export default CalificarEstudiante;
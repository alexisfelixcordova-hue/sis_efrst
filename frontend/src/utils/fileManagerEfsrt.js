import api, { invalidateApiCache } from "../api/axios.js";

const esImagen = (archivo) =>
  String(archivo?.type || "").startsWith("image/") ||
  /\.(jpe?g|png|gif|webp|bmp|avif)$/i.test(String(archivo?.name || ""));

const obtenerMensajeError = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Error desconocido al copiar el archivo.";

export async function copiarImagenesEfsrtAlFileManager({
  archivos,
  idExpediente,
  idEstudiante,
  idModulo,
  nombreEstudiante,
  nombreModulo,
}) {
  const imagenes = Array.from(archivos || []).filter(esImagen);
  if (imagenes.length === 0) {
    return { total: 0, copiadas: 0, fallidas: 0, mensajeError: "" };
  }
  if (!idEstudiante || !idModulo) {
    throw new Error(
      "No se puede relacionar la imagen con el estudiante y el módulo."
    );
  }

  invalidateApiCache("/apps/archivos");
  const { data: respuesta } = await api.get("/apps/archivos");
  const datos = respuesta?.data || {};
  const items = Array.isArray(datos.items) ? datos.items : [];
  const papelera = Array.isArray(datos.papelera) ? datos.papelera : [];
  const expedienteKey = idExpediente ? String(idExpediente) : "";
  const estudianteKey = String(idEstudiante);
  const moduloKey = String(idModulo);
  let carpeta = items.find(
    (item) =>
      item.tipo === "carpeta" &&
      ((expedienteKey &&
        String(item.efsrt_id_expediente || "") === expedienteKey) ||
        (String(item.efsrt_id_estudiante || "") === estudianteKey &&
          String(item.efsrt_id_modulo || "") === moduloKey))
  );

  if (!carpeta) {
    carpeta = {
      id: crypto.randomUUID(),
      padre: null,
      tipo: "carpeta",
      nombre: `EFSRT - ${nombreEstudiante || estudianteKey} - ${nombreModulo || moduloKey}`,
      fecha: new Date().toISOString().slice(0, 10),
      color: "#2563eb",
      icono: "carpeta",
      ...(expedienteKey ? { efsrt_id_expediente: expedienteKey } : {}),
      efsrt_id_estudiante: estudianteKey,
      efsrt_id_modulo: moduloKey,
    };

    await api.put("/apps/archivos", {
      datos: { items: [...items, carpeta], papelera },
    });
    invalidateApiCache("/apps/archivos");
  }

  let copiadas = 0;
  const errores = [];

  for (const imagen of imagenes) {
    const formulario = new FormData();
    formulario.append("archivo", imagen, imagen.name);
    formulario.append("padre", carpeta.id);

    try {
      await api.post("/apps/archivos/subir", formulario, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 120000,
      });
      copiadas += 1;
    } catch (error) {
      errores.push(obtenerMensajeError(error));
    }
  }

  invalidateApiCache("/apps/archivos");

  return {
    total: imagenes.length,
    copiadas,
    fallidas: imagenes.length - copiadas,
    mensajeError: errores[0] || "",
  };
}

const REGEX_NOMBRE = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;

export function nombreValido(valor) {
    return REGEX_NOMBRE.test(String(valor ?? '').trim());
}

export function validarDatosPersona({ dni, nombres, name, apellidos, telefono }) {
    if (!/^\d{8}$/.test(String(dni ?? '').trim())) {
        return 'El DNI debe tener exactamente 8 dígitos.';
    }

    if (telefono && !/^\d{9}$/.test(String(telefono).trim())) {
        return 'El celular debe contener exactamente 9 dígitos.';
    }

    const nombre = String(nombres || name || '').trim();
    if (!nombre) {
        return 'Los nombres son obligatorios.';
    }
    if (!nombreValido(nombre)) {
        return 'Los nombres solo deben contener letras, espacios, guiones o apóstrofos.';
    }

    if (!String(apellidos ?? '').trim()) {
        return 'Los apellidos son obligatorios.';
    }
    if (!nombreValido(apellidos)) {
        return 'Los apellidos solo deben contener letras, espacios, guiones o apóstrofos.';
    }

    return null;
}

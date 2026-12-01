/**
 * Script de prueba de flujo End-to-End (API) para el sistema sis_efrst.
 * Valida autenticación, lectura de catálogos/entidades y flujo de registro/consulta.
 */

const API_BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8000/api';
const TEST_EMAIL = process.env.TEST_EMAIL || 'admin@sis-efrst.local';
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'password123';

const testContext = {
  authToken: null,
  createdEmpresaId: null,
};

async function executeRequest(stepName, method, endpoint, body = null) {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const fullUrl = `${API_BASE_URL.replace(/\/+$/, '')}${cleanEndpoint}`;

  const headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };

  if (testContext.authToken) {
    headers['Authorization'] = `Bearer ${testContext.authToken}`;
  }

  const fetchOptions = { method, headers };

  if (body !== null && method !== 'GET' && method !== 'HEAD') {
    fetchOptions.body = JSON.stringify(body);
  }

  console.log(`\n▶ [${stepName}] ${method} ${fullUrl}`);

  const response = await fetch(fullUrl, fetchOptions);
  const rawText = await response.text();

  let parsedData;
  try {
    parsedData = rawText ? JSON.parse(rawText) : null;
  } catch {
    parsedData = rawText;
  }

  console.log(`  ↳ Estado HTTP: ${response.status} (${response.ok ? 'OK' : 'ERROR'})`);
  return { ok: response.ok, status: response.status, data: parsedData };
}

async function testLoginFlow() {
  const result = await executeRequest('1. Login de usuario', 'POST', '/login', {
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  });

  if (!result.ok) {
    throw new Error(`Fallo en login (HTTP ${result.status}): ${JSON.stringify(result.data)}`);
  }

  const token =
    result.data?.token ||
    result.data?.access_token ||
    result.data?.data?.token ||
    null;

  if (!token) {
    throw new Error('Login exitoso en HTTP pero no se encontró token en la respuesta.');
  }

  testContext.authToken = token;
  console.log('  ✔ Token obtenido correctamente.');
}

async function testReadCatalogsFlow() {
  const endpointsToCheck = ['/modulos', '/docentes', '/empresas'];

  for (const route of endpointsToCheck) {
    const result = await executeRequest(`2. Consultar ${route}`, 'GET', route);
    if (!result.ok) {
      throw new Error(`Error al consultar ${route} (HTTP ${result.status}): ${JSON.stringify(result.data)}`);
    }

    const itemsCount = Array.isArray(result.data)
      ? result.data.length
      : Array.isArray(result.data?.data)
        ? result.data.data.length
        : 'objeto';

    console.log(`  ✔ Ruta ${route} disponible. Registros/estructura: ${itemsCount}`);
  }
}

async function testEmpresaCrudFlow() {
  const uniqueSuffix = Date.now();
  const sampleEmpresa = {
    razon_social: `Empresa Test EFSRT ${uniqueSuffix}`,
    ruc: `20${String(uniqueSuffix).slice(-9)}`,
    direccion: 'Av. Huancayo 123, Huancayo',
    telefono: '964000111',
  };

  const createRes = await executeRequest('3a. Crear empresa de prueba', 'POST', '/empresas', sampleEmpresa);
  if (!createRes.ok) {
    throw new Error(`Error al crear empresa (HTTP ${createRes.status}): ${JSON.stringify(createRes.data)}`);
  }

  const createdId = createRes.data?.id || createRes.data?.data?.id || null;
  testContext.createdEmpresaId = createdId;
  console.log(`  ✔ Empresa creada con ID: ${createdId ?? 'no devuelto explícitamente'}`);

  if (createdId) {
    const showRes = await executeRequest('3b. Consultar empresa creada', 'GET', `/empresas/${createdId}`);
    if (!showRes.ok) {
      throw new Error(`Error al leer empresa ${createdId} (HTTP ${showRes.status})`);
    }
    console.log('  ✔ Lectura individual verificada.');

    const deleteRes = await executeRequest('3c. Eliminar empresa de prueba', 'DELETE', `/empresas/${createdId}`);
    if (deleteRes.ok) {
      console.log(`  ✔ Empresa de prueba (${createdId}) eliminada correctamente.`);
    } else {
      console.warn(`  ⚠ No se pudo eliminar la empresa de prueba (${createdId}).`);
    }
  }
}

async function runSystemFlowTests() {
  console.log('====================================================');
  console.log(' INICIANDO SCRIPT DE TESTING DE FLUJO - SIS_EFRST');
  console.log(` URL Base: ${API_BASE_URL}`);
  console.log('====================================================');

  try {
    await testLoginFlow();
    await testReadCatalogsFlow();
    await testEmpresaCrudFlow();
    console.log('\n✅ TODAS LAS PRUEBAS DE FLUJO FINALIZARON CORRECTAMENTE.');
    process.exitCode = 0;
  } catch (error) {
    console.error('\n❌ PRUEBA FALLIDA:', error.message);
    process.exitCode = 1;
  }
}

runSystemFlowTests();

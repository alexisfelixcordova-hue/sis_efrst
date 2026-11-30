<?php

namespace Tests\Unit;

use App\Support\TextoUnicode;
use Illuminate\Http\Request;
use Tests\TestCase;

class TextoUnicodeTest extends TestCase
{
    public function test_normaliza_nombres_con_tildes_y_enye_sin_eliminar_los_caracteres(): void
    {
        $request = Request::create('/', 'POST', [
            'nombres' => "Jose\u{0301}",
            'apellidos' => "Mun\u{0303}oz",
            'password' => "n\u{0303}andú",
        ]);

        TextoUnicode::normalizarCampos($request, ['nombres', 'apellidos']);

        $this->assertSame('José', $request->input('nombres'));
        $this->assertSame('Muñoz', $request->input('apellidos'));
        $this->assertSame("n\u{0303}andú", $request->input('password'));
    }
}

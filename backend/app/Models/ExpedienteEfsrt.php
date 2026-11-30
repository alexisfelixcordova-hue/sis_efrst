<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExpedienteEfsrt extends Model
{
    use HasFactory;

    protected $table = 'expediente_efsrt';
    protected $primaryKey = 'id_expediente';

    protected $fillable = [
        'id_estudiante',
        'id_modulo',
        'id_empresa',
        'id_representante_empresa',
        'fecha_inicio',
        'id_docente_asesor',
        'horas_acumuladas',
        'nota',
        'estado_efsrt',
        'portafolio_fisico_revisado',
        'observaciones',
        'detalle_evaluacion',
        'fecha_validacion',
        'fecha_fin',
    ];

    protected $casts = [
        'detalle_evaluacion' => 'array',
    ];

    // Relaciones
    public function estudiante()
    {
        return $this->belongsTo(Estudiante::class, 'id_estudiante', 'id_estudiante');
    }

    public function modulo()
    {
        return $this->belongsTo(Modulo::class, 'id_modulo', 'id_modulo');
    }

    public function docenteAsesor()
    {
        return $this->belongsTo(User::class, 'id_docente_asesor', 'id_usuario');
    }

    public function empresa()
    {
        return $this->belongsTo(Empresa::class, 'id_empresa', 'id_empresa');
    }

    public function representanteEmpresa()
    {
        return $this->belongsTo(
            RepresentanteEmpresa::class,
            'id_representante_empresa',
            'id_representante_empresa'
        );
    }

    public function evidencias()
    {
        return $this->hasMany(EvidenciaEfsrt::class, 'id_expediente', 'id_expediente');
    }

    public function constancias()
    {
        return $this->hasMany(ConstanciaEmitida::class, 'id_expediente', 'id_expediente');
    }
}
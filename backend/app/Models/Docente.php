<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Docente extends Model
{
    protected $table = 'docentes';

    protected $primaryKey = 'id_docente';

    protected $fillable = [
        'id_usuario',
        'codigo',
        'departamento',
        'grado',
        'especialidad',
        'condicion',
        'telefono',
        'capacidad',
        'sede',
        'biografia',
    ];

    public function usuario()
    {
        return $this->belongsTo(User::class, 'id_usuario', 'id_usuario');
    }

    public function asignaciones()
    {
        return $this->hasMany(AsignacionAsesor::class, 'id_docente', 'id_usuario');
    }
}

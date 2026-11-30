<?php

namespace Tests\Unit;

use App\Models\AsignacionAsesor;
use App\Models\ConstanciaEmitida;
use App\Models\Docente;
use App\Models\Estudiante;
use App\Models\ExpedienteEfsrt;
use App\Models\Modulo;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Tests\TestCase;

class EfsrtRelationshipsTest extends TestCase
{
    public function test_expediente_relations_use_the_real_related_models_and_keys(): void
    {
        $this->assertBelongsTo(new ExpedienteEfsrt, 'modulo', Modulo::class, 'id_modulo', 'id_modulo');
        $this->assertBelongsTo(new ExpedienteEfsrt, 'docenteAsesor', User::class, 'id_docente_asesor', 'id_usuario');
        $this->assertBelongsTo(new ExpedienteEfsrt, 'estudiante', Estudiante::class, 'id_estudiante', 'id_estudiante');
        $this->assertHasMany(new ExpedienteEfsrt, 'constancias', ConstanciaEmitida::class, 'id_expediente', 'id_expediente');
    }

    public function test_constancia_relations_link_the_expediente_and_admin_user(): void
    {
        $this->assertBelongsTo(new ConstanciaEmitida, 'expediente', ExpedienteEfsrt::class, 'id_expediente', 'id_expediente');
        $this->assertBelongsTo(new ConstanciaEmitida, 'administrador', User::class, 'id_administrador', 'id_usuario');
        $this->assertBelongsTo(new ConstanciaEmitida, 'modulo', Modulo::class, 'id_modulo', 'id_modulo');
    }

    public function test_docente_profile_and_student_assignment_relations_use_user_ids(): void
    {
        $this->assertHasOne(new User, 'docenteProfile', Docente::class, 'id_usuario', 'id_usuario');
        $this->assertHasMany(new User, 'asignacionesAsesor', AsignacionAsesor::class, 'id_docente', 'id_usuario');
        $this->assertBelongsTo(new AsignacionAsesor, 'docente', User::class, 'id_docente', 'id_usuario');
    }

    private function assertBelongsTo(
        Model $model,
        string $relationName,
        string $relatedClass,
        string $foreignKey,
        string $ownerKey
    ): void {
        $relation = $model->{$relationName}();

        $this->assertInstanceOf(BelongsTo::class, $relation);
        $this->assertInstanceOf($relatedClass, $relation->getRelated());
        $this->assertSame($foreignKey, $relation->getForeignKeyName());
        $this->assertSame($ownerKey, $relation->getOwnerKeyName());
    }

    private function assertHasMany(
        Model $model,
        string $relationName,
        string $relatedClass,
        string $foreignKey,
        string $localKey
    ): void {
        $relation = $model->{$relationName}();

        $this->assertInstanceOf(HasMany::class, $relation);
        $this->assertInstanceOf($relatedClass, $relation->getRelated());
        $this->assertSame($foreignKey, $relation->getForeignKeyName());
        $this->assertSame($localKey, $relation->getLocalKeyName());
    }

    private function assertHasOne(
        Model $model,
        string $relationName,
        string $relatedClass,
        string $foreignKey,
        string $localKey
    ): void {
        $relation = $model->{$relationName}();

        $this->assertInstanceOf(HasOne::class, $relation);
        $this->assertInstanceOf($relatedClass, $relation->getRelated());
        $this->assertSame($foreignKey, $relation->getForeignKeyName());
        $this->assertSame($localKey, $relation->getLocalKeyName());
    }
}

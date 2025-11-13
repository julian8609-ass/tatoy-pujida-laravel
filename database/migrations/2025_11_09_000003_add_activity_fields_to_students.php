<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('students', function (Blueprint $table) {
            if (!Schema::hasColumn('students', 'roll')) {
                $table->string('roll')->nullable()->after('email');
            }
            if (!Schema::hasColumn('students', 'year')) {
                $table->string('year')->nullable()->after('roll');
            }
            if (!Schema::hasColumn('students', 'semester')) {
                $table->string('semester')->nullable()->after('year');
            }
            if (!Schema::hasColumn('students', 'batch')) {
                $table->string('batch')->nullable()->after('semester');
            }

            // activity fields
            if (!Schema::hasColumn('students', 'attendance_percent')) {
                $table->decimal('attendance_percent', 5, 2)->nullable()->after('batch');
            }
            if (!Schema::hasColumn('students', 'enrolled_at')) {
                $table->date('enrolled_at')->nullable()->after('attendance_percent');
            }
            if (!Schema::hasColumn('students', 'last_login_at')) {
                $table->dateTime('last_login_at')->nullable()->after('enrolled_at');
            }
        });
    }

    public function down()
    {
        Schema::table('students', function (Blueprint $table) {
            if (Schema::hasColumn('students', 'last_login_at')) $table->dropColumn('last_login_at');
            if (Schema::hasColumn('students', 'enrolled_at')) $table->dropColumn('enrolled_at');
            if (Schema::hasColumn('students', 'attendance_percent')) $table->dropColumn('attendance_percent');
            if (Schema::hasColumn('students', 'batch')) $table->dropColumn('batch');
            if (Schema::hasColumn('students', 'semester')) $table->dropColumn('semester');
            if (Schema::hasColumn('students', 'year')) $table->dropColumn('year');
            if (Schema::hasColumn('students', 'roll')) $table->dropColumn('roll');
        });
    }
};

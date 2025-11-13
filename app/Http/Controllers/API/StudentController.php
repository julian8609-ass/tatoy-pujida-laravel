<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Student;

class StudentController extends Controller
{
    public function index()
    {
        return Student::all();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'first_name' => 'required|string',
            'last_name' => 'nullable|string',
            'email' => 'nullable|email',
            'class' => 'nullable|string',
            'roll' => 'nullable|string',
            'year' => 'nullable|string',
            'semester' => 'nullable|string',
            'batch' => 'nullable|string',
            'attendance_percent' => 'nullable|numeric|min:0|max:100',
            'enrolled_at' => 'nullable|date',
            'last_login_at' => 'nullable|date',
            'active' => 'nullable|boolean',
        ]);
        $student = Student::create($data);
        return response()->json($student, 201);
    }

    public function show($id)
    {
        return Student::findOrFail($id);
    }

    public function update(Request $request, $id)
    {
        $student = Student::findOrFail($id);
        $data = $request->validate([
            'first_name' => 'sometimes|required|string',
            'last_name' => 'nullable|string',
            'email' => 'nullable|email',
            'class' => 'nullable|string',
            'roll' => 'nullable|string',
            'year' => 'nullable|string',
            'semester' => 'nullable|string',
            'batch' => 'nullable|string',
            'attendance_percent' => 'nullable|numeric|min:0|max:100',
            'enrolled_at' => 'nullable|date',
            'last_login_at' => 'nullable|date',
            'active' => 'nullable|boolean',
        ]);
        $student->update($data);
        return response()->json($student);
    }

    public function setActive(Request $request, $id)
    {
        $student = Student::findOrFail($id);
        $data = $request->validate([
            'active' => 'required|boolean',
        ]);
        $student->active = $data['active'];
        $student->save();
        return response()->json($student);
    }

    public function destroy($id)
    {
        $student = Student::findOrFail($id);
        $student->delete();
        return response()->json(['message' => 'Deleted']);
    }
}

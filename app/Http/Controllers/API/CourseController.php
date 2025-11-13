<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Course;

class CourseController extends Controller
{
    public function index()
    {
        return Course::all();
    }

    public function store(Request $request)
    {
        // Accept `title` (or `course_name` as alias) and map to the DB `title` column.
        $data = $request->validate([
            'title' => 'nullable|string',
            'course_name' => 'nullable|string',
            'code' => 'nullable|string',
            'description' => 'nullable|string',
            'program' => 'nullable|string',
        ]);
        $name = $data['title'] ?? $data['course_name'] ?? null;
        if (!$name) {
            return response()->json(['message' => 'The title field is required.'], 422);
        }
        $payload = [
            'title' => $name,
            'code' => $data['code'] ?? null,
            'description' => $data['description'] ?? null,
            'program' => $data['program'] ?? null,
        ];
        $course = Course::create($payload);
        return response()->json($course, 201);
    }

    public function show($id)
    {
        return Course::findOrFail($id);
    }

    public function update(Request $request, $id)
    {
        $course = Course::findOrFail($id);
        $data = $request->validate([
            'title' => 'nullable|string',
            'course_name' => 'nullable|string',
            'code' => 'nullable|string',
            'description' => 'nullable|string',
            'program' => 'nullable|string',
        ]);
        $name = $data['title'] ?? $data['course_name'] ?? null;
        $payload = [];
        if ($name !== null) $payload['title'] = $name;
    if (array_key_exists('code', $data)) $payload['code'] = $data['code'];
    if (array_key_exists('description', $data)) $payload['description'] = $data['description'];
    if (array_key_exists('program', $data)) $payload['program'] = $data['program'];
        if (!empty($payload)) {
            $course->update($payload);
        }
        return response()->json($course);
    }

    public function destroy($id)
    {
        $course = Course::findOrFail($id);
        $course->delete();
        return response()->json(['message' => 'Deleted']);
    }
}

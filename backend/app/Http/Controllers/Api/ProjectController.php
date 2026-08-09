<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Project::query();

        if ($request->filled('search')) {
            $search = $request->string('search')->trim();
            $query->where(function ($q) use ($search) {
                $q->where('client_name', 'like', "%{$search}%")
                    ->orWhere('project_name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status')->toString());
        }

        if ($request->filled('priority')) {
            $query->where('priority', $request->string('priority')->toString());
        }

        if ($request->filled('sortBy')) {
            $column = $request->string('sortBy')->toString();
            $direction = $request->string('sortDirection', 'asc')->toString() === 'desc' ? 'desc' : 'asc';

            $sortable = ['client_name', 'project_name', 'status', 'priority', 'start_date', 'due_date'];
            if (in_array($column, $sortable, true)) {
                $query->orderBy($column, $direction);
            }
        }

        return ProjectResource::collection($query->get());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreProjectRequest $request): \Illuminate\Http\JsonResponse
    {
        $project = Project::create($this->toDatabaseFields($request->validated()));

        return (new ProjectResource($project))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Project $project): ProjectResource
    {
        return new ProjectResource($project);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateProjectRequest $request, Project $project): ProjectResource
    {
        $project->update($this->toDatabaseFields($request->validated()));

        return new ProjectResource($project);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Project $project): \Illuminate\Http\Response
    {
        $project->delete();

        return response()->noContent();
    }

    /**
     * Translate camelCase API fields to snake_case database columns.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function toDatabaseFields(array $data): array
    {
        return [
            'client_name' => $data['clientName'],
            'project_name' => $data['projectName'],
            'description' => $data['description'] ?? null,
            'status' => $data['status'],
            'priority' => $data['priority'],
            'start_date' => $data['startDate'],
            'due_date' => $data['dueDate'],
        ];
    }
}
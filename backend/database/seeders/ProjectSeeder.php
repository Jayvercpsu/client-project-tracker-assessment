<?php

namespace Database\Seeders;

use App\Models\Project;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class ProjectSeeder extends Seeder
{
    /**
     * Seed the projects table from the assessment test data.
     */
    public function run(): void
    {
        $path = database_path('data/test_data.json');
        $projects = json_decode(File::get($path), true);

        foreach ($projects as $project) {
            Project::updateOrCreate(
                ['id' => $project['id']],
                [
                    'client_name' => $project['clientName'],
                    'project_name' => $project['projectName'],
                    'description' => $project['description'],
                    'status' => $project['status'],
                    'priority' => $project['priority'],
                    'start_date' => $project['startDate'],
                    'due_date' => $project['dueDate'],
                ]
            );
        }
    }
}
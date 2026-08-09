<?php

namespace Database\Factories;

use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    protected $model = Project::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'client_name' => fake()->company(),
            'project_name' => fake()->words(3, true),
            'description' => fake()->sentence(),
            'status' => fake()->randomElement(['Planning', 'In Progress', 'On Hold', 'Completed']),
            'priority' => fake()->randomElement(['Low', 'Medium', 'High']),
            'start_date' => '2026-01-01',
            'due_date' => '2026-03-01',
        ];
    }
}
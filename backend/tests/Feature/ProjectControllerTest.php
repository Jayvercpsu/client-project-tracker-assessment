<?php

namespace Tests\Feature;

use App\Models\Project;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectControllerTest extends TestCase
{
    use RefreshDatabase;

    private array $validPayload = [
        'clientName' => 'Acme Corporation',
        'projectName' => 'Corporate Website Redesign',
        'description' => 'Redesign the corporate website.',
        'status' => 'In Progress',
        'priority' => 'High',
        'startDate' => '2026-06-01',
        'dueDate' => '2026-07-15',
    ];

    public function test_index_returns_all_projects_as_camelCase_resources(): void
    {
        Project::create([
            'client_name' => 'Test Client',
            'project_name' => 'Test Project',
            'status' => 'Planning',
            'priority' => 'Low',
            'start_date' => '2026-01-01',
            'due_date' => '2026-02-01',
        ]);

        $response = $this->getJson('/api/projects');

        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    [
                        'id',
                        'clientName',
                        'projectName',
                        'description',
                        'status',
                        'priority',
                        'startDate',
                        'dueDate',
                    ],
                ],
            ])
            ->assertJsonCount(1, 'data');
    }

    public function test_show_returns_a_single_project(): void
    {
        $project = Project::factory()->create();

        $this->getJson("/api/projects/{$project->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $project->id)
            ->assertJsonPath('data.clientName', $project->client_name)
            ->assertJsonPath('data.projectName', $project->project_name);
    }

    public function test_show_returns_404_for_non_existent_project(): void
    {
        $this->getJson('/api/projects/999')
            ->assertNotFound()
            ->assertJsonStructure(['message']);
    }

    public function test_store_creates_a_project(): void
    {
        $response = $this->postJson('/api/projects', $this->validPayload);

        $response->assertCreated()
            ->assertJsonPath('data.clientName', 'Acme Corporation')
            ->assertJsonPath('data.startDate', '2026-06-01')
            ->assertJsonPath('data.dueDate', '2026-07-15');

        $this->assertDatabaseHas('projects', [
            'client_name' => 'Acme Corporation',
            'project_name' => 'Corporate Website Redesign',
        ]);
    }

    public function test_store_rejects_missing_client_name(): void
    {
        $response = $this->postJson('/api/projects', array_merge($this->validPayload, [
            'clientName' => '',
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['clientName']);
    }

    public function test_store_rejects_missing_project_name(): void
    {
        $response = $this->postJson('/api/projects', array_merge($this->validPayload, [
            'projectName' => '',
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['projectName']);
    }

    public function test_store_rejects_invalid_status(): void
    {
        $response = $this->postJson('/api/projects', array_merge($this->validPayload, [
            'status' => 'Archived',
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['status']);
    }

    public function test_store_rejects_invalid_priority(): void
    {
        $response = $this->postJson('/api/projects', array_merge($this->validPayload, [
            'priority' => 'Urgent',
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['priority']);
    }

    public function test_store_rejects_due_date_before_start_date(): void
    {
        $response = $this->postJson('/api/projects', array_merge($this->validPayload, [
            'startDate' => '2026-07-15',
            'dueDate' => '2026-06-01',
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['dueDate']);
    }

    public function test_store_rejects_datetime_string_instead_of_date_only(): void
    {
        $response = $this->postJson('/api/projects', array_merge($this->validPayload, [
            'startDate' => '2026-06-01T00:00:00',
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['startDate']);
    }

    public function test_update_modifies_an_existing_project(): void
    {
        $project = Project::factory()->create();

        $response = $this->putJson("/api/projects/{$project->id}", $this->validPayload);

        $response->assertOk()
            ->assertJsonPath('data.id', $project->id)
            ->assertJsonPath('data.clientName', 'Acme Corporation');

        $this->assertDatabaseHas('projects', [
            'id' => $project->id,
            'client_name' => 'Acme Corporation',
        ]);
    }

    public function test_update_rejects_invalid_payload(): void
    {
        $project = Project::factory()->create();

        $response = $this->putJson("/api/projects/{$project->id}", array_merge($this->validPayload, [
            'priority' => 'Immediate',
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['priority']);
    }

    public function test_update_returns_404_for_non_existent_project(): void
    {
        $this->putJson('/api/projects/999', $this->validPayload)
            ->assertNotFound();
    }

    public function test_destroy_deletes_a_project(): void
    {
        $project = Project::factory()->create();

        $this->deleteJson("/api/projects/{$project->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('projects', ['id' => $project->id]);
    }

    public function test_destroy_returns_404_for_non_existent_project(): void
    {
        $this->deleteJson('/api/projects/999')
            ->assertNotFound();
    }

    public function test_index_filters_by_status(): void
    {
        Project::factory()->create(['status' => 'Planning']);
        Project::factory()->create(['status' => 'Completed']);

        $response = $this->getJson('/api/projects?status=Planning');

        $response->assertOk()->assertJsonCount(1, 'data');
        $this->assertSame('Planning', $response->json('data.0.status'));
    }

    public function test_index_filters_by_priority(): void
    {
        Project::factory()->create(['priority' => 'High']);
        Project::factory()->create(['priority' => 'Low']);

        $response = $this->getJson('/api/projects?priority=High');

        $response->assertOk()->assertJsonCount(1, 'data');
        $this->assertSame('High', $response->json('data.0.priority'));
    }

    public function test_index_searches_client_and_project_names(): void
    {
        Project::factory()->create(['client_name' => 'Acme Corporation']);
        Project::factory()->create(['project_name' => 'Acme Website']);
        Project::factory()->create(['client_name' => 'Unrelated']);

        $response = $this->getJson('/api/projects?search=Acme');

        $response->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_index_sorts_by_due_date(): void
    {
        Project::factory()->create(['due_date' => '2026-03-01', 'client_name' => 'Zed']);
        Project::factory()->create(['due_date' => '2026-01-01', 'client_name' => 'Alpha']);

        $response = $this->getJson('/api/projects?sortBy=due_date&sortDirection=asc');

        $response->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.clientName', 'Alpha')
            ->assertJsonPath('data.1.clientName', 'Zed');
    }
}
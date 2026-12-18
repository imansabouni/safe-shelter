<?php

namespace Tests\Feature;

use App\Models\Card;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function makeCard(User $owner, string $code, string $name): Card
    {
        return Card::create([
            'user_id' => $owner->id,
            'family_code' => $code,
            'family_name' => $name,
        ]);
    }

    public function test_admin_routes_require_a_token(): void
    {
        $this->getJson('/api/cards')->assertUnauthorized();
        $this->getJson('/api/help-requests')->assertUnauthorized();
        $this->getJson('/api/unregistered')->assertUnauthorized();
        $this->getJson('/api/qr-logs')->assertUnauthorized();
        $this->postJson('/api/shelters', ['name' => 'X'])->assertUnauthorized();
        $this->deleteJson('/api/shelters/1')->assertUnauthorized();
        $this->postJson('/api/cards/1/add-balance', ['amount' => 1000])->assertUnauthorized();
        $this->postJson('/api/notifications', ['title' => 'X'])->assertUnauthorized();
        $this->postJson('/api/invite', ['email' => 'a@b.com'])->assertUnauthorized();
    }

    public function test_logged_in_panel_user_can_use_admin_routes(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));

        $this->getJson('/api/cards')->assertOk();
        $this->getJson('/api/me')->assertOk();
    }

    public function test_public_routes_stay_open_for_the_mobile_app(): void
    {
        $this->getJson('/api/shelters')->assertOk();
        $this->getJson('/api/secondary-shelters')->assertOk();
        $this->getJson('/api/comments')->assertOk();
        $this->getJson('/api/notifications')->assertOk();
    }

    public function test_mobile_gets_only_its_own_family_by_code(): void
    {
        $owner = User::factory()->create(['role' => 'staff']);
        $this->makeCard($owner, 'ABC123', 'Family A');
        $this->makeCard($owner, 'XYZ789', 'Family B');

        $this->getJson('/api/cards/by-code/abc123')
            ->assertOk()
            ->assertJsonPath('family_code', 'ABC123')
            ->assertJsonPath('family_name', 'Family A')
            ->assertJsonStructure(['members']);

        $this->getJson('/api/cards/by-code/NOPE00')->assertNotFound();
    }

    public function test_nearby_rejects_non_numeric_coordinates(): void
    {
        $this->getJson('/api/shelters/nearby?lat=1)%20OR%201=1--&lng=28')->assertStatus(400);
        $this->getJson('/api/shelters/nearby?lat=41&lng=abc')->assertStatus(400);
        $this->getJson('/api/shelters/nearby?lat=200&lng=28')->assertStatus(400);
        $this->getJson('/api/shelters/nearby')->assertStatus(400);
    }

    public function test_nearby_still_works_with_valid_coordinates(): void
    {
        \Illuminate\Support\Facades\DB::table('shelters')->insert([
            'name' => 'Test Shelter', 'district' => 'Fatih', 'status' => 'open',
            'lat' => 41.01, 'lng' => 28.97, 'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->getJson('/api/shelters/nearby?lat=41.0082&lng=28.9784')->assertOk();
    }
}

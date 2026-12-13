<?php

use App\Models\Article;
use App\Models\Category;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get('/settings/profile');

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('settings/profile')
        ->where('accountDetails.roleLabel', null)
        ->has('accountDetails.sections', 0)
        ->where('deleteAccountBlockedReason', null));
});

test('profile page includes the staff role and assigned sections', function () {
    $category = Category::factory()->create();
    $user = User::factory()->head()->create();
    $user->categories()->attach($category);

    $this->actingAs($user)
        ->get('/settings/profile')
        ->assertInertia(fn (Assert $page) => $page
            ->where('accountDetails.roleLabel', 'Section Head')
            ->where('accountDetails.sections.0.id', $category->id)
            ->where('accountDetails.sections.0.name', $category->name));
});

test('profile information can be updated', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch('/settings/profile', [
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/settings/profile');

    $user->refresh();

    expect($user->name)->toBe('Test User');
    expect($user->email)->toBe('test@example.com');
    expect($user->email_verified_at)->toBeNull();
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch('/settings/profile', [
            'name' => 'Test User',
            'email' => $user->email,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/settings/profile');

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('user can delete their account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->delete('/settings/profile', [
            'password' => 'password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/');

    $this->assertGuest();
    expect($user->fresh())->toBeNull();
});

test('correct password must be provided to delete account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from('/settings/profile')
        ->delete('/settings/profile', [
            'password' => 'wrong-password',
        ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect('/settings/profile');

    expect($user->fresh())->not->toBeNull();
});

test('the last active admin cannot delete their account', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->from('/settings/profile')
        ->delete('/settings/profile', ['password' => 'password'])
        ->assertSessionHasErrors([
            'account' => 'The last active Admin account cannot be deleted. Assign another active Admin first.',
        ])
        ->assertRedirect('/settings/profile');

    $this->assertAuthenticatedAs($admin);
    expect($admin->fresh())->not->toBeNull();
});

test('account deletion is blocked while newsroom records reference the user', function () {
    $user = User::factory()->create();
    $article = Article::factory()->create(['author_id' => $user->id]);

    $this->actingAs($user)
        ->from('/settings/profile')
        ->delete('/settings/profile', ['password' => 'password'])
        ->assertSessionHasErrors([
            'account' => 'This account is still referenced by article bylines, uploaded media, assignments, or correction requests. Reassign or resolve those records before deleting the account.',
        ])
        ->assertRedirect('/settings/profile');

    $this->assertAuthenticatedAs($user);
    expect($user->fresh())->not->toBeNull();
    expect($article->fresh())->not->toBeNull();
});

test('an admin can delete their account when another active admin remains', function () {
    $admin = User::factory()->admin()->create();
    User::factory()->admin()->create();

    $this->actingAs($admin)
        ->delete('/settings/profile', ['password' => 'password'])
        ->assertRedirect('/');

    $this->assertGuest();
    expect($admin->fresh())->toBeNull();
});

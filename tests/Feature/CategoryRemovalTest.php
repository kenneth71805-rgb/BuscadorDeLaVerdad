<?php

use App\Models\Article;
use App\Models\Assignment;
use App\Models\Category;
use App\Models\User;

it('allows admins to remove an unused category and records the action', function () {
    $admin = User::factory()->admin()->create();
    $category = Category::factory()->create(['name' => 'Unused section']);

    $this->actingAs($admin)
        ->delete("/admin/categories/{$category->id}")
        ->assertRedirect('/admin/categories')
        ->assertSessionHas('success', 'Section “Unused section” removed.');

    $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    $this->assertDatabaseHas('audit_logs', [
        'action' => 'category.deleted',
        'subject_type' => Category::class,
        'subject_id' => $category->id,
    ]);
});

it('prevents removing categories with active or soft-deleted articles', function () {
    $admin = User::factory()->admin()->create();
    $category = Category::factory()->create();
    $article = Article::factory()->for($category)->create();
    $article->delete();

    $this->actingAs($admin)
        ->get('/admin/categories')
        ->assertInertia(fn ($page) => $page->where('categories.0.can_remove', false));

    $this->delete("/admin/categories/{$category->id}")
        ->assertSessionHasErrors('category');

    $this->assertDatabaseHas('categories', ['id' => $category->id]);
});

it('prevents removing categories with assignments', function () {
    $admin = User::factory()->admin()->create();
    $category = Category::factory()->create();
    $assignment = new Assignment([
        'category_id' => $category->id,
        'assigned_to' => $admin->id,
        'title' => 'Section assignment',
        'due_at' => now()->addDay(),
    ]);
    $assignment->forceFill(['created_by' => $admin->id])->save();

    $this->actingAs($admin)
        ->delete("/admin/categories/{$category->id}")
        ->assertSessionHasErrors('category');

    $this->assertDatabaseHas('categories', ['id' => $category->id]);
});

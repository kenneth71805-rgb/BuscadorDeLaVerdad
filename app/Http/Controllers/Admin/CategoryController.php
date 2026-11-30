<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Models\AuditLog;
use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class CategoryController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/categories/index', [
            'categories' => Category::orderBy('sort_order')->orderBy('name')
                ->withCount(['articles', 'articles as all_articles_count' => fn ($query) => $query->withTrashed(), 'assignments'])
                ->get()
                ->map(fn (Category $category) => $category->only(['id', 'name', 'slug', 'sort_order', 'is_active', 'show_in_nav']) + [
                    'articles_count' => $category->articles_count,
                    'can_remove' => $category->all_articles_count === 0 && $category->assignments_count === 0,
                ]),
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/categories/create');
    }

    public function store(CategoryRequest $request)
    {
        $data = $request->validated();
        $category = Category::create($data + ['slug' => Str::slug($data['name'])]);
        AuditLog::record('category.created', $category, ['name' => $category->name], $request->user());

        return redirect()->route('admin.categories.index')->with('success', "Section “{$category->name}” created.");
    }

    public function edit(Category $category)
    {
        return Inertia::render('admin/categories/edit', [
            'category' => $category->only(['id', 'name', 'slug', 'description', 'sort_order', 'is_active', 'show_in_nav']),
        ]);
    }

    public function update(CategoryRequest $request, Category $category)
    {
        $category->update($request->validated());
        AuditLog::record('category.updated', $category, $category->getChanges(), $request->user());

        return redirect()->route('admin.categories.index')->with('success', 'Section saved.');
    }

    public function archive(Request $request, Category $category)
    {
        $data = $request->validate(['archived' => ['required', 'boolean']]);
        $category->is_active = ! $data['archived'];
        $category->save();
        AuditLog::record($data['archived'] ? 'category.archived' : 'category.restored', $category, ['is_active' => $category->is_active], $request->user());

        return back()->with('success', $data['archived'] ? 'Section deactivated.' : 'Section reactivated.');
    }

    public function destroy(Request $request, Category $category): RedirectResponse
    {
        if ($category->articles()->withTrashed()->exists() || $category->assignments()->exists()) {
            return back()->withErrors([
                'category' => 'Sections with articles or assignments cannot be removed. Deactivate this section instead.',
            ]);
        }

        $categoryId = $category->id;
        $categoryName = $category->name;
        $category->delete();
        AuditLog::record('category.deleted', $category, ['category_id' => $categoryId, 'name' => $categoryName], $request->user());

        return redirect()->route('admin.categories.index')->with('success', "Section “{$categoryName}” removed.");
    }
}

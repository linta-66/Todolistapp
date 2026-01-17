import { Injectable, signal, computed, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Todo, Priority, Category } from '../models/todo.model';

@Injectable({
    providedIn: 'root'
})
export class TodoService {
    private readonly STORAGE_KEY = 'high_end_todo_app_tasks';
    private readonly THEME_KEY = 'high_end_todo_app_theme';
    private platformId = inject(PLATFORM_ID);


    private todosSignal = signal<Todo[]>(this.loadFromStorage());
    isDarkMode = signal<boolean>(this.loadTheme());
    todos = computed(() => this.todosSignal());
    completedCount = computed(() => this.todosSignal().filter(t => t.completed).length);
    pendingCount = computed(() => this.todosSignal().filter(t => !t.completed).length);
    constructor() {
        
        effect(() => {
            const todos = this.todosSignal();
            if (isPlatformBrowser(this.platformId)) {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(todos));
            }
        });

        effect(() => {
            const dark = this.isDarkMode();
            if (isPlatformBrowser(this.platformId)) {
                localStorage.setItem(this.THEME_KEY, dark ? 'dark' : 'light');
                if (dark) {
                    document.documentElement.classList.add('dark');
                } else {
                    document.documentElement.classList.remove('dark');
                }
            }
        });
    }

    private loadTheme(): boolean {
        if (isPlatformBrowser(this.platformId)) {
            return localStorage.getItem(this.THEME_KEY) === 'dark';
        }
        return false;
    }

    toggleTheme() {
        this.isDarkMode.update(dark => !dark);
    }

    private loadFromStorage(): Todo[] {
        if (isPlatformBrowser(this.platformId)) {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            if (!stored) return [];
            try {
                return JSON.parse(stored).map((t: any) => ({
                    ...t,
                    createdAt: new Date(t.createdAt),
                    dueDate: t.dueDate ? new Date(t.dueDate) : undefined
                }));
            } catch (e) {
                console.error('Failed to parse todos from storage', e);
                return [];
            }
        }
        return [];
    }

    addTodo(title: string, priority: Priority = 'medium', category: Category = 'Personal', dueDate?: Date) {
        const newTodo: Todo = {
            id: crypto.randomUUID(),
            title,
            priority,
            category,
            dueDate,
            completed: false,
            createdAt: new Date()
        };
        this.todosSignal.update(todos => [newTodo, ...todos]);
    }

    toggleTodo(id: string) {
        this.todosSignal.update(todos =>
            todos.map(todo =>
                todo.id === id ? { ...todo, completed: !todo.completed } : todo
            )
        );
    }

    deleteTodo(id: string) {
        this.todosSignal.update(todos => todos.filter(todo => todo.id !== id));
    }

    updateTodo(updatedTodo: Todo) {
        this.todosSignal.update(todos =>
            todos.map(todo => todo.id === updatedTodo.id ? updatedTodo : todo)
        );
    }

    clearCompleted() {
        this.todosSignal.update(todos => todos.filter(todo => !todo.completed));
    }
}

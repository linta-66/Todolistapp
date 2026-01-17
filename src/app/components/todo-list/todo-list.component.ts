import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { TodoService } from '../../services/todo.service';
import { TodoItemComponent } from '../todo-item/todo-item.component';
import { TodoFormComponent } from '../todo-form/todo-form.component';
import { Priority, Category } from '../../models/todo.model';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TodoItemComponent, TodoFormComponent],
  animations: [
    trigger('listAnimation', [
      transition('* <=> *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          stagger('60ms', animate('400ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' })))
        ], { optional: true }),
        query(':leave', [
          animate('200ms ease-in', style({ opacity: 0, transform: 'scale(0.95)' }))
        ], { optional: true })
      ])
    ])
  ],
  template: `
    <div class="taskflow-container">
      <header class="main-header">
        <div class="logo-section">
          <div class="logo">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="var(--accent-primary)" />
              <path d="M2 17L12 22L22 17" stroke="var(--accent-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M2 12L12 17L22 12" stroke="var(--accent-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <h1 class="title">TaskFlow</h1>
          </div>
          <button class="theme-toggle" (click)="todoService.toggleTheme()" [attr.aria-label]="todoService.isDarkMode() ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
             @if (todoService.isDarkMode()) {
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
             } @else {
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
             }
          </button>
        </div>
        <p class="subtitle">Focus on what matters most.</p>
      </header>

      <app-todo-form (addTodo)="onAddTodo($event)"></app-todo-form>

      <div class="stats-dashboard">
        <div class="stats-grid">
          <div class="stat-card glass-card">
            <div class="stat-icon total"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg></div>
            <div class="stat-info">
              <span class="stat-value">{{ todos().length }}</span>
              <span class="stat-label">TOTAL</span>
            </div>
          </div>
          <div class="stat-card glass-card">
            <div class="stat-icon pending"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
            <div class="stat-info">
              <span class="stat-value">{{ pendingCount() }}</span>
              <span class="stat-label">PENDING</span>
            </div>
          </div>
          <div class="stat-card glass-card">
            <div class="stat-icon done"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
            <div class="stat-info">
              <span class="stat-value">{{ completedCount() }}</span>
              <span class="stat-label">DONE</span>
            </div>
          </div>
        </div>
        
        <div class="progress-section" [class.show]="todos().length > 0">
           <div class="progress-header">
             <span class="progress-label">Overall Progress</span>
             <span class="progress-percentage">{{ progress() }}%</span>
           </div>
           <div class="progress-bar-bg">
             <div class="progress-bar-fill" [style.width.%]="progress()"></div>
           </div>
        </div>
      </div>

      <div class="controls-row">
        <div class="search-box glass-card">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" [(ngModel)]="searchQuery" placeholder="Search tasks...">
        </div>
        <div class="filters">
          <select [(ngModel)]="filter" class="glass-card">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <select [(ngModel)]="sortBy" class="glass-card">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="priority">Priority</option>
            <option value="category">Category</option>
          </select>
        </div>
      </div>

      <div class="list-section">
        <div class="list-header">
          <h2 class="section-title">Tasks ({{ filteredTodos().length }})</h2>
          @if (completedCount() > 0) {
            <button class="clear-btn" (click)="todoService.clearCompleted()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              Clear Completed
            </button>
          }
        </div>

        <div class="todo-list" [@listAnimation]="filteredTodos().length">
          @for (todo of filteredTodos(); track todo.id) {
            <app-todo-item 
              [todo]="todo" 
              (toggle)="todoService.toggleTodo($event)"
              (delete)="todoService.deleteTodo($event)"
              (update)="onUpdateTodo($event)"
            ></app-todo-item>
          } @empty {
            <div class="empty-state" @listAnimation>
              <div class="empty-icon">✨</div>
              <p>All clear! Relax or add a new task.</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .taskflow-container {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .main-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .logo-section {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2rem;
      position: relative;
      width: 100%;
    }

    .logo {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    .theme-toggle {
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      color: var(--text-main);
      width: 44px;
      height: 44px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
      transition: var(--transition);
    }

    .theme-toggle:hover {
      transform: translateY(-50%) rotate(15deg);
      border-color: var(--accent-primary);
    }

    .title {
      font-size: 3rem;
      margin: 0;
      font-weight: 800;
      letter-spacing: -0.02em;
      background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .subtitle {
      color: var(--text-muted);
      margin: 0.5rem 0 0;
      font-size: 1rem;
    }

    .stats-dashboard {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.25rem;
      width: 100%;
    }

    .stat-card {
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      justify-content: center;
    }

    .stat-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(var(--accent-primary-rgb, 0,0,0), 0.1);
    }

    .stat-icon.total { color: var(--accent-primary); }
    .stat-icon.pending { color: var(--priority-medium); }
    .stat-icon.done { color: var(--priority-low); }

    .stat-info {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 800;
      line-height: 1;
    }

    .stat-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      font-weight: 700;
      letter-spacing: 0.05em;
      margin-top: 0.25rem;
    }

    .progress-section {
      display: none;
      flex-direction: column;
      gap: 0.75rem;
    }

    .progress-section.show {
      display: flex;
    }

    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .progress-label { color: var(--text-muted); }
    .progress-percentage { color: var(--accent-primary); }

    .progress-bar-bg {
      height: 8px;
      background: var(--card-border);
      border-radius: 10px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary));
      transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .controls-row {
      display: flex;
      gap: 1rem;
      width: 100%;
    }

    .search-box {
      flex: 1;
      display: flex;
      align-items: center;
      padding: 0 1.25rem;
      gap: 0.75rem;
    }

    .search-box input {
      background: transparent;
      border: none;
      color: var(--text-main);
      width: 100%;
      padding: 0.85rem 0;
      outline: none;
    }

    .filters {
      display: flex;
      gap: 0.75rem;
    }

    .filters select {
      flex: 1;
      min-width: 130px;
    }

    .list-section {
      width: 100%;
    }

    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.25rem;
    }

    .section-title {
      font-size: 1.1rem;
      font-weight: 700;
      margin: 0;
      color: var(--text-main);
    }

    .clear-btn {
      color: var(--priority-high);
      background: rgba(239, 68, 68, 0.05);
      border: 1px solid rgba(239, 68, 68, 0.1);
      padding: 0.5rem 1rem;
      font-size: 0.85rem;
      border-radius: var(--radius-md);
    }

    .clear-btn:hover {
      background: rgba(239, 68, 68, 0.1);
      border-color: var(--priority-high);
    }

    .todo-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      color: var(--text-muted);
      background: var(--card-bg);
      border-radius: var(--radius-lg);
      border: 2px dashed var(--card-border);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .empty-icon {
      font-size: 3rem;
    }

    @media (max-width: 640px) {
      .stats-grid { grid-template-columns: 1fr; }
      .controls-row { flex-direction: column; }
      .filters { width: 100%; }
      .filters select { flex: 1; }
      .title { font-size: 2.25rem; }
    }
  `]
})
export class TodoListComponent {
  todoService = inject(TodoService);

  searchQuery = signal('');
  filter = signal<'all' | 'active' | 'completed'>('all');
  sortBy = signal<'newest' | 'oldest' | 'priority' | 'category'>('newest');

  todos = this.todoService.todos;
  pendingCount = this.todoService.pendingCount;
  completedCount = this.todoService.completedCount;

  progress = computed(() => {
    const total = this.todos().length;
    if (total === 0) return 0;
    return Math.round((this.completedCount() / total) * 100);
  });

  filteredTodos = computed(() => {
    let list = this.todos();

    // Search
    if (this.searchQuery()) {
      list = list.filter(t => t.title.toLowerCase().includes(this.searchQuery().toLowerCase()));
    }

    // Status Filter
    if (this.filter() === 'active') {
      list = list.filter(t => !t.completed);
    } else if (this.filter() === 'completed') {
      list = list.filter(t => t.completed);
    }

    // Sorting
    switch (this.sortBy()) {
      case 'newest':
        return [...list].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      case 'oldest':
        return [...list].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      case 'priority':
        const priorityMap = { high: 3, medium: 2, low: 1 };
        return [...list].sort((a, b) => priorityMap[b.priority] - priorityMap[a.priority]);
      case 'category':
        return [...list].sort((a, b) => a.category.localeCompare(b.category));
      default:
        return list;
    }
  });

  onAddTodo(event: { title: string, priority: Priority, category: Category }) {
    this.todoService.addTodo(event.title, event.priority, event.category);
  }

  onUpdateTodo(event: { id: string, title: string }) {
    const todo = this.todos().find(t => t.id === event.id);
    if (todo) {
      this.todoService.updateTodo({ ...todo, title: event.title });
    }
  }
}

import { Component, input, output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Todo } from '../../models/todo.model';
import confetti from 'canvas-confetti';

@Component({
  selector: 'app-todo-item',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="todo-card glass-card" [class.completed]="todo().completed" [class.editing]="editing()" [class.overdue]="isOverdue()">
      <div class="main-content">
        <label class="checkbox-container">
          <input type="checkbox" [checked]="todo().completed" (change)="onToggle()">
          <span class="checkmark"></span>
        </label>
        <div class="info">
          @if (editing()) {
            <input 
              [(ngModel)]="editTitle"
              (keyup.enter)="saveEdit()"
              (keyup.escape)="cancelEdit()"
              (blur)="saveEdit()"
              class="edit-input"
              autoFocus
              #editInput
            />
          } @else {
            <h3 class="title" (dblclick)="startEdit()">{{ todo().title }}</h3>
          }
          <div class="meta">
            <span class="status-badge" [style.background-color]="priorityColor()">
              {{ todo().completed ? 'DONE' : todo().category.toUpperCase() }}
            </span>
            @if (todo().dueDate) {
              <span class="due-date" [class.warning]="isOverdue()">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                {{ todo().dueDate | date:'MMM d' }}
              </span>
            }
            <span class="date">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              {{ todo().createdAt | date:'MMM d, yyyy' }}
            </span>
          </div>
        </div>
      </div>
      <div class="actions">
        <button class="icon" (click)="editing() ? saveEdit() : startEdit()" [attr.aria-label]="editing() ? 'Save task' : 'Edit task'">
          @if (editing()) {
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          } @else {
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          }
        </button>
        <button class="icon delete-btn" (click)="delete.emit(todo().id)" aria-label="Delete task">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .todo-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem;
      border: 1px solid var(--card-border);
      transition: var(--transition);
      background: var(--card-bg);
    }

    .todo-card:hover {
      border-color: var(--accent-primary);
      transform: translateX(4px);
    }

    .todo-card.editing {
      border-color: var(--accent-primary);
      background: var(--card-bg);
      box-shadow: 0 0 0 4px rgba(124, 58, 237, 0.1);
    }

    .todo-card.overdue {
      border-left: 4px solid var(--priority-high);
    }

    .main-content {
      display: flex;
      align-items: flex-start;
      gap: 1.25rem;
      flex: 1;
    }

    .info {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      flex: 1;
    }

    .title {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--text-main);
      transition: var(--transition);
      cursor: pointer;
    }

    .edit-input {
      border: none;
      background: transparent;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--text-main);
      padding: 0;
      width: 100%;
      outline: none;
      font-family: inherit;
    }

    .todo-card.completed .title {
      color: var(--text-muted);
      text-decoration: line-through;
    }

    .meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .status-badge {
      font-size: 0.65rem;
      font-weight: 800;
      padding: 0.2rem 0.6rem;
      border-radius: 4px;
      color: #fff;
    }

    .date, .due-date {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .due-date.warning {
      color: var(--priority-high);
      font-weight: 600;
    }

    .actions {
      display: flex;
      gap: 0.5rem;
    }

    .delete-btn:hover {
      color: var(--priority-high);
      background: rgba(239, 68, 68, 0.1);
    }

    /* Custom Checkbox */
    .checkbox-container {
      display: block;
      position: relative;
      width: 24px;
      height: 24px;
      cursor: pointer;
      user-select: none;
      margin-top: 0.2rem;
    }

    .checkbox-container input {
      position: absolute;
      opacity: 0;
      cursor: pointer;
      height: 0;
      width: 0;
    }

    .checkmark {
      position: absolute;
      top: 0;
      left: 0;
      height: 24px;
      width: 24px;
      background-color: var(--bg-color);
      border: 2px solid var(--card-border);
      border-radius: 6px;
      transition: var(--transition);
    }

    .checkbox-container:hover input ~ .checkmark {
      border-color: var(--accent-primary);
    }

    .checkbox-container input:checked ~ .checkmark {
      background-color: var(--accent-primary);
      border-color: var(--accent-primary);
    }

    .checkmark:after {
      content: "";
      position: absolute;
      display: none;
    }

    .checkbox-container input:checked ~ .checkmark:after {
      display: block;
    }

    .checkbox-container .checkmark:after {
      left: 8px;
      top: 4px;
      width: 5px;
      height: 10px;
      border: solid white;
      border-width: 0 2.5px 2.5px 0;
      transform: rotate(45deg);
    }
  `]
})
export class TodoItemComponent {
  todo = input.required<Todo>();
  toggle = output<string>();
  delete = output<string>();
  update = output<{ id: string, title: string }>();

  editing = signal(false);
  editTitle = '';

  priorityColor = computed(() => {
    if (this.todo().completed) return '#10b981'; // Green
    switch (this.todo().priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#7c3aed';
    }
  });

  isOverdue = computed(() => {
    const dueDate = this.todo().dueDate;
    if (!dueDate || this.todo().completed) return false;
    // Simple date comparison (strip time)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  });

  onToggle() {
    const willComplete = !this.todo().completed;
    this.toggle.emit(this.todo().id);

    if (willComplete) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.7 },
        colors: ['#7c3aed', '#a855f7', '#10b981', '#fbbf24']
      });
    }
  }

  startEdit() {
    this.editTitle = this.todo().title;
    this.editing.set(true);
  }

  saveEdit() {
    if (this.editing()) {
      const trimmed = this.editTitle.trim();
      if (trimmed && trimmed !== this.todo().title) {
        this.update.emit({ id: this.todo().id, title: trimmed });
      }
      this.editing.set(false);
    }
  }

  cancelEdit() {
    this.editing.set(false);
  }
}

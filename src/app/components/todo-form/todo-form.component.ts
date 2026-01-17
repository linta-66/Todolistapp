import { Component, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Priority, Category } from '../../models/todo.model';

@Component({
  selector: 'app-todo-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="form-card glass-card">
      <div class="input-wrapper">
        <span class="plus-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></span>
        <input 
          type="text" 
          [(ngModel)]="title" 
          (keyup.enter)="submit()"
          placeholder="What needs to be done?"
          class="todo-input"
        />
        <button class="primary add-btn" (click)="submit()" [disabled]="!title().trim()">
          Add Task
        </button>
      </div>
      <div class="selections">
        <div class="selection-group">
          <span class="label">Priority</span>
          <div class="btns">
            <button (click)="priority.set('low')" [class.active]="priority() === 'low'" class="low">Low</button>
            <button (click)="priority.set('medium')" [class.active]="priority() === 'medium'" class="medium">Medium</button>
            <button (click)="priority.set('high')" [class.active]="priority() === 'high'" class="high">High</button>
          </div>
        </div>
        <div class="selection-group">
          <span class="label">Category</span>
          <div class="btns">
            @for (cat of categories; track cat) {
              <button (click)="category.set(cat)" [class.active]="category() === cat">{{ cat }}</button>
            }
          </div>
        </div>
        <div class="selection-group">
          <span class="label">Due Date</span>
          <div class="date-input-wrapper">
             <input type="date" [(ngModel)]="dueDate" class="date-picker">
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-card {
      padding: 1.5rem;
      margin-bottom: 2rem;
      border: 1px solid var(--card-border);
    }

    .input-wrapper {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: var(--bg-color);
      border-radius: var(--radius-md);
      padding: 0.25rem 0.25rem 0.25rem 1rem;
      border: 1px solid var(--card-border);
      transition: var(--transition);
    }

    .input-wrapper:focus-within {
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
    }

    .todo-input {
      background: transparent;
      border: none;
      color: var(--text-main);
      padding: 0.8rem 0;
      font-size: 1rem;
      flex: 1;
      outline: none;
    }

    .add-btn {
      padding: 0.7rem 1.5rem;
      border-radius: var(--radius-md);
      font-weight: 600;
      white-space: nowrap;
    }

    .selections {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5rem;
      margin-top: 1.25rem;
    }

    .selection-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .label {
      font-size: 0.65rem;
      color: var(--text-muted);
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .btns {
      display: flex;
      gap: 0.4rem;
    }

    .btns button {
      padding: 0.35rem 0.85rem;
      font-size: 0.75rem;
      background: var(--bg-color);
      color: var(--text-muted);
      border: 1px solid var(--card-border);
      border-radius: 6px;
      transition: var(--transition);
      cursor: pointer;
    }

    .btns button:hover {
        border-color: var(--accent-primary);
        color: var(--text-main);
    }

    .btns button.active {
      background: var(--accent-primary);
      color: white;
      border-color: var(--accent-primary);
    }

    .btns button.low.active { background: var(--priority-low); color: #fff; border-color: var(--priority-low); }
    .btns button.medium.active { background: var(--priority-medium); color: #fff; border-color: var(--priority-medium); }
    .btns button.high.active { background: var(--priority-high); color: #fff; border-color: var(--priority-high); }
    
    .date-picker {
      background: var(--bg-color);
      border: 1px solid var(--card-border);
      color: var(--text-main);
      padding: 0.35rem 0.75rem;
      font-size: 0.75rem;
      border-radius: 6px;
      outline: none;
      transition: var(--transition);
    }

    .date-picker:focus {
      border-color: var(--accent-primary);
    }

    .add-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 640px) {
      .selections { gap: 1rem; }
    }
  `]
})
export class TodoFormComponent {
  addTodo = output<{ title: string, priority: Priority, category: Category, dueDate?: Date }>();

  title = signal('');
  priority = signal<Priority>('medium');
  category = signal<Category>('Personal');
  dueDate = signal<string>('');

  categories: Category[] = ['Work', 'Personal', 'Shopping', 'Urgent'];

  submit() {
    if (this.title().trim()) {
      this.addTodo.emit({
        title: this.title().trim(),
        priority: this.priority(),
        category: this.category(),
        dueDate: this.dueDate() ? new Date(this.dueDate()) : undefined
      });
      this.title.set('');
      this.priority.set('medium');
      this.category.set('Personal');
      this.dueDate.set('');
    }
  }
}

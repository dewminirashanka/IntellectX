import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { KnowledgeService, KnowledgePost } from '../../../services/knowledge';
import { AuthService } from '../../../services/auth';

@Component({
  selector: 'app-questions-list',
  template: `
    <div class="qa-container">
      <!-- Header section -->
      <div class="hero-section">
        <div class="hero-content">
          <h2>💬 Peer-to-Peer Community Q&A</h2>
          <p class="subtitle">
            Get stuck? Ask the community! Earn coins by helping others and getting your answers accepted as the best.
          </p>
        </div>
        <button class="btn btn-ask-toggle" (click)="toggleAskForm()">
          {{ showAskForm ? 'Close Form' : '✍️ Ask a Question' }}
        </button>
      </div>

      <!-- Action Alerts -->
      <div *ngIf="successMessage" class="alert success-alert">
        ✅ {{ successMessage }}
      </div>
      <div *ngIf="errorMessage" class="alert error-alert">
        ⚠️ {{ errorMessage }}
      </div>

      <!-- Expandable Ask Question Form -->
      <div class="ask-form-wrapper" [class.show]="showAskForm">
        <div class="glass-card ask-question-card">
          <h3>Create a New Question</h3>
          <p class="card-subtitle">State your problem clearly. Add details and code blocks if necessary.</p>
          
          <form (ngSubmit)="onAskSubmit()" #askForm="ngForm" class="ask-form">
            <div class="form-row-two">
              <div class="form-group">
                <label for="category">Topic Category</label>
                <select id="category" name="category" [(ngModel)]="newCategory" class="form-control">
                  <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="title">Title / Problem Summary</label>
                <input 
                  type="text" 
                  id="title" 
                  name="title" 
                  [(ngModel)]="newTitle" 
                  required 
                  #titleModel="ngModel"
                  placeholder="e.g. How to handle connection pools in XAMPP?" 
                  class="form-control"
                />
              </div>
            </div>

            <div class="form-group">
              <label for="content">Detailed Description</label>
              <textarea 
                id="content" 
                name="content" 
                [(ngModel)]="newContent" 
                required 
                #contentModel="ngModel"
                rows="6"
                placeholder="Explain the background, what you have tried, and what error messages you get..." 
                class="form-control text-area"
              ></textarea>
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-secondary" (click)="toggleAskForm()">Cancel</button>
              <button 
                type="submit" 
                class="btn btn-primary" 
                [disabled]="isLoading || !newTitle || !newContent"
              >
                {{ isLoading ? 'Posting Question...' : 'Post Question' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Search and Filter Bar -->
      <div class="filter-bar">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Search questions by keyword..." 
            [(ngModel)]="searchQuery" 
            (ngModelChange)="onFiltersChanged()"
            class="search-input"
          />
        </div>

        <!-- Category Chips -->
        <div class="category-chips">
          <button 
            class="chip-btn" 
            [class.active]="selectedCategory === 'All'" 
            (click)="selectCategory('All')"
          >
            All Topics
          </button>
          <button 
            class="chip-btn" 
            *ngFor="let cat of categories" 
            [class.active]="selectedCategory === cat" 
            (click)="selectCategory(cat)"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <!-- Questions List -->
      <div class="questions-list-wrapper">
        <div *ngIf="isLoadingQuestions" class="loading-state">
          <div class="spinner"></div>
          <p>Loading discussions...</p>
        </div>

        <div *ngIf="!isLoadingQuestions && filteredQuestions.length === 0" class="empty-state">
          <span class="empty-icon">💬</span>
          <h4>No questions found</h4>
          <p>Try clearing your search query or post the first question in this category!</p>
        </div>

        <div class="questions-grid" *ngIf="!isLoadingQuestions && filteredQuestions.length > 0">
          <div 
            class="question-card" 
            *ngFor="let q of filteredQuestions" 
            (click)="viewDetails(q.id!)"
          >
            <div class="question-header">
              <span class="category-pill">{{ getQuestionCategory(q.title) }}</span>
              <span class="date-stamp">📅 {{ q.createdAt | date:'mediumDate' }}</span>
            </div>
            
            <h3 class="question-title">{{ getCleanTitle(q.title) }}</h3>
            <p class="question-preview">{{ getPreviewText(q.content) }}</p>
            
            <div class="question-footer">
              <div class="author-info">
                <span class="avatar-icon">👤</span>
                <span class="author-name">Posted by <strong>{{ q.author.username }}</strong></span>
              </div>
              <div class="stats-indicators">
                <span class="coin-bounty" title="Accepting best answer rewards 1 coin">💰 Answer Bounty</span>
                <button class="btn-view-thread">View thread ➡️</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .qa-container {
      padding: 2.5rem 1.5rem;
      max-width: 1200px;
      margin: 0 auto;
      color: #f8fafc;
      font-family: 'Outfit', sans-serif;
    }

    /* Hero header */
    .hero-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1.5rem;
      margin-bottom: 2.5rem;
    }
    .hero-content h2 {
      font-size: 2.2rem;
      font-weight: 800;
      margin: 0;
      background: linear-gradient(135deg, #a78bfa, #8b5cf6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .subtitle {
      color: #94a3b8;
      margin: 0.5rem 0 0;
      font-size: 1.05rem;
    }

    /* Form transition wrapper */
    .ask-form-wrapper {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.4s ease-out, margin-bottom 0.4s ease;
      margin-bottom: 0;
    }
    .ask-form-wrapper.show {
      max-height: 800px;
      margin-bottom: 2.5rem;
    }

    .ask-question-card {
      background: rgba(30, 41, 59, 0.65);
      border: 1px solid rgba(139, 92, 246, 0.25);
      border-radius: 18px;
      padding: 2rem;
      box-shadow: 0 8px 32px rgba(139, 92, 246, 0.1);
    }
    .ask-question-card h3 {
      margin: 0 0 0.4rem 0;
      color: #f1f5f9;
    }
    .card-subtitle {
      font-size: 0.9rem;
      color: #94a3b8;
      margin: 0 0 1.5rem 0;
    }

    .ask-form {
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
    }
    .form-row-two {
      display: grid;
      grid-template-columns: 220px 1fr;
      gap: 1.2rem;
    }
    @media (max-width: 650px) {
      .form-row-two {
        grid-template-columns: 1fr;
      }
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .form-group label {
      font-size: 0.85rem;
      font-weight: 600;
      color: #cbd5e1;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .form-control {
      background: rgba(15, 23, 42, 0.75);
      border: 1px solid #475569;
      border-radius: 10px;
      padding: 0.75rem 1rem;
      color: #f8fafc;
      font-family: inherit;
      font-size: 0.95rem;
      transition: all 0.2s;
    }
    .form-control:focus {
      outline: none;
      border-color: #8b5cf6;
      box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.2);
    }
    .text-area {
      resize: vertical;
      line-height: 1.5;
    }
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 0.5rem;
    }

    /* Filter search bar */
    .filter-bar {
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
      margin-bottom: 2rem;
      background: rgba(30, 41, 59, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 1.2rem;
    }
    .search-box {
      display: flex;
      align-items: center;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid #334155;
      border-radius: 10px;
      padding: 0.2rem 1rem;
      transition: border-color 0.2s;
    }
    .search-box:focus-within {
      border-color: #8b5cf6;
    }
    .search-icon {
      font-size: 1.1rem;
      margin-right: 0.6rem;
      color: #64748b;
    }
    .search-input {
      background: transparent;
      border: none;
      color: #ffffff;
      padding: 0.6rem 0;
      width: 100%;
      font-family: inherit;
      font-size: 0.95rem;
    }
    .search-input:focus {
      outline: none;
    }

    .category-chips {
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
    }
    .chip-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #cbd5e1;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }
    .chip-btn:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }
    .chip-btn.active {
      background: rgba(139, 92, 246, 0.25);
      border-color: rgba(139, 92, 246, 0.5);
      color: #c084fc;
      font-weight: 600;
    }

    /* Questions Gallery list */
    .questions-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.2rem;
    }
    .question-card {
      background: rgba(30, 41, 59, 0.45);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 1.5rem;
      cursor: pointer;
      transition: all 0.25s ease;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }
    .question-card:hover {
      background: rgba(30, 41, 59, 0.6);
      border-color: rgba(139, 92, 246, 0.3);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    }

    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .category-pill {
      background: rgba(139, 92, 246, 0.15);
      color: #a78bfa;
      border: 1px solid rgba(139, 92, 246, 0.2);
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .date-stamp {
      font-size: 0.8rem;
      color: #64748b;
    }
    .question-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 700;
      color: #f1f5f9;
      line-height: 1.4;
    }
    .question-preview {
      color: #94a3b8;
      font-size: 0.9rem;
      line-height: 1.5;
      margin: 0 0 0.5rem 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .question-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid rgba(255, 255, 255, 0.04);
      padding-top: 0.8rem;
      margin-top: 0.4rem;
      flex-wrap: wrap;
      gap: 0.8rem;
    }
    .author-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: #cbd5e1;
    }
    .avatar-icon {
      font-size: 1.1rem;
    }
    .stats-indicators {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .coin-bounty {
      font-size: 0.75rem;
      font-weight: 600;
      color: #fbbf24;
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.2);
      padding: 3px 8px;
      border-radius: 6px;
    }
    .btn-view-thread {
      background: transparent;
      border: none;
      color: #a78bfa;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      padding: 0;
    }
    .question-card:hover .btn-view-thread {
      text-decoration: underline;
    }

    /* Alerts */
    .alert {
      padding: 1rem 1.5rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
      font-weight: 500;
      font-size: 0.95rem;
    }
    .success-alert {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.2);
    }
    .error-alert {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.2);
    }

    /* Buttons generic */
    .btn {
      padding: 0.6rem 1.2rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.9rem;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-ask-toggle {
      background: linear-gradient(135deg, #8b5cf6, #6d28d9);
      color: #ffffff;
      box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);
    }
    .btn-ask-toggle:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 18px rgba(139, 92, 246, 0.4);
    }
    .btn-primary {
      background: #8b5cf6;
      color: #ffffff;
    }
    .btn-primary:hover:not(:disabled) {
      background: #7c3aed;
    }
    .btn-primary:disabled {
      background: #334155;
      color: #64748b;
      cursor: not-allowed;
    }
    .btn-secondary {
      background: #334155;
      color: #cbd5e1;
    }
    .btn-secondary:hover {
      background: #475569;
    }

    /* States */
    .loading-state, .empty-state {
      text-align: center;
      padding: 4rem;
      background: rgba(30, 41, 59, 0.2);
      border: 1px dashed rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      color: #64748b;
    }
    .empty-icon {
      font-size: 2.8rem;
      display: block;
      margin-bottom: 1rem;
    }
    .empty-state h4 {
      margin: 0 0 0.5rem 0;
      color: #94a3b8;
    }
    .spinner {
      border: 3px solid rgba(255, 255, 255, 0.05);
      border-top: 3px solid #8b5cf6;
      border-radius: 50%;
      width: 28px;
      height: 28px;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `],
  standalone: false,
})
export class QuestionsListComponent implements OnInit {
  questions: KnowledgePost[] = [];
  filteredQuestions: KnowledgePost[] = [];
  categories: string[] = ['Web Development', 'Mobile Dev', 'Database', 'Algorithms', 'Systems', 'General'];
  
  selectedCategory = 'All';
  searchQuery = '';
  showAskForm = false;
  isLoadingQuestions = false;
  isLoading = false;

  newCategory = 'General';
  newTitle = '';
  newContent = '';

  successMessage = '';
  errorMessage = '';

  constructor(
    private knowledgeService: KnowledgeService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadQuestions();
  }

  loadQuestions(): void {
    this.isLoadingQuestions = true;
    this.knowledgeService.getAllQuestions().subscribe({
      next: (data) => {
        // Sort by newest first
        this.questions = data.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.onFiltersChanged();
        this.isLoadingQuestions = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load community questions.';
        this.isLoadingQuestions = false;
      }
    });
  }

  toggleAskForm(): void {
    this.showAskForm = !this.showAskForm;
  }

  getQuestionCategory(title: string): string {
    const match = title.match(/^\[(.*?)\]/);
    return match ? match[1] : 'General';
  }

  getCleanTitle(title: string): string {
    return title.replace(/^\[.*?\]\s*/, '');
  }

  getPreviewText(content: string): string {
    if (content.length <= 150) return content;
    return content.substring(0, 150) + '...';
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.onFiltersChanged();
  }

  onFiltersChanged(): void {
    this.filteredQuestions = this.questions.filter((q) => {
      const categoryMatches = this.selectedCategory === 'All' || 
                              this.getQuestionCategory(q.title).toLowerCase() === this.selectedCategory.toLowerCase();
      
      const cleanTitle = this.getCleanTitle(q.title).toLowerCase();
      const content = q.content.toLowerCase();
      const search = this.searchQuery.toLowerCase();
      
      const queryMatches = !this.searchQuery || 
                           cleanTitle.includes(search) || 
                           content.includes(search);
      
      return categoryMatches && queryMatches;
    });
  }

  onAskSubmit(): void {
    if (!this.newTitle || !this.newContent) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Save with the prefix notation to store categorisation
    const fullTitle = `[${this.newCategory}] ${this.newTitle}`;

    this.knowledgeService.postQuestion(fullTitle, this.newContent).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMessage = 'Your question has been posted successfully!';
        this.newTitle = '';
        this.newContent = '';
        this.newCategory = 'General';
        this.showAskForm = false;
        this.loadQuestions();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Failed to post question. Please try again.';
      }
    });
  }

  viewDetails(id: number): void {
    this.router.navigate(['/dashboard/qa', id]);
  }
}

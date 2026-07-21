import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { KnowledgeService, KnowledgePost, PostAnswer } from '../../../services/knowledge';
import { AuthService } from '../../../services/auth';

@Component({
  selector: 'app-question-detail',
  template: `
    <div class="detail-container">
      <!-- Back Link -->
      <a (click)="goBack()" class="back-link">⬅️ Back to Q&A Board</a>

      <!-- Action Alerts -->
      <div *ngIf="successMessage" class="alert success-alert">
        <strong>Success!</strong> {{ successMessage }}
      </div>
      <div *ngIf="errorMessage" class="alert error-alert">
        <strong>Notice:</strong> {{ errorMessage }}
      </div>

      <div *ngIf="isLoading" class="loading-state">
        <div class="spinner"></div>
        <p>Loading discussion thread...</p>
      </div>

      <div *ngIf="!isLoading && question" class="thread-wrapper">
        <!-- Question Main Card -->
        <div class="glass-card question-card">
          <div class="question-header">
            <span class="category-pill">{{ getQuestionCategory(question.title) }}</span>
            <span class="date-stamp">📅 Posted on {{ question.createdAt | date:'medium' }}</span>
          </div>

          <h2 class="question-title">{{ getCleanTitle(question.title) }}</h2>
          <div class="author-bar">
            <span class="avatar">👤</span>
            <span class="author-name">Asked by <strong>{{ question.author.username }}</strong></span>
          </div>

          <div class="question-content">
            <p>{{ question.content }}</p>
          </div>
        </div>

        <!-- Answers Header -->
        <div class="answers-title-bar">
          <h3>💬 Solutions & Answers ({{ answers.length }})</h3>
          <span class="accepted-info" *ngIf="hasAcceptedAnswer()">
            ⭐ Best Answer Selected (Bounty Awarded)
          </span>
        </div>

        <!-- Answers List -->
        <div class="answers-list" *ngIf="answers.length > 0">
          <div 
            class="answer-card" 
            *ngFor="let ans of answers"
            [class.accepted-best]="ans.isAccepted"
          >
            <!-- Best Answer Banner -->
            <div class="best-answer-banner" *ngIf="ans.isAccepted">
              <span>🌟 BEST ANSWER (REWARDED)</span>
            </div>

            <div class="answer-header">
              <div class="answerer-info">
                <span class="avatar-sm">👤</span>
                <span class="answerer-name">
                  <strong>{{ ans.user.username }}</strong>
                  <span class="author-tag" *ngIf="ans.user.id === question.author.id">Author</span>
                </span>
              </div>
              <span class="answer-date">{{ ans.createdAt | date:'mediumDate' }}</span>
            </div>

            <div class="answer-content">
              <p>{{ ans.content }}</p>
            </div>

            <!-- Author Actions -->
            <div class="answer-actions" *ngIf="isQuestionAuthor() && !hasAcceptedAnswer() && ans.user.id !== currentUserId">
              <button 
                class="btn btn-accept-best" 
                (click)="markAsBest(ans.id!)"
                [disabled]="isLoadingAction"
              >
                ✔️ Accept as Best Answer
              </button>
            </div>
          </div>
        </div>

        <div class="empty-answers-state" *ngIf="answers.length === 0">
          <span class="empty-icon">💡</span>
          <p>No answers yet. Share your expertise to help this user and earn credits!</p>
        </div>

        <!-- Post Answer Form -->
        <div class="glass-card reply-form-card" *ngIf="question.author.id !== currentUserId">
          <h3>Your Answer</h3>
          <p class="card-subtitle">Provide a detailed explanation or code examples to help solve this problem.</p>

          <form (ngSubmit)="onAnswerSubmit()" #answerForm="ngForm" class="reply-form">
            <div class="form-group">
              <textarea 
                name="answerContent" 
                [(ngModel)]="newAnswerContent" 
                required 
                rows="5"
                placeholder="Write your detailed solution here..." 
                class="form-control text-area"
              ></textarea>
            </div>

            <button 
              type="submit" 
              class="btn btn-primary" 
              [disabled]="isLoadingAction || !newAnswerContent"
            >
              🚀 Post Answer
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .detail-container {
      padding: 2.5rem 1.5rem;
      max-width: 900px;
      margin: 0 auto;
      color: #f8fafc;
      font-family: 'Outfit', sans-serif;
    }

    .back-link {
      display: inline-block;
      margin-bottom: 1.5rem;
      color: #a78bfa;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.95rem;
      cursor: pointer;
      transition: color 0.2s;
    }
    .back-link:hover {
      color: #c084fc;
      text-decoration: underline;
    }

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

    /* Cards */
    .glass-card {
      background: rgba(30, 41, 59, 0.55);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 18px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }
    .question-card {
      border-left: 4px solid #8b5cf6;
      margin-bottom: 2.5rem;
    }
    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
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
      color: #94a3b8;
    }
    .question-title {
      font-size: 1.8rem;
      font-weight: 800;
      margin: 0 0 1rem 0;
      color: #f1f5f9;
      line-height: 1.35;
    }
    .author-bar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: #cbd5e1;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      padding-bottom: 1rem;
      margin-bottom: 1.5rem;
    }
    .avatar {
      font-size: 1.25rem;
    }
    .question-content {
      color: #cbd5e1;
      font-size: 1.05rem;
      line-height: 1.7;
    }
    .question-content p {
      margin: 0;
      white-space: pre-line;
    }

    /* Answers structure */
    .answers-title-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      padding-bottom: 0.6rem;
    }
    .answers-title-bar h3 {
      font-size: 1.3rem;
      font-weight: 700;
      margin: 0;
    }
    .accepted-info {
      font-size: 0.8rem;
      font-weight: 600;
      color: #fbbf24;
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.2);
      padding: 4px 10px;
      border-radius: 20px;
    }

    .answers-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      margin-bottom: 2.5rem;
    }
    .answer-card {
      background: rgba(30, 41, 59, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 14px;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.8rem;
      position: relative;
      transition: all 0.2s;
    }
    .answer-card.accepted-best {
      border: 1px solid rgba(245, 158, 11, 0.35);
      background: rgba(245, 158, 11, 0.03);
      box-shadow: 0 4px 20px rgba(245, 158, 11, 0.05);
    }
    .best-answer-banner {
      position: absolute;
      top: -10px;
      right: 20px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #ffffff;
      font-size: 0.7rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 4px;
      letter-spacing: 0.05em;
      box-shadow: 0 4px 10px rgba(245, 158, 11, 0.2);
    }

    .answer-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .answerer-info {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.85rem;
    }
    .avatar-sm {
      font-size: 1rem;
    }
    .answerer-name {
      color: #f1f5f9;
    }
    .author-tag {
      background: rgba(139, 92, 246, 0.15);
      color: #a78bfa;
      font-size: 0.7rem;
      padding: 1px 6px;
      border-radius: 4px;
      margin-left: 0.4rem;
    }
    .answer-date {
      font-size: 0.8rem;
      color: #64748b;
    }
    .answer-content {
      color: #cbd5e1;
      font-size: 0.95rem;
      line-height: 1.6;
    }
    .answer-content p {
      margin: 0;
      white-space: pre-line;
    }

    .answer-actions {
      display: flex;
      justify-content: flex-end;
      border-top: 1px solid rgba(255, 255, 255, 0.03);
      padding-top: 0.8rem;
      margin-top: 0.4rem;
    }

    .btn {
      padding: 0.6rem 1.2rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.9rem;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-accept-best {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      color: #34d399;
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }
    .btn-accept-best:hover {
      background: #10b981;
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
    }
    .btn-primary {
      background: #8b5cf6;
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2);
    }
    .btn-primary:hover:not(:disabled) {
      background: #7c3aed;
      transform: translateY(-1px);
    }
    .btn-primary:disabled {
      background: #334155;
      color: #64748b;
      cursor: not-allowed;
    }

    .empty-answers-state {
      text-align: center;
      padding: 3rem;
      color: #64748b;
      background: rgba(30, 41, 59, 0.15);
      border: 1px dashed rgba(255, 255, 255, 0.05);
      border-radius: 14px;
      margin-bottom: 2.5rem;
    }
    .empty-answers-state .empty-icon {
      font-size: 2.2rem;
      display: block;
      margin-bottom: 0.8rem;
    }
    .empty-answers-state p {
      margin: 0;
      font-size: 0.9rem;
    }

    /* Reply Form */
    .reply-form-card {
      background: rgba(30, 41, 59, 0.45);
      border: 1px solid rgba(255, 255, 255, 0.05);
    }
    .reply-form-card h3 {
      margin: 0 0 0.4rem 0;
      color: #f1f5f9;
    }
    .card-subtitle {
      font-size: 0.85rem;
      color: #94a3b8;
      margin: 0 0 1.2rem 0;
    }
    .reply-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .form-group {
      display: flex;
      flex-direction: column;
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

    /* States */
    .loading-state {
      text-align: center;
      padding: 4rem;
      color: #64748b;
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
export class QuestionDetailComponent implements OnInit {
  question: KnowledgePost | null = null;
  answers: PostAnswer[] = [];
  questionId: number | null = null;
  currentUserId: number | null = null;
  
  isLoading = false;
  isLoadingAction = false;
  newAnswerContent = '';

  successMessage = '';
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private knowledgeService: KnowledgeService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.currentUserId = user.userId;
    }

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.questionId = +idParam;
      this.loadThread();
    } else {
      this.router.navigate(['/dashboard/qa']);
    }
  }

  loadThread(): void {
    if (!this.questionId) return;

    this.isLoading = true;
    this.knowledgeService.getQuestionById(this.questionId).subscribe({
      next: (q) => {
        this.question = q;
        this.loadAnswers();
      },
      error: () => {
        this.errorMessage = 'Failed to load question details.';
        this.isLoading = false;
      }
    });
  }

  loadAnswers(): void {
    if (!this.questionId) return;

    this.knowledgeService.getAnswersForQuestion(this.questionId).subscribe({
      next: (data) => {
        // Sort accepted first, then by date
        this.answers = data.sort((a, b) => {
          if (a.isAccepted && !b.isAccepted) return -1;
          if (!a.isAccepted && b.isAccepted) return 1;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to retrieve answers.';
        this.isLoading = false;
      }
    });
  }

  getQuestionCategory(title: string): string {
    const match = title.match(/^\[(.*?)\]/);
    return match ? match[1] : 'General';
  }

  getCleanTitle(title: string): string {
    return title.replace(/^\[.*?\]\s*/, '');
  }

  isQuestionAuthor(): boolean {
    return !!(this.currentUserId && this.question && this.question.author.id === this.currentUserId);
  }

  hasAcceptedAnswer(): boolean {
    return this.answers.some((ans) => ans.isAccepted);
  }

  onAnswerSubmit(): void {
    if (!this.questionId || !this.newAnswerContent) return;

    this.isLoadingAction = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.knowledgeService.postAnswer(this.questionId, this.newAnswerContent).subscribe({
      next: (res) => {
        this.isLoadingAction = false;
        this.successMessage = 'Your answer has been posted!';
        this.newAnswerContent = '';
        this.loadAnswers();
      },
      error: (err) => {
        this.isLoadingAction = false;
        this.errorMessage = err.error?.message || 'Failed to post answer.';
      }
    });
  }

  markAsBest(answerId: number): void {
    if (!confirm('Are you sure you want to accept this as the best answer? This will award +1 coin bounty to the author.')) {
      return;
    }

    this.isLoadingAction = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.knowledgeService.acceptBestAnswer(answerId).subscribe({
      next: (res) => {
        this.isLoadingAction = false;
        this.successMessage = 'Best answer accepted! +1 coin bounty has been transferred to ' + res.user.username + '.';
        this.loadAnswers();
      },
      error: (err) => {
        this.isLoadingAction = false;
        // If coin transaction limit reached or security failed, show the backend's response message
        this.errorMessage = err.error?.message || 'Failed to accept best answer.';
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard/qa']);
  }
}

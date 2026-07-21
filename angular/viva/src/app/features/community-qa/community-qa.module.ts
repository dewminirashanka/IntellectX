import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { QuestionsListComponent } from './components/questions-list.component';
import { QuestionDetailComponent } from './components/question-detail.component';

const routes: Routes = [
  { path: '', component: QuestionsListComponent },
  { path: ':id', component: QuestionDetailComponent },
];

@NgModule({
  declarations: [QuestionsListComponent, QuestionDetailComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class CommunityQAModule {}

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { KnowledgeCommonsListComponent } from './components/knowledge-commons-list.component';

const routes: Routes = [
  { path: '', component: KnowledgeCommonsListComponent },
];

@NgModule({
  declarations: [KnowledgeCommonsListComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class KnowledgeCommonsModule {}

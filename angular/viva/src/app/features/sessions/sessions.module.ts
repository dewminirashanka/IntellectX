import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { SessionsListComponent } from './components/sessions-list.component';

const routes: Routes = [
  { path: '', component: SessionsListComponent },
];

@NgModule({
  declarations: [SessionsListComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class SessionsModule {}

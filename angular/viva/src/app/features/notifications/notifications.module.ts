import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { NotificationsListComponent } from './components/notifications-list.component';

const routes: Routes = [
  { path: '', component: NotificationsListComponent },
];

@NgModule({
  declarations: [NotificationsListComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(routes),
  ],
})
export class NotificationModule {}

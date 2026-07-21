import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { MessagesComponent } from './components/messages.component';

const routes: Routes = [
  { path: '', component: MessagesComponent },
];

@NgModule({
  declarations: [MessagesComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(routes),
  ],
})
export class MessageModule {}

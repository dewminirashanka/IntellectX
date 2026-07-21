import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { WalletDashboardComponent } from './components/wallet-dashboard.component';

const routes: Routes = [
  { path: '', component: WalletDashboardComponent },
];

@NgModule({
  declarations: [WalletDashboardComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class WalletModule {}

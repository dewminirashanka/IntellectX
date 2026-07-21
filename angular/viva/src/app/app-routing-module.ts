import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { DashboardComponent } from './components/dashboard/dashboard';
import { ProposalsManagerComponent } from './components/proposals-manager/proposals-manager';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { ProfileComponent } from './components/profile/profile';
import { SkillsComponent } from './components/skills/skills';
import { PointsBadgesComponent } from './components/points-badges/points-badges';
import { LeaderboardComponent } from './components/leaderboard/leaderboard';
import { LandingComponent } from './components/landing/landing';
import { TeachingComponent } from './components/teaching/teaching';
import { LearningComponent } from './components/learning/learning';
import { ContactUsComponent } from './components/contact-us/contact-us';
import { HelpComponent } from './components/help/help';
import { SettingsComponent } from './components/settings/settings.component';
import { AdminComponent } from './components/admin/admin';

// Application eke thiyena routes (paths) okkoma methana define karala thiyenawa
const routes: Routes = [
  // Public routes (Login unnecessary)
  { path: 'login', component: LoginComponent }, // Login page eka
  { path: 'register', component: RegisterComponent }, // Register page eka

  // Protected routes (AuthGuard use karala login una users lata witarak access denawa)
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] }, // Main dashboard eka
  { path: 'proposals', component: ProposalsManagerComponent, canActivate: [AuthGuard] }, // Barter proposals page eka
  { path: 'skills', component: SkillsComponent, canActivate: [AuthGuard] }, // User skill management page eka
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] }, // User profile view/edit page eka
  { path: 'points', component: PointsBadgesComponent, canActivate: [AuthGuard] }, // Points & Badges page eka
  { path: 'leaderboard', component: LeaderboardComponent, canActivate: [AuthGuard] }, // Leaderboard page eka
  { path: 'teaching', component: TeachingComponent, canActivate: [AuthGuard] }, // Teaching sessions page eka
  { path: 'learning', component: LearningComponent, canActivate: [AuthGuard] }, // Learning sessions page eka
  { path: 'contact-us', component: ContactUsComponent, canActivate: [AuthGuard] },
  { path: 'help', component: HelpComponent, canActivate: [AuthGuard] },
  { path: 'settings', component: SettingsComponent, canActivate: [AuthGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [AuthGuard] }, // Admin view page eka

  // Lazy-loaded feature modules (Performance wadi karanna on demand load wena modules)
  {
    path: 'wallet',
    canActivate: [AuthGuard], // AuthGuard - Login wela nathnam login page ekata redirect karanawa
    loadChildren: () =>
      import('./features/wallet/wallet.module').then((m) => m.WalletModule), // Wallet module eka lazy load karanawa
  },
  {
    path: 'sessions',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/sessions/sessions.module').then((m) => m.SessionsModule), // Sessions module eka lazy load karanawa
  },
  {
    path: 'dashboard/messages',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/messages/messages.module').then((m) => m.MessageModule), // Messaging feature eka lazy load karanawa
  },
  {
    path: 'dashboard/notifications',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/notifications/notifications.module').then((m) => m.NotificationModule), // System notifications module eka
  },
  {
    path: 'dashboard/resources',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/knowledge-commons/knowledge-commons.module').then((m) => m.KnowledgeCommonsModule), // Knowledge resources module eka
  },
  {
    path: 'dashboard/qa',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/community-qa/community-qa.module').then((m) => m.CommunityQAModule), // Community Q&A module eka
  },
  { path: '', component: LandingComponent, pathMatch: 'full' }, // Home page (Landing Page) eka
  { path: '**', redirectTo: '' }, // Waradi path ekak awoth landing page ekata redirect karannawa
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}

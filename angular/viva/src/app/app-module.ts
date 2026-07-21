import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing-module';
import { CoreModule } from './core/core.module';

import { AppComponent } from './app';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { DashboardComponent } from './components/dashboard/dashboard';
import { SkillsComponent } from './components/skills/skills';
import { ProfileComponent } from './components/profile/profile';
import { ProposalsManagerComponent } from './components/proposals-manager/proposals-manager';
import { PointsBadgesComponent } from './components/points-badges/points-badges';
import { LeaderboardComponent } from './components/leaderboard/leaderboard';
import { LandingComponent } from './components/landing/landing';
import { TeachingComponent } from './components/teaching/teaching';
import { LearningComponent } from './components/learning/learning';
import { ContactUsComponent } from './components/contact-us/contact-us';
import { HelpComponent } from './components/help/help';
import { SettingsComponent } from './components/settings/settings.component';
import { AdminComponent } from './components/admin/admin';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    DashboardComponent,
    SkillsComponent,
    ProfileComponent,
    ProposalsManagerComponent,
    PointsBadgesComponent,
    LeaderboardComponent,
    LandingComponent,
    TeachingComponent,
    LearningComponent,
    ContactUsComponent,
    HelpComponent,
    SettingsComponent,
    AdminComponent,
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    AppRoutingModule,
    CoreModule,
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}

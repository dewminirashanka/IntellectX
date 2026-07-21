import { TestBed } from '@angular/core/testing';
import { RouterModule, Router } from '@angular/router';
import { AppComponent } from './app';
import { AuthService } from './services/auth';
import { NotificationsService } from './services/notifications';
import { of } from 'rxjs';

describe('AppComponent', () => {
  let authServiceSpy: any;
  let notificationsServiceSpy: any;
  let routerSpy: any;

  beforeEach(async () => {
    authServiceSpy = {
      isLoggedIn: () => false,
      getCurrentUser: () => null,
      logout: () => {}
    };
    notificationsServiceSpy = {
      getUserNotifications: () => of([])
    };
    routerSpy = {
      navigate: () => Promise.resolve(true)
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterModule.forRoot([])
      ],
      declarations: [
        AppComponent
      ],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: NotificationsService, useValue: notificationsServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
    fixture.destroy();
  });

  it('should have title viva', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('viva');
    fixture.destroy();
  });
});


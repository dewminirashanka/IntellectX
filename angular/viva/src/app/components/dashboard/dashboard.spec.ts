import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { DashboardComponent } from './dashboard';
import { BarterService } from '../../services/barter';
import { AuthService } from '../../services/auth';
import { NotificationsService } from '../../services/notifications';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let barterServiceSpy: any;
  let authServiceSpy: any;
  let notificationsServiceSpy: any;
  let routerSpy: any;

  beforeEach(async () => {
    barterServiceSpy = {};
    authServiceSpy = {
      getCurrentUser: () => ({ userId: 1, username: 'testuser', email: 'test@example.com' }),
      isLoggedIn: () => true,
      logout: () => {}
    };
    notificationsServiceSpy = {
      getUserNotifications: () => of([])
    };
    routerSpy = {
      navigate: () => Promise.resolve(true)
    };

    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [DashboardComponent],
      providers: [
        { provide: BarterService, useValue: barterServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: NotificationsService, useValue: notificationsServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();


    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    component.ngOnDestroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});


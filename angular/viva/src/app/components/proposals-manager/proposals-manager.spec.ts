import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProposalsManagerComponent } from './proposals-manager';
import { BarterService } from '../../services/barter';
import { of } from 'rxjs';

describe('ProposalsManagerComponent', () => {
  let component: ProposalsManagerComponent;
  let fixture: ComponentFixture<ProposalsManagerComponent>;
  let barterServiceSpy: any;

  beforeEach(async () => {
    barterServiceSpy = {
      getMatchedUsers: () => of([])
    };

    await TestBed.configureTestingModule({
      declarations: [ProposalsManagerComponent],
      providers: [
        { provide: BarterService, useValue: barterServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProposalsManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});


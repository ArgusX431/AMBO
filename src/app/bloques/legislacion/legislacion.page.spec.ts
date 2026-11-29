import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LegislacionPage } from './legislacion.page';

describe('LegislacionPage', () => {
  let component: LegislacionPage;
  let fixture: ComponentFixture<LegislacionPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(LegislacionPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

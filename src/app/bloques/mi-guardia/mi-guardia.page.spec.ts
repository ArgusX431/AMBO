import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MiGuardiaPage } from './mi-guardia.page';

describe('MiGuardiaPage', () => {
  let component: MiGuardiaPage;
  let fixture: ComponentFixture<MiGuardiaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MiGuardiaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalculosPage } from './calculos.page';

describe('CalculosPage', () => {
  let component: CalculosPage;
  let fixture: ComponentFixture<CalculosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CalculosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

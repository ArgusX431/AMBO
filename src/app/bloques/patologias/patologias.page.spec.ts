import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PatologiasPage } from './patologias.page';

describe('PatologiasPage', () => {
  let component: PatologiasPage;
  let fixture: ComponentFixture<PatologiasPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PatologiasPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

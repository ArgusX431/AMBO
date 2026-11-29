import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaePage } from './pae.page';

describe('PaePage', () => {
  let component: PaePage;
  let fixture: ComponentFixture<PaePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PaePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

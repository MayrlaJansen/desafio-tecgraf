import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZipCodes } from './zip-codes';

describe('ZipCodes', () => {
  let component: ZipCodes;
  let fixture: ComponentFixture<ZipCodes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ZipCodes],
    }).compileComponents();

    fixture = TestBed.createComponent(ZipCodes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

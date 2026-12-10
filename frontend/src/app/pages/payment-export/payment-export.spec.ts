import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentExport } from './payment-export';

describe('PaymentExport', () => {
  let component: PaymentExport;
  let fixture: ComponentFixture<PaymentExport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentExport],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentExport);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

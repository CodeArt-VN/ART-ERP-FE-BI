import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular/lazy';

import { ARInvoiceReportPage } from './ar-invoice-report.page';

describe('ARInvoiceReportPage', () => {
	let component: ARInvoiceReportPage;
	let fixture: ComponentFixture<ARInvoiceReportPage>;

	beforeEach(waitForAsync(() => {
		TestBed.configureTestingModule({
			declarations: [ARInvoiceReportPage],
			imports: [IonicModule.forRoot()],
		}).compileComponents();

		fixture = TestBed.createComponent(ARInvoiceReportPage);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}));

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

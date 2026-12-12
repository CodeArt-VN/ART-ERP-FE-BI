import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular/lazy';

import { PurchaseProductPage } from './purchase-product.page';

describe('PurchaseProductPage', () => {
	let component: PurchaseProductPage;
	let fixture: ComponentFixture<PurchaseProductPage>;

	beforeEach(waitForAsync(() => {
		TestBed.configureTestingModule({
			declarations: [PurchaseProductPage],
			imports: [IonicModule.forRoot()],
		}).compileComponents();

		fixture = TestBed.createComponent(PurchaseProductPage);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}));

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

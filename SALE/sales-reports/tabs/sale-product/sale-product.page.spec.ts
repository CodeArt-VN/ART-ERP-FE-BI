import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular/lazy';

import { SaleProductPage } from './sale-product.page';

describe('SaleProductPage', () => {
	let component: SaleProductPage;
	let fixture: ComponentFixture<SaleProductPage>;

	beforeEach(waitForAsync(() => {
		TestBed.configureTestingModule({
			declarations: [SaleProductPage],
			imports: [IonicModule.forRoot()],
		}).compileComponents();

		fixture = TestBed.createComponent(SaleProductPage);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}));

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

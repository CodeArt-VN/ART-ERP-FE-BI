import { DisplayGrid, GridType } from 'angular-gridster2';
import { DynamicDashboardDetailPage } from './dynamic-dashboard-detail.page';

/** Lightweight stand-in — exercises grid option / segment helpers without Ionic DI. */
function createDashboardPage(): DynamicDashboardDetailPage {
	const page = Object.create(DynamicDashboardDetailPage.prototype) as DynamicDashboardDetailPage;
	page.items = [];
	page.options = null;
	page.segmentView = null;
	page.item = {
		Id: 3,
		Config: {
			Layout: [
				{ Code: 'xs', Name: 'Mobile S', Value: 320, Cols: 2, Active: true, RowHeight: 190 },
				{ Code: 'sm', Name: 'Mobile L', Value: 576, Cols: 4, Active: true, RowHeight: 190 },
				{ Code: 'md', Name: 'Tablet', Value: 768, Cols: 6, Active: true, RowHeight: 190 },
				{ Code: 'lg', Name: 'Laptop', Value: 992, Cols: 8, Active: true, RowHeight: 190 },
				{ Code: 'xl', Name: 'Desktop', Value: 1200, Cols: 12, Active: true, RowHeight: 190 },
			],
		},
	};
	return page;
}

describe('DynamicDashboardDetailPage gridster options', () => {
	it('initGridOptionn sets itemChangeCallback and disabled drag/resize', () => {
		const page = createDashboardPage();
		page.initGridOptionn();

		expect(page.options).toBeTruthy();
		expect(typeof page.options.itemChangeCallback).toBe('function');
		expect(page.options.draggable.enabled).toBeFalse();
		expect(page.options.resizable.enabled).toBeFalse();
		expect(page.options.displayGrid).toBe(DisplayGrid.None);
		expect(page.options.gridType).toBe(GridType.VerticalFixed);
	});

	it('setSegmentView does not throw when Config.Layout is missing', () => {
		const page = createDashboardPage();
		page.item = { Id: 3, Config: {} };
		const grid = document.createElement('div');
		grid.id = 'grid-layout';
		document.body.appendChild(grid);

		expect(() => page.setSegmentView()).not.toThrow();
		expect(page.options).toBeTruthy();
		expect(typeof page.options.itemChangeCallback).toBe('function');

		grid.remove();
	});

	it('setSegmentView picks xl layout for wide grid and applies cols/row height', () => {
		const page = createDashboardPage();
		const grid = document.createElement('div');
		grid.id = 'grid-layout';
		Object.defineProperty(grid, 'offsetWidth', { configurable: true, get: () => 1400 });
		document.body.appendChild(grid);

		page.setSegmentView();

		expect(page.segmentView?.Code).toBe('xl');
		expect(page.options.minCols).toBe(12);
		expect(page.options.maxCols).toBe(12);
		expect(page.options.fixedRowHeight).toBe(190);

		grid.remove();
	});

	it('setSegmentView is safe when #grid-layout is not in the DOM yet', () => {
		const page = createDashboardPage();
		document.getElementById('grid-layout')?.remove();

		expect(() => page.setSegmentView()).not.toThrow();
		expect(page.options).toBeTruthy();
		expect(page.segmentView).toBeNull();
	});
});

import { BI_SchemaService } from './bi-schema.service';

describe('BI_SchemaService', () => {
	it('getSchemaByCode calls BI/Schema/GetSchemaByCode', async () => {
		const connect = jasmine.createSpy('connect').and.returnValue({ toPromise: () => Promise.resolve({ Fields: [] }) });
		const svc = new BI_SchemaService({ connect } as any);
		await svc.getSchemaByCode({ Code: 'HRM_Staff', Type: 'DBTable' });
		expect(connect).toHaveBeenCalledWith('GET', 'BI/Schema/GetSchemaByCode', { Code: 'HRM_Staff', Type: 'DBTable' });
	});

	it('queryReportData posts config', async () => {
		const connect = jasmine.createSpy('connect').and.returnValue({ toPromise: () => Promise.resolve([]) });
		const svc = new BI_SchemaService({ connect } as any);
		const config = { Schema: 'x' };
		await svc.queryReportData(config);
		expect(connect).toHaveBeenCalledWith('POST', 'BI/Schema/QueryReportData', config);
	});

	it('getSchemaWithProvider calls GetSchemaWithProvider', async () => {
		const connect = jasmine.createSpy('connect').and.returnValue({ toPromise: () => Promise.resolve({}) });
		const svc = new BI_SchemaService({ connect } as any);
		await svc.getSchemaWithProvider({ Code: 'PM_Task' });
		expect(connect).toHaveBeenCalledWith('GET', 'BI/Schema/GetSchemaWithProvider', { Code: 'PM_Task' });
	});
});

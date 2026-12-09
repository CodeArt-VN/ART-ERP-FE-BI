import { Injectable } from '@angular/core';
import { CommonService } from 'src/app/services/core/common.service';

/** CustomAPI BI/Schema — not GenCode SYS_Schema path. */
@Injectable({ providedIn: 'root' })
export class BI_SchemaService {
	constructor(public commonService: CommonService) {}

	getSchemaByCode(query: { Code: string; Type?: string }) {
		return this.commonService.connect('GET', 'BI/Schema/GetSchemaByCode', query).toPromise();
	}

	getSchemaWithProvider(query?: any) {
		return this.commonService.connect('GET', 'BI/Schema/GetSchemaWithProvider', query).toPromise();
	}

	queryReportData(config: any) {
		return this.commonService.connect('POST', 'BI/Schema/QueryReportData', config).toPromise();
	}
}

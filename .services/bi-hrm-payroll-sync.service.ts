import { Injectable } from '@angular/core';
import { CommonService } from 'src/app/services/core/common.service';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class BI_HRM_PayrollSyncService {
	constructor(public commonService: CommonService) {}

	syncHRPayrollPerBranch(query: { Month: number; Year: number }) {
		return this.commonService.connect('GET', environment.appDomain + 'api/JOBS/SyncHRPayrollPerBranch', query).toPromise();
	}

	syncHRPayrollPerBranchToSAP(query: { Month: number; Year: number }) {
		return this.commonService.connect('GET', environment.appDomain + 'api/JOBS/SyncHRPayrollPerBranchToSAP', query).toPromise();
	}
}
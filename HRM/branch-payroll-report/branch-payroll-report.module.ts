import { IonicStandaloneModule } from '@app/ionic-standalone';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BranchPayrollReportPage } from './branch-payroll-report.page';
import { ShareModule } from 'src/app/share.module';

@NgModule({
	imports: [IonicStandaloneModule, CommonModule, FormsModule, ShareModule, RouterModule.forChild([{ path: '', component: BranchPayrollReportPage }])],
	declarations: [BranchPayrollReportPage],
})
export class BranchPayrollReportPageModule {}

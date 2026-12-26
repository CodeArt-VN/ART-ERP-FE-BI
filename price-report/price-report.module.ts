import { IonicStandaloneModule } from '@app/ionic-standalone';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PriceReportPage } from './price-report.page';
import { ShareModule } from 'src/app/share.module';
import { PriceReportComponentsModule } from './components/price-report-components.module';

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		IonicStandaloneModule,
		ReactiveFormsModule,
		PriceReportComponentsModule,
		ShareModule,
		RouterModule.forChild([{ path: '', component: PriceReportPage }]),
	],
	declarations: [PriceReportPage],
})
export class PriceReportPageModule {}

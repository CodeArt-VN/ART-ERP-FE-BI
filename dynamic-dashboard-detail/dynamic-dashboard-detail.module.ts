import { IonicStandaloneModule } from '@app/ionic-standalone';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DynamicDashboardDetailPage } from './dynamic-dashboard-detail.page';
import { ShareModule } from 'src/app/share.module';
import { Gridster, GridsterItem } from 'angular-gridster2';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
	imports: [
		IonicStandaloneModule,
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		ShareModule,
		PipesModule,
		RouterModule.forChild([{ path: '', component: DynamicDashboardDetailPage }]),
		Gridster,
		GridsterItem,
	],
	declarations: [DynamicDashboardDetailPage],
})
export class DynamicDashboardDetailPageModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicStandaloneModule } from '@app/ionic-standalone';

import { SalesReportsPageRoutingModule } from './sales-reports-routing.module';

import { SalesReportsPage } from './sales-reports.page';
import { ShareModule } from 'src/app/share.module';

@NgModule({
	imports: [CommonModule, FormsModule, IonicStandaloneModule, ShareModule, SalesReportsPageRoutingModule],
	declarations: [SalesReportsPage],
})
export class SalesReportsPageModule {}

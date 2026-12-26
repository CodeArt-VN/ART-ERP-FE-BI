import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicStandaloneModule } from '@app/ionic-standalone';

import { PurchaseReportsPageRoutingModule } from './purchase-reports-routing.module';

import { PurchaseReportsPage } from './purchase-reports.page';
import { ShareModule } from 'src/app/share.module';

@NgModule({
	imports: [CommonModule, FormsModule, IonicStandaloneModule, ShareModule, PurchaseReportsPageRoutingModule],
	declarations: [PurchaseReportsPage],
})
export class PurchaseReportsPageModule {}

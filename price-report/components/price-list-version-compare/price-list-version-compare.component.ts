import { Component, ChangeDetectorRef, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { WMS_PriceListService } from 'src/app/pages/WMS/.services/wms-price-list.service';
import { FormBuilder, FormGroup, Validators, FormControl, FormArray } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AlertController, LoadingController, PopoverController, NavController } from '@ionic/angular/lazy';
import { PageBase } from 'src/app/page-base';
import { CommonService } from 'src/app/services/core/common.service';
import { EnvService } from 'src/app/services/core/env.service';
import { lib } from 'src/app/services/static/global-functions';

@Component({
	selector: 'app-price-list-version-compare',
	templateUrl: './price-list-version-compare.component.html',
	styleUrls: ['./price-list-version-compare.component.scss'],
	changeDetection: ChangeDetectionStrategy.Eager,
	standalone: false,
})
export class PriceListVersionCompareComponent extends PageBase {
	columns = [];
	@Input() set showSearch(value) {
		this.pageConfig.isShowSearch = value;
	}
	@Input() set setQuery(value) {
		this.query = value ? value : {};

		this.clearData();
		this.loadData(null);
	}

	constructor(
		public pageProvider: CommonService,
		public priceListService: WMS_PriceListService,
		public env: EnvService,
		public route: ActivatedRoute,
		public alertCtrl: AlertController,
		public navCtrl: NavController,
		public formBuilder: FormBuilder,
		public cdr: ChangeDetectorRef,
		public loadingController: LoadingController
	) {
		super();
	}

	preLoadData(event) {}

	loadData(event) {
		if (this.pageProvider && !this.pageConfig.isEndOfData) {
			if (event == 'search') {
				this.priceListService.priceListVersionCompareReport(this.query).then((result: any) => {
					if (result.length == 0 || result.length < this.query.Take) {
						this.pageConfig.isEndOfData = true;
					}
					this.items = result;
					this.loadedData(null);
				});
			} else {
				this.query.Skip = this.items.length;
				this.priceListService.priceListVersionCompareReport(this.query).then((result: any) => {
					if (result.length == 0 || result.length < this.query.Take) {
						this.pageConfig.isEndOfData = true;
					}
					if (result.length > 0) {
						this.items = [...this.items, ...result];
					}
					this.loadedData(event);
				});
			}
		} else {
			this.loadedData(event);
		}
	}

	clearData() {
		this.items = [];
		this.pageConfig.isEndOfData = false;
	}

	loadedData(event) {
		this.generateColumns();

		for (let i = 0; i < this.items.length; i++) {
			const element = this.items[i];
			lib.dateFormat(element.Date, 'dd/mm/yyyy');
		}
		super.loadedData(event);
	}

	generateColumns() {
		if (this.items.length > 0) {
			let obj = Object.keys(this.items[0]).map((x) => ({
				Code: x,
				Name: x,
			}));
			this.columns = obj;
		}
	}
}

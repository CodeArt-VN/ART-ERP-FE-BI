import { ChangeDetectorRef, Component, Type, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AlertController, LoadingController, ModalController, NavController, PopoverController } from '@ionic/angular/lazy';
import { BIReport } from 'src/app/interfaces/options-interface';
import { PageBase } from 'src/app/page-base';
import { EnvService } from 'src/app/services/core/env.service';
import { ReportService } from 'src/app/services/custom/report.service';

import { ActivatedRoute } from '@angular/router';
import { IonSearchbar } from '@ionic/angular/lazy';
import { DisplayGrid, GridType, GridsterItemConfig } from 'angular-gridster2';
import { dog } from 'src/environments/environment';
import { BI_DashboardDetailProvider, BI_DashboardProvider, SYS_FormProvider } from 'src/app/services/static/services.service';

@Component({
	selector: 'app-dynamic-dashboard-detail',
	templateUrl: 'dynamic-dashboard-detail.page.html',
	styleUrls: ['dynamic-dashboard-detail.page.scss'],
	changeDetection: ChangeDetectionStrategy.Eager,
	standalone: false,
})
export class DynamicDashboardDetailPage extends PageBase {
	code = '';
	@ViewChild('reportSearch') searchBar: IonSearchbar;
	observer = null;
	options: any;
	items: Array<GridsterItemConfig> = [];
	isAddReportModalOpen = false;
	groupList;
	reportSearchKeyword = '';

	/** Mirror of item.Config.UseGlobalTimeFrame — stable Input for widgets. */
	useGlobalTimeFrame = false;
	/** Mirror of item.Config.TimeFrame — new object refs when changed so child setters fire. */
	dashboardTimeFrame: any = null;
	globalTimeForm: FormGroup;

	constructor(
		public pageProvider: BI_DashboardProvider,
		public formProvider: SYS_FormProvider,
		public dashboardDetailProvider: BI_DashboardDetailProvider,
		public rpt: ReportService,
		public modalController: ModalController,
		public popoverCtrl: PopoverController,
		public env: EnvService,
		public navCtrl: NavController,
		public route: ActivatedRoute,
		public alertCtrl: AlertController,
		public formBuilder: FormBuilder,
		public cdr: ChangeDetectorRef,
		public loadingController: LoadingController
	) {
		super();
		this.pageConfig.isShowFeature = false;
		this.pageConfig.ShowFeature = true;
		this.pageConfig.isDetailPage = true;
		this.id = this.route.snapshot.paramMap.get('id');
		this.code = this.route.snapshot.paramMap.get('code');

		this.subscriptions.push(
			this.route.paramMap.subscribe((param) => {
				let id = param.get('id') != 'null' ? param.get('id') : null;
				let code = param.get('code') != 'null' ? param.get('code') : null;

				if (id && id != this.id) {
					this.id = id;
					this.code = null;
					this.refresh();
				} else if (code && code != this.code) {
					this.id = null;
					this.code = code;
					this.refresh();
				}
			})
		);

		this.formGroup = formBuilder.group({
			Id: new FormControl({ value: '', disabled: true }),
			Code: ['', Validators.required],
			Name: ['', Validators.required],
			Remark: [''],
			Sort: [''],
			IsDisabled: new FormControl({ value: '', disabled: true }),
			IsDeleted: new FormControl({ value: '', disabled: true }),
			CreatedBy: new FormControl({ value: '', disabled: true }),
			CreatedDate: new FormControl({ value: '', disabled: true }),
			ModifiedBy: new FormControl({ value: '', disabled: true }),
			ModifiedDate: new FormControl({ value: '', disabled: true }),

			Type: ['', Validators.required],
			Icon: new FormControl({ value: '', disabled: false }),
			Color: new FormControl({ value: '', disabled: false }),

			MinCols: new FormControl({ value: '', disabled: false }),
			MaxCols: new FormControl({ value: '', disabled: false }),
			MinRows: new FormControl({ value: '', disabled: false }),
			MaxRows: new FormControl({ value: '', disabled: false }),

			/** UI-only — stored in item.Config, not a BI_Dashboard column. */
			UseGlobalTimeFrame: [false],
		});
	}

	preLoadData(event?: any): void {
		this.getPagePermission('dynamic-dashboard');

		if (this.pageConfig.canEdit) {
			this.pageConfig.canEditScript = true;
			this.pageConfig.canChangeReportConfig = true;
		}

		//Check pageProvider is ready
		Promise.all([this.rpt.readReports(), this.formProvider.read({ IDParent: 2, Type: 11 })])
			.then((res) => {
				this.groupList = res[1]['data'];
				this.groupList.forEach((i: any) => {
					i.Id = '' + i.Id;
				});
				super.preLoadData(event);
			})
			.catch((err) => {
				super.loadedData();
			});
	}

	loadData(event?: any): void {
		if (this.id) {
			this.pageProvider
				.getAnItem(this.id, null)
				.then((ite) => {
					this.item = ite;
					this.loadedData(event);
				})
				.catch((err) => {
					dog && console.log(err);
					if (err && typeof err === 'object' && 'status' in err && err.status == 404) {
						// not found
					} else {
						this.item = null;
						this.loadedData(event);
					}
				});
		} else if (this.code) {
			this.pageProvider
				.read({ Code: this.code }, true)
				.then((resp: any) => {
					this.item = resp?.data?.[0] || null;
					if (this.item) this.id = this.item.Id;
					this.loadedData(event);
				})
				.catch((err) => {
					dog && console.log(err);
					this.item = null;
					this.loadedData(event);
				});
		} else {
			this.loadedData(event);
		}
	}
	loadedData(event?: any, ignoredFromGroup?: boolean): void {
		this.segmentView = null;
		this.items = [];
		if (!this.item) {
			super.loadedData(event, ignoredFromGroup);
			return;
		}
		//Grid size config
		if (!this.item.Config) {
			this.item.Config = {
				Layout: [
					{ Code: 'xs', Name: 'Mobile S', Value: 320, Cols: 2, Active: true, RowHeight: 190 },
					{ Code: 'sm', Name: 'Mobile L', Value: 576, Cols: 4, Active: true, RowHeight: 190 },
					{ Code: 'md', Name: 'Tablet', Value: 768, Cols: 6, Active: true, RowHeight: 190 },
					{ Code: 'lg', Name: 'Laptop', Value: 992, Cols: 8, Active: true, RowHeight: 190 },
					{ Code: 'xl', Name: 'Desktop', Value: 1200, Cols: 12, Active: true, RowHeight: 190 },
				],
			};
		} else this.item.Config = JSON.parse(this.item.Config);
		// Migrate legacy row height 380 → half (190)
		(this.item.Config?.Layout || []).forEach((l: any) => {
			if (l?.RowHeight === 380) {
				l.RowHeight = 190;
			}
		});
		// Gridster v22 reads options() as a signal — never mount items before options exist.
		if (!this.options) {
			this.initGridOptionn();
		}
		this.ensureDashboardTimeFrameConfig();
		if (this.item?.Id) {
			this.dashboardDetailProvider
				.read({ IdDashboard: this.id })
				.then((resp: any) => {
					if (resp) {
						this.items = resp['data'].map((i) => {
							return {
								// Other properties
								IDReport: i.IDReport,
								Id: i.Id,
								Type: i.Type,
								IDDashboard: i.IDDashboard,

								Config: this.normalizeWidgetConfig(i.Config == null ? this.newWidgetConfig() : JSON.parse(i.Config)),
							};
						});
					}
					setTimeout(() => {
						this.setSegmentView();
					}, 0);

					super.loadedData(event, ignoredFromGroup);
				})
				.catch((err) => {
					console.log(err);

					this.setSegmentView();
					super.loadedData(event, ignoredFromGroup);
				});
		} else {
			this.setSegmentView();
			super.loadedData(event, ignoredFromGroup);
		}
	}

	ionViewDidEnter() {
		console.log('ionViewDidEnter');
		super.ionViewDidEnter();
		//Resize grid when parent dom resize
		var chartDom = document.getElementById('dashboard');
		this.observer = new ResizeObserver(() => {
			if (this.options && this.options.api) this.setSegmentView();
		});
		this.observer.observe(chartDom);
	}

	ionViewWillLeave() {
		super.ionViewWillLeave();
		if (this.observer) {
			this.observer.disconnect();
		}
	}

	/**
	 * On change dashboard
	 * @param item Report item
	 * @param itemComponent The component
	 */
	itemChange(item) {
		if (this.options.draggable.enabled || item.Id == 0) {
			let widget = {
				Id: item.Id,
				IDReport: item.IDReport,
				IDDashboard: this.item.Id,
				Type: item.Type,
				Config: '',
			};

			let config = item.Config ? item.Config : { Layout: {} };
			config.Layout[this.segmentView.Code] = { x: item.x, y: item.y, cols: item.cols, rows: item.rows };
			widget.Config = JSON.stringify(config);
			if (!this.item.Id) {
				this.saveChange().then((resp) => {
					this.item.IDDashboard = resp['Id'];
					this.saveWidgetConfig(widget).then((resp) => {
						if (item.Id == 0) {
							item.Id = resp['Id'];
						}
					});
				});
			} else {
				this.saveWidgetConfig(widget).then((resp) => {
					if (item.Id == 0) {
						item.Id = resp['Id'];
					}
				});
			}
		}
	}

	onWidgetConfigChange(item) {
		let dtoItem = {
			Id: item.Id,
			IDDashboard: this.item.Id,
			Config: JSON.stringify(item.Config),
		};
		this.saveWidgetConfig(dtoItem).then((resp) => {});
	}

	//Promise to save widget config
	saveWidgetConfig(item) {
		return new Promise((resolve, reject) => {
			this.dashboardDetailProvider
				.save(item)
				.then((resp) => {
					this.env.showMessage('Saving completed!', 'success');
					resolve(resp);
				})
				.catch((err) => {
					this.env.showMessage('Cannot save, please try again', 'danger');
					console.log(err);
					reject(err);
				});
		});
	}

	static initCallback(ev) {
		console.log(ev);
	}

	/**
	 * Toggle drag and resize mode to edit dashboard
	 */
	toggleDesign(): void {
		if (this.options.api && this.options.api.optionsChanged) {
			this.options.draggable.enabled = !this.options.draggable.enabled;
			this.options.resizable.enabled = !this.options.resizable.enabled;
			this.options.displayGrid = this.options.resizable.enabled ? DisplayGrid.Always : DisplayGrid.None;
			this.options.api.optionsChanged();
		}

		if (!this.options.draggable.enabled) {
			this.setSegmentView();
		}
	}

	segmentView;
	segmentChanged(ev: any) {
		this.setSegmentView(ev.detail.value);
		let element = document.getElementById('grid-layout');
		// Set element width
		if (element) {
			element.style.width = this.segmentView.Value;
		}
	}

	setSegmentView(layout = null) {
		// if (this.items.length == 0) return;

		if (!this.options) {
			this.initGridOptionn();
		}

		let l = layout;
		let element = document.getElementById('grid-layout');
		const layouts = this.item?.Config?.Layout;

		if (l && element) {
			element.style.width = 'calc(' + l.Value + 'px + 16px)';
		} else if (!l && element && (((layouts?.length ?? 0) > 0 && !this.options?.draggable?.enabled) || !this.item?.Id)) {
			//Get layout from item config layouts by #grid-layout width
			element.style.width = '100%';
			let width = element.offsetWidth;

			if (layouts?.length) {
				if (width < 576) {
					l = layouts.find((x) => x.Code == 'xs');
				} else if (width < 768) {
					l = layouts.find((x) => x.Code == 'sm');
				} else if (width < 992) {
					l = layouts.find((x) => x.Code == 'md');
				} else if (width < 1200) {
					l = layouts.find((x) => x.Code == 'lg');
				} else {
					l = layouts.find((x) => x.Code == 'xl');
				}
			}
		}
		console.log(layout, l);

		if (!l) {
			return;
		}

		if (!this.segmentView || this.segmentView.Code != l.Code) {
			this.segmentView = l;

			this.options.fixedRowHeight = l.RowHeight;
			this.options.minCols = l.Cols;
			this.options.maxCols = l.Cols;

			this.calcWigetPosition();

			this.options.api?.optionsChanged();
		}

		this.options.api?.resize();
	}

	calcWigetPosition() {
		//Get item position from item config layouts by segmentView.Code
		let layout = this.segmentView.Code;
		this.items.forEach((item) => {
			if (item.Config?.Layout && item.Config.Layout[layout]) {
				item.x = item.Config.Layout[layout].x;
				item.y = item.Config.Layout[layout].y;
				item.cols = item.Config.Layout[layout].cols;
				item.rows = item.Config.Layout[layout].rows;
			}
		});
	}

	initGridOptionn() {
		this.options = {
			itemChangeCallback: this.itemChange.bind(this),

			displayGrid: DisplayGrid.None,
			margin: 16,
			mobileBreakpoint: 50,
			gridType: GridType.VerticalFixed,
			allowMultiLayer: false,

			keepFixedHeightInMobile: true,
			setGridSize: true,
			scrollToNewItems: true,
			disableWindowResize: true,

			draggable: { enabled: false },
			resizable: { enabled: false },
			pushItems: true,
			pushDirections: {
				north: true,
				east: true,
				south: true,
				west: true,
			},
			swap: true,

			fixedRowHeight: 190,

			minCols: 12,
			maxCols: 12,
			minRows: 0,
			maxRows: 99,
		};
	}

	/**
	 * Remove report from dashboard
	 * @param item report item
	 */
	removeItem(item): void {
		// $event.preventDefault();
		// $event.stopPropagation();

		if (item.Id) {
			this.dashboardDetailProvider
				.delete([item])
				.then((resp) => {
					this.items.splice(this.items.indexOf(item), 1);

					setTimeout(() => {
						if (!this.options?.resizable?.enabled) {
							this.toggleDesign();
						}
					}, 10);

					this.env.showMessage('Deleted completed!', 'success');
				})
				.catch((err) => {
					console.log(err);
					this.env.showMessage('Cannot delete, please try again', 'danger');
				});
		}
	}

	/**
	 * Add report to dashboard
	 */
	addItem(report: BIReport): void {
		this.isAddReportModalOpen = false;
		this.items.push({
			x: null,
			y: null,
			cols: 2,
			rows: 2,
			IDReport: report.Id,
			Id: 0,
			Type: 'Report',
			IDDashboard: this.item.Id,
			Config: this.newWidgetConfig(),
		});

		setTimeout(() => {
			if (!this.options?.resizable?.enabled) {
				this.toggleDesign();
			}
		}, 10);
	}

	newWidgetConfig() {
		return {
			Type: 'Chart', // Chart | Summary card | Data table | Card
			ChartDimension: '',
			SummaryCards: [],
			UseOwnTimeFrame: false,
			// Accent omitted = default glass (edit mode must see grid through widget)
			// Card options ShowDelta / Visual set when Type becomes Card

			Layout: {
				// Layout config — pin default height = 2 blocks
				sm: { x: null, y: null, cols: 1, rows: 2 },
				md: { x: null, y: null, cols: 1, rows: 2 },
				lg: { x: null, y: null, cols: 1, rows: 2 },
				xl: { x: null, y: null, cols: 1, rows: 2 },
			},
		};
	}

	/** Legacy KPI tile / Skin → current Type model (mirrors report-chart.normalizeWidgetConfig). */
	normalizeWidgetConfig(cfg: any) {
		if (!cfg) {
			return this.newWidgetConfig();
		}
		if (cfg.Type === 'KPI tile') {
			cfg.Type = 'Chart';
		}
		delete cfg.Skin;
		if (cfg.Type === 'Card') {
			cfg.ShowDelta = cfg.ShowDelta === true;
			cfg.Visual = cfg.Visual === true || cfg.Visual === 'sparkline' || cfg.Visual === 'bars';
		} else {
			delete cfg.Visual;
			delete cfg.ShowDelta;
		}
		if (cfg.Accent && typeof cfg.Accent === 'object' && !cfg.Accent.Color) {
			delete cfg.Accent;
		}
		cfg.UseOwnTimeFrame = cfg.UseOwnTimeFrame === true;
		return cfg;
	}

	/** Default UseGlobalTimeFrame / TimeFrame on dashboard Config + build global form. */
	ensureDashboardTimeFrameConfig() {
		if (!this.item?.Config) {
			return;
		}
		if (this.item.Config.UseGlobalTimeFrame == null) {
			this.item.Config.UseGlobalTimeFrame = false;
		}
		if (!this.item.Config.TimeFrame) {
			this.item.Config.TimeFrame = JSON.parse(JSON.stringify(this.rpt.globalOptions.TimeFrame));
		}
		this.useGlobalTimeFrame = !!this.item.Config.UseGlobalTimeFrame;
		this.dashboardTimeFrame = this.cloneTimeFrame(this.item.Config.TimeFrame);
		this.formGroup.get('UseGlobalTimeFrame')?.setValue(this.useGlobalTimeFrame, { emitEvent: false });
		this.formGroup.get('UseGlobalTimeFrame')?.markAsPristine();
		this.buildGlobalTimeForm();
	}

	cloneTimeFrame(tf: any) {
		return tf ? JSON.parse(JSON.stringify(tf)) : null;
	}

	buildGlobalTimeForm() {
		const c = this.item?.Config?.TimeFrame || this.rpt.globalOptions.TimeFrame;
		this.globalTimeForm = this.formBuilder.group({
			TimeFrame: this.formBuilder.group({
				From: this.formBuilder.group({
					Type: [c?.From?.Type],
					IsPastDate: [c?.From?.IsPastDate],
					Period: [c?.From?.Period],
					Amount: [c?.From?.Amount],
					Value: [c?.From?.Value],
				}),
				To: this.formBuilder.group({
					Type: [c?.To?.Type],
					IsPastDate: [c?.To?.IsPastDate],
					Period: [c?.To?.Period],
					Amount: [c?.To?.Amount],
					Value: [c?.To?.Value],
				}),
			}),
		});
	}

	onToggleUseGlobalTimeFrame() {
		const next = !!this.formGroup.get('UseGlobalTimeFrame')?.value;
		if (!this.item.Config) {
			this.item.Config = { Layout: [] };
		}
		this.item.Config.UseGlobalTimeFrame = next;
		this.useGlobalTimeFrame = next;
		if (next && !this.item.Config.TimeFrame) {
			this.item.Config.TimeFrame = JSON.parse(JSON.stringify(this.rpt.globalOptions.TimeFrame));
			this.buildGlobalTimeForm();
		}
		this.dashboardTimeFrame = this.cloneTimeFrame(this.item.Config.TimeFrame);
		this.formGroup.get('UseGlobalTimeFrame')?.markAsPristine();
		if (this.pageConfig.canEdit && this.item.Id) {
			this.persistDashboardConfig();
		}
	}

	onGlobalTimeRangeChange() {
		if (!this.globalTimeForm || !this.item?.Config) {
			return;
		}
		const tf = this.globalTimeForm.getRawValue().TimeFrame;
		this.item.Config.TimeFrame = tf;
		this.dashboardTimeFrame = this.cloneTimeFrame(tf);
		if (this.pageConfig.canEdit && this.item.Id) {
			this.persistDashboardConfig();
		}
	}

	persistDashboardConfig() {
		if (!this.item?.Id) {
			return Promise.resolve(null);
		}
		return this.pageProvider
			.save({ Id: this.item.Id, Config: JSON.stringify(this.item.Config) })
			.then((resp) => {
				this.env.showMessage('Saving completed!', 'success');
				return resp;
			})
			.catch((err) => {
				this.env.showMessage('Cannot save, please try again', 'danger');
				console.log(err);
				throw err;
			});
	}

	onOpenReport(ev) {
		if (!this.options.draggable.enabled) {
			console.log(ev);

			if (!ev.Code) {
				this.nav('dynamic-report/' + ev.Id);
			} else {
				this.nav('reports/' + ev.Code);
			}
		}
	}

	showReportPicker() {
		this.isAddReportModalOpen = true;
		setTimeout(() => {
			this.searchBar.setFocus();
		}, 150);
	}

	onSearchReports(event) {
		this.reportSearchKeyword = event.target.value.toLowerCase();
	}

	async saveChange(publishEventCode?: any) {
		// Config-only UI flag — never submit as BI_Dashboard column.
		this.formGroup.get('UseGlobalTimeFrame')?.markAsPristine();
		return this.saveChange2(publishEventCode);
	}
}

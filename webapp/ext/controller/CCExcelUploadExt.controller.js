sap.ui.define([
	'sap/ui/core/mvc/ControllerExtension',
	'sap/m/MessageToast',
	'sap/m/MessageBox',
	'sap/m/Dialog',
	'sap/m/Button',
	'sap/m/Input',
	'sap/m/Label',
	'sap/ui/export/Spreadsheet'
], function (ControllerExtension, MessageToast, MessageBox, Dialog, Button, Input, Label, Spreadsheet) {
	'use strict';

	function buildTemplate(sFileName) {
		var aCols = [
			{ label: "Cost Center", property: "CostCenter", type: "string" },
			{ label: "Company code", property: "CompanyCode", type: "string" },
			{ label: "Valid To", property: "ValidTo", type: "string" },
			{ label: "Valid From", property: "ValidFrom", type: "string" },
			{ label: "Cost Center Type ", property: "CostCenterType", type: "string" },
			{ label: "Cost Center Group", property: "CostCenterGroup", type: "string" },
			{ label: "Name", property: "Name", type: "string" },
			{ label: "Person Responsible", property: "Person", type: "string" },
			{ label: "Profit Center", property: "ProfitCenter", type: "string" }
		];

		// ONE Spreadsheet object, with sheetName set before build()
		var oSpreadsheet = new Spreadsheet({
			workbook: {
				columns: aCols,
				context: {
					sheetName: "Cost Center Sheet"      // Excel tab name
				}
			},
			dataSource: [{}],               // one empty row so the header is always written
			fileName: sFileName,
			showProgress: true
		});

		oSpreadsheet.build()
			.then(function () {
				MessageToast.show(sFileName + " downloaded successfully");
			})
			.catch(function (oError) {
				MessageBox.error("Download failed: " + oError);
			})
			.finally(function () {
				oSpreadsheet.destroy();
			});
	}

	function downloadTemplate() {
		var oInput = new Input({
			placeholder: "Enter file name",
			value: "Template",
			width: "100%",
			liveChange: function (oEvent) {
				oEvent.getSource().setValueState("None");
			}
		});

		var oDialog = new Dialog({
			title: "Download Template",
			contentWidth: "22rem",
			content: [
				new Label({ text: "File Name", labelFor: oInput })
					.addStyleClass("sapUiSmallMarginBeginEnd sapUiSmallMarginTop"),
				oInput.addStyleClass("sapUiSmallMarginBeginEnd sapUiSmallMarginBottom")
			],
			beginButton: new Button({
				text: "Download",
				type: "Emphasized",
				press: function () {
					var sName = oInput.getValue().trim();

					if (!sName) {
						oInput.setValueState("Error");
						oInput.setValueStateText("File name is required");
						return;
					}

					sName = sName.replace(/\.xlsx$/i, "").replace(/[\\/:*?"<>|]/g, "_");

					oDialog.close();
					buildTemplate(sName + ".xlsx");
				}
			}),
			endButton: new Button({
				text: "Cancel",
				press: function () {
					oDialog.close();
				}
			}),
			afterClose: function () {
				oDialog.destroy();
			}
		});

		oInput.attachSubmit(function () {
			oDialog.getBeginButton().firePress();
		});

		oDialog.open();
	}

	return ControllerExtension.extend('costcenterfile.ext.controller.CCExcelUploadExt', {
		override: {

			onInit : function() {
					var omodel = this.base.getExtensionAPI().getModel();
					this.oServicePath = "/CostCenter/com.sap.gateway.srvd.zsd_0641_cc.v0001."
			},
			editFlow: {
				onAfterActionExecution: function (vParam) {
					var sActionName = typeof vParam === "string"
						? vParam
						: (vParam && vParam.getParameter ? vParam.getParameter("actionName") : "");

					if (sActionName && sActionName.indexOf("downloadTemplate") !== -1) {
						downloadTemplate();
					}
				}
			}

		}

	});
});
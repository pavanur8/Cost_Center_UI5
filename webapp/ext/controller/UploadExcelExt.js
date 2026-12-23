sap.ui.define([
    "module",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment"
], function (module, MessageToast, MessageBox, Fragment) {
    "use strict";

    var FRAGMENT_ID = "uploadExcelFrag";
    var SERVICE_PATH = "/CostCenter/com.sap.gateway.srvd.zsd_0641_cc.v0001.";

    var _oDialog = null;
    var _oModel = null;
    var _oExtApi = null;
    var _sFileContent = "";
    var _sFileName = "";
    var _sFileType = "";

    // "costcenter_file/ext/controller/UploadExcelExt" -> "costcenter_file.ext.fragment.filedialog"
    var FRAGMENT_NAME = module.id
        .replace("/controller/UploadExcelExt", "/fragment/filedialog")
        .replace(/\//g, ".");

    function _resetFile() {
        _sFileContent = "";
        _sFileName = "";
        _sFileType = "";
        var oUploader = Fragment.byId(FRAGMENT_ID, "idFileUpload");
        if (oUploader) {
            oUploader.clear();
        }
    }

    function _closeDialog() {
        if (_oDialog) {
            _oDialog.close();
        }
    }

    var oDialogController = {

        onFileChange: function (oChange) {
            var aFiles = oChange.getParameter("files");
            var oFile = aFiles && aFiles[0];
            if (!oFile) {
                _sFileContent = "";
                return;
            }
            _sFileType = oFile.type;
            _sFileName = oFile.name;

            var oReader = new FileReader();
            oReader.onload = function (oEvent) {
                // "data:<mime>;base64,XXXX" -> keep only the base64 part
                _sFileContent = oEvent.target.result.split(",")[1];
            };
            oReader.onerror = function () {
                _sFileContent = "";
                MessageBox.error("Could not read the file.");
            };
            oReader.readAsDataURL(oFile);
        },

        onUploadPress: function () {
            if (!_sFileContent) {
                MessageBox.error("Invalid File. Please select a file to upload.");
                return;
            }

            var oAction = _oModel.bindContext(SERVICE_PATH + "uploadExcel(...)");
            oAction.setParameter("mimeType", _sFileType);
            oAction.setParameter("fileName", _sFileName);
            oAction.setParameter("fileContent", _sFileContent);

            oAction.execute().then(function () {
                MessageToast.show("Excel Uploaded Successfully");
                _resetFile();
                _closeDialog();
                if (_oExtApi && typeof _oExtApi.refresh === "function") {
                    _oExtApi.refresh(); // reload the table
                }
            }).catch(function (oError) {
                MessageBox.error((oError && oError.message ? oError.message : oError) + " : Upload Failed");
                _resetFile();
                _closeDialog();
            });
        },

        onCancelUpload: function () {
            _resetFile();
            _closeDialog();
        }
    };

    return {
        // In a manifest custom action, "this" is the ExtensionAPI
        uploadExcelSheet: function () {
            _oExtApi = this;
            _oModel = this.getModel();
            _sFileContent = "";

            console.log("Loading fragment:", FRAGMENT_NAME);

            Fragment.load({
                id: FRAGMENT_ID,
                name: FRAGMENT_NAME,
                controller: oDialogController
            }).then(function (oDialog) {
                _oDialog = oDialog;
                oDialog.attachAfterClose(function () {
                    oDialog.destroy();
                    _oDialog = null;
                });
                oDialog.open();
            }).catch(function (oError) {
                console.error("Fragment load failed:", oError);
                MessageBox.error("Dialog error: " + (oError && oError.message ? oError.message : oError));
            });
        }
    };
});
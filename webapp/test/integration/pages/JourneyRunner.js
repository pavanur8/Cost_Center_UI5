sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"costcenterfile/test/integration/pages/CostCenterList.gen",
	"costcenterfile/test/integration/pages/CostCenterObjectPage.gen"
], function (JourneyRunner, CostCenterListGenerated, CostCenterObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('costcenterfile') + '/test/flp.html#app-preview',
        pages: {
			onTheCostCenterListGenerated: CostCenterListGenerated,
			onTheCostCenterObjectPageGenerated: CostCenterObjectPageGenerated
        },
        async: true
    });

    return runner;
});


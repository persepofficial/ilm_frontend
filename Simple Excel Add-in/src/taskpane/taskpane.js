/*
 * Copyright (c) Microsoft Corporation. All rights reserved. Licensed under the MIT license.
 * See LICENSE in the project root for license information.
 */

/* global console, document, Excel, Office */

Office.onReady((info) => {
  if (info.host === Office.HostType.Excel) {
    document.getElementById("sideload-msg").style.display = "none";
    document.getElementById("app-body").style.display = "flex";
    document.getElementById("run").onclick = run;
  }
});

export async function run() {
  try {
    await Excel.run(async (context) => {


      // ✅ Get the active worksheet
      // ✅ Get the active worksheet
      const sheet = context.workbook.worksheets.getActiveWorksheet();

      // Load the "name" property so it can be accessed after sync
      sheet.load("name");

      // Sync to fetch the data
      await context.sync();

      // ✅ Now you can safely use it
      console.log("Active sheet name:", sheet.name);
      
      /**
       * Insert your Excel code here
       */
      const range = context.workbook.getSelectedRange();

      // Read the range address
      range.load("address");

      // Update the fill color
      range.format.fill.color = "yellow";

      await context.sync();
      console.log(`The range address was ${range.address}.`);
    });
  } catch (error) {
    console.error(error);
  }
}

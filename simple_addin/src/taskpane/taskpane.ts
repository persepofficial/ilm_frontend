/*
 * Copyright (c) Microsoft Corporation. All rights reserved. Licensed under the MIT license.
 * See LICENSE in the project root for license information.
 */

/* global console, document, Excel, Office */

Office.onReady((info) => {
  if (info.host === Office.HostType.Excel) {
    document.getElementById("sideload-msg").style.display = "none";
    document.getElementById("app-body").style.display = "flex";
    // document.getElementById("run").onclick = run;
    document.getElementById("run").onclick = getInventoryData;
  }
});

/* global Excel, Office */
async function getInventoryData() {
  try {
    const response = await fetch("http://127.0.0.1:8000/api/inventory/", {
      headers: { Authorization: `Bearer <YOUR_ACCESS_TOKEN>` },
    });
    const data = await response.json();
    console.log("Inventory:", data);

    await Excel.run(async (context) => {
      const sheet = context.workbook.worksheets.getActiveWorksheet();
      const table = sheet.tables.add("A1:D1", true);
      table.name = "InventoryTable";
      table.getHeaderRowRange().values = [["SKU", "Product", "Qty", "Location"]];

      const rows = data.map((item: any) => [
        item.sku,
        item.display_name,
        item.quantity,
        item.location,
      ]);
      table.rows.add(null, rows);
      await context.sync();
    });
  } catch (err) {
    console.error("❌ Failed to load inventory:", err);
  }
}


export async function run() {
  try {
    await Excel.run(async (context) => {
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

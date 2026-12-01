(function (root) {
  'use strict';

  function sanitizeSpreadsheetCell(value) {
    if (value === null || value === undefined) return '';
    var str = Array.isArray(value) ? value.join('; ') : String(value);
    if (/^[=+\-@\t\r]/.test(str)) {
      return "'" + str;
    }
    return str;
  }

  function escapeCSVCell(value) {
    var safe = sanitizeSpreadsheetCell(value);
    if (/[",\r\n]/.test(safe)) {
      return '"' + safe.replace(/"/g, '""') + '"';
    }
    return safe;
  }

  function buildCSV(headers, rows) {
    var lines = [];
    lines.push(headers.map(escapeCSVCell).join(','));
    for (var i = 0; i < rows.length; i += 1) {
      lines.push(rows[i].map(escapeCSVCell).join(','));
    }
    return '\uFEFF' + lines.join('\r\n');
  }

  function escapeXML(value) {
    return sanitizeSpreadsheetCell(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function sanitizeSheetName(name, fallbackIndex) {
    var clean = String(name || '')
      .replace(/[\[\]:*?/\\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) clean = 'Helaian ' + (fallbackIndex + 1);
    return escapeXML(clean.slice(0, 31));
  }

  function renderXMLCell(cellSpec, defaultStyleId) {
    var value = cellSpec;
    var styleId = defaultStyleId || '';
    if (cellSpec && typeof cellSpec === 'object' && !Array.isArray(cellSpec) && ('value' in cellSpec)) {
      value = cellSpec.value;
      styleId = cellSpec.styleId || styleId;
    }
    var styleAttr = styleId ? ' ss:StyleID="' + escapeXML(styleId) + '"' : '';
    var isNumeric = typeof value === 'number' && Number.isFinite(value);
    if (isNumeric) {
      return '<Cell' + styleAttr + '><Data ss:Type="Number">' + value + '</Data></Cell>';
    }
    return '<Cell' + styleAttr + '><Data ss:Type="String">' + escapeXML(value) + '</Data></Cell>';
  }

  function renderWorksheetXML(sheet, idx) {
    var safeSheet = sanitizeSheetName(sheet && sheet.name, idx);
    var colXml = '';
    if (sheet && Array.isArray(sheet.columnWidths)) {
      colXml = sheet.columnWidths
        .map(function (w) {
          var widthNum = Number(w);
          return Number.isFinite(widthNum) && widthNum > 0
            ? '<Column ss:AutoFitWidth="0" ss:Width="' + widthNum + '"/>'
            : '<Column/>';
        })
        .join('');
    }

    var rowXmlParts = [];
    if (sheet && Array.isArray(sheet.headers) && sheet.headers.length > 0) {
      rowXmlParts.push(
        '<Row>' +
        sheet.headers.map(function (h) { return renderXMLCell(h, 'header'); }).join('') +
        '</Row>'
      );
    }

    var rows = (sheet && Array.isArray(sheet.rows)) ? sheet.rows : [];
    for (var i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      var cells = Array.isArray(row) ? row : (row && Array.isArray(row.cells) ? row.cells : []);
      var rowStyle = !Array.isArray(row) && row && row.styleId ? row.styleId : '';
      rowXmlParts.push(
        '<Row>' +
        cells.map(function (c) { return renderXMLCell(c, rowStyle); }).join('') +
        '</Row>'
      );
    }

    return (
      ' <Worksheet ss:Name="' + safeSheet + '">\n' +
      '  <Table>\n' +
      (colXml ? '   ' + colXml + '\n' : '') +
      '   ' + rowXmlParts.join('\n   ') + '\n' +
      '  </Table>\n' +
      ' </Worksheet>'
    );
  }

  function buildWorkbookXML(sheets) {
    var list = Array.isArray(sheets) && sheets.length > 0
      ? sheets
      : [{ name: 'Deklarasi Kesihatan', headers: [], rows: [] }];

    var worksheetsXml = list.map(renderWorksheetXML).join('\n');

    return (
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<?mso-application progid="Excel.Sheet"?>\n' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\n' +
      ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n' +
      ' <Styles>\n' +
      '  <Style ss:ID="header">\n' +
      '   <Font ss:Bold="1" ss:Color="#FFFFFF"/>\n' +
      '   <Interior ss:Color="#0F766E" ss:Pattern="Solid"/>\n' +
      '  </Style>\n' +
      '  <Style ss:ID="title">\n' +
      '   <Font ss:Bold="1" ss:Size="13" ss:Color="#005CB9"/>\n' +
      '  </Style>\n' +
      '  <Style ss:ID="meta">\n' +
      '   <Font ss:Italic="1" ss:Color="#475569"/>\n' +
      '  </Style>\n' +
      '  <Style ss:ID="section">\n' +
      '   <Font ss:Bold="1" ss:Size="11" ss:Color="#005CB9"/>\n' +
      '   <Interior ss:Color="#EFF6FF" ss:Pattern="Solid"/>\n' +
      '  </Style>\n' +
      '  <Style ss:ID="subtotal">\n' +
      '   <Font ss:Bold="1" ss:Color="#991B1B"/>\n' +
      '   <Interior ss:Color="#FEF2F2" ss:Pattern="Solid"/>\n' +
      '  </Style>\n' +
      '  <Style ss:ID="total">\n' +
      '   <Font ss:Bold="1" ss:Color="#0F172A"/>\n' +
      '   <Interior ss:Color="#E2E8F0" ss:Pattern="Solid"/>\n' +
      '  </Style>\n' +
      ' </Styles>\n' +
      worksheetsXml + '\n' +
      '</Workbook>'
    );
  }

  function buildExcelXML(sheetName, headers, rows) {
    return buildWorkbookXML([
      {
        name: sheetName || 'Deklarasi Kesihatan',
        headers: headers || [],
        rows: rows || []
      }
    ]);
  }

  function triggerDownload(filename, content, mimeType) {
    if (typeof document === 'undefined' || typeof Blob === 'undefined') return;
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  var api = {
    sanitizeSpreadsheetCell: sanitizeSpreadsheetCell,
    escapeCSVCell: escapeCSVCell,
    buildCSV: buildCSV,
    buildWorkbookXML: buildWorkbookXML,
    buildExcelXML: buildExcelXML,
    triggerDownload: triggerDownload
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CSVExport = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

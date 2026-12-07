import { strToU8, zipSync } from "fflate";

const spreadsheet = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const relationships = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const packageRelationships = "http://schemas.openxmlformats.org/package/2006/relationships";
const xmlHeader = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const escapeCharacters = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

function workbookText(text) {
  return String(text ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(/[&<>]/g, character => escapeCharacters[character]);
}

function textCell(address, text, style = 0) {
  return `<c r="${address}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${workbookText(text)}</t></is></c>`;
}

function worksheet(responses) {
  const titles = ["Họ và tên", "Tham dự", "Số khách", "Ghi chú", "Thời gian gửi (giờ Việt Nam)"];
  const header = titles.map((title, index) => textCell(`${"ABCDE"[index]}1`, title, 1)).join("");
  const rows = responses.map((response, index) => {
    const row = index + 2;
    const time = new Date(response.createdAt);
    return `<row r="${row}">
      ${textCell(`A${row}`, response.name)}
      ${textCell(`B${row}`, response.attending ? "Có" : "Không")}
      <c r="C${row}"><v>${response.guests}</v></c>
      ${textCell(`D${row}`, response.note, 2)}
      ${textCell(`E${row}`, Number.isFinite(time.getTime()) ? dateFormat.format(time) : "")}
    </row>`;
  }).join("");

  return `<worksheet xmlns="${spreadsheet}">
    <dimension ref="A1:E${responses.length + 1}"/>
    <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
    <cols>
      <col min="1" max="1" width="28" customWidth="1"/>
      <col min="2" max="3" width="12" customWidth="1"/>
      <col min="4" max="4" width="55" customWidth="1"/>
      <col min="5" max="5" width="32" customWidth="1"/>
    </cols>
    <sheetData><row r="1">${header}</row>${rows}</sheetData>
    <autoFilter ref="A1:E${responses.length + 1}"/>
  </worksheet>`;
}

const styles = `<styleSheet xmlns="${spreadsheet}">
  <fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
  <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2F5842"/><bgColor indexed="64"/></patternFill></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1"/></xf>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

export function createRsvpWorkbook(responses) {
  const files = {
    "[Content_Types].xml": `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
      <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
      <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
    </Types>`,
    "_rels/.rels": `<Relationships xmlns="${packageRelationships}">
      <Relationship Id="rId1" Type="${relationships}/officeDocument" Target="xl/workbook.xml"/>
    </Relationships>`,
    "xl/workbook.xml": `<workbook xmlns="${spreadsheet}" xmlns:r="${relationships}">
      <sheets><sheet name="Xác nhận tham dự" sheetId="1" r:id="rId1"/></sheets>
    </workbook>`,
    "xl/_rels/workbook.xml.rels": `<Relationships xmlns="${packageRelationships}">
      <Relationship Id="rId1" Type="${relationships}/worksheet" Target="worksheets/sheet1.xml"/>
      <Relationship Id="rId2" Type="${relationships}/styles" Target="styles.xml"/>
    </Relationships>`,
    "xl/styles.xml": styles,
    "xl/worksheets/sheet1.xml": worksheet(responses),
  };

  const archive = Object.fromEntries(Object.entries(files).map(([path, content]) => [path, strToU8(xmlHeader + content)]));
  return zipSync(archive, { level: 3 });
}

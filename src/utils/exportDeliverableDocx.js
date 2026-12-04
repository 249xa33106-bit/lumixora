/**
 * Pure-browser OOXML (.docx) generator using ZIP STORE (method 0) + CRC32.
 * Exports the intern's live-edited deliverable directly into an editable Word / Google Docs .docx file.
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildZipStore(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = typeof entry.content === 'string' ? encoder.encode(entry.content) : entry.content;
    const crc = crc32(dataBytes);

    // Local file header (30 bytes + name)
    const lh = new ArrayBuffer(30 + nameBytes.length);
    const lv = new DataView(lh);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression method 0 (STORE)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    new Uint8Array(lh, 30).set(nameBytes);

    // Central directory header (46 bytes + name)
    const ch = new ArrayBuffer(46 + nameBytes.length);
    const cv = new DataView(ch);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    new Uint8Array(ch, 46).set(nameBytes);

    localParts.push(new Uint8Array(lh), dataBytes);
    centralParts.push(new Uint8Array(ch));
    offset += lh.byteLength + dataBytes.length;
  }

  let centralSize = 0;
  for (const part of centralParts) centralSize += part.length;

  // End of central directory (22 bytes)
  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + 22;
  const out = new Uint8Array(totalLen);
  let ptr = 0;
  for (const p of localParts) { out.set(p, ptr); ptr += p.length; }
  for (const p of centralParts) { out.set(p, ptr); ptr += p.length; }
  out.set(new Uint8Array(eocd), ptr);
  return out;
}

function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function xmlPara(text, { bold = false, italic = false, size = 21, color = '1E293B', before = 40, after = 90, bg = '' } = {}) {
  const b = bold ? '<w:b/>' : '';
  const i = italic ? '<w:i/>' : '';
  const shd = bg ? `<w:shd w:val="clear" w:color="auto" w:fill="${bg}"/>` : '';
  const lines = String(text ?? '').split(/\r?\n/);
  const runs = lines
    .map((ln, idx) =>
      `${idx > 0 ? '<w:br/>' : ''}<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>${b}${i}<w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr><w:t xml:space="preserve">${escXml(ln)}</w:t></w:r>`
    )
    .join('');
  return `<w:p><w:pPr>${shd}<w:spacing w:before="${before}" w:after="${after}" w:line="276" w:lineRule="auto"/></w:pPr>${runs}</w:p>`;
}

function xmlSectionHeading(num, title, accentHex = '0E847B') {
  return `<w:p><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="0F172A"/><w:spacing w:before="200" w:after="110"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="${accentHex.replace('#', '')}"/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">  ${escXml(num)}  |  </w:t></w:r><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">${escXml(title)}</w:t></w:r></w:p>`;
}

function xmlTable(rows, colWidths, headerRow = true, headerHex = '0E847B') {
  const borders =
    '<w:tblBorders>' +
    '<w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>' +
    '<w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>' +
    '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>' +
    '<w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>' +
    '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>' +
    '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>' +
    '</w:tblBorders>';
  const grid = colWidths.map(w => `<w:gridCol w:w="${w}"/>`).join('');
  const hColor = headerHex.replace('#', '');
  const trs = rows.map((row, rIdx) => {
    const isHdr = headerRow && rIdx === 0;
    const tds = row.map((cell, cIdx) => {
      const w = colWidths[cIdx];
      const fill = isHdr ? hColor : (cIdx === 0 && !headerRow ? 'F1F5F9' : (rIdx % 2 === 1 ? 'F8FAFC' : 'FFFFFF'));
      const txtColor = isHdr ? 'FFFFFF' : (cIdx === 0 && !headerRow ? '0F172A' : '1E293B');
      const bold = isHdr || (cIdx === 0 && !headerRow);
      return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${fill}"/><w:tcMar><w:top w:w="85" w:type="dxa"/><w:bottom w:w="85" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar></w:tcPr>${xmlPara(cell, { bold, size: 19, color: txtColor, before: 20, after: 20 })}</w:tc>`;
    }).join('');
    return `<w:tr>${tds}</w:tr>`;
  }).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="${colWidths.reduce((a, b) => a + b, 0)}" w:type="dxa"/>${borders}</w:tblPr><w:tblGrid>${grid}</w:tblGrid>${trs}</w:tbl>`;
}

export function buildDeliverableDocxBytes(docData, accentHex = '#0E847B', darkHex = '#071C20') {
  const hAccent = accentHex.replace('#', '');
  const hDark = darkHex.replace('#', '');

  const parts = [
    `<w:tbl><w:tblPr><w:tblW w:w="9600" w:type="dxa"/></w:tblPr><w:tblGrid><w:gridCol w:w="9600"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="9600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${hDark}"/><w:tcMar><w:top w:w="160" w:type="dxa"/><w:bottom w:w="160" w:type="dxa"/><w:left w:w="220" w:type="dxa"/><w:right w:w="220" w:type="dxa"/></w:tcMar></w:tcPr>` +
      xmlPara('LUMIXORA NEXUS INNOVATION & ENGINEERING WORKPLACE', { bold: true, size: 18, color: '5EEAD4', before: 0, after: 30 }) +
      xmlPara('OFFICIAL INTERN DELIVERABLE SUBMISSION', { bold: true, size: 30, color: 'F8FAFC', before: 0, after: 50 }) +
      xmlPara(`${docData.missionTitle || 'Weekly Sprint Deliverable'}  •  ${docData.sprintWeek || 'Week 01'}`, { bold: true, size: 21, color: 'FDE68A', before: 0, after: 0 }) +
      '</w:tc></w:tr></w:tbl>',

    xmlSectionHeading('01', 'INTERN & SPRINT METADATA', hAccent),
    xmlTable([
      ['Intern Full Name', docData.internName || ''],
      ['Official Intern ID', docData.internId || ''],
      ['Institution', docData.college || ''],
      ['Department Track', docData.department || ''],
      ['Sprint Week', docData.sprintWeek || 'Week 01'],
      ['Submission Date', docData.submissionDate || ''],
      ['Evaluation Desk', docData.reviewer || 'Founder Shaik Sowban'],
    ], [3200, 6400], false, hAccent),

    xmlSectionHeading('02', 'TASK OBJECTIVE & EXECUTIVE SUMMARY', hAccent),
    xmlPara('Assigned Scope & Objective:', { bold: true, size: 20, color: '0F172A', before: 60, after: 30 }),
    xmlPara(docData.problemStatement || '', { size: 20, color: '334155', before: 0, after: 60 }),
    ...(docData.deliverablesExpected
      ? [
          xmlPara('Deliverable Expected:', { bold: true, size: 19, color: '0F172A', before: 20, after: 20 }),
          xmlPara(docData.deliverablesExpected, { size: 19, color: '334155', before: 0, after: 70 }),
        ]
      : []),
    xmlPara('Executive Summary of Work Delivered:', { bold: true, size: 20, color: '0F172A', before: 40, after: 30 }),
    xmlPara(docData.executiveSummary || '', { size: 20, color: '334155', before: 0, after: 80 }),

    xmlSectionHeading('03', 'EXECUTION METHODOLOGY, SCOPE & TOOLS', hAccent),
    xmlTable([
      ['Dimension', 'Details'],
      ['Modules / Focus Areas', docData.scopeCovered || ''],
      ['Tools & Stack Used', docData.toolsUsed || ''],
      ['Execution Steps', docData.executionSteps || ''],
      ['Findings / Edge Cases', docData.blockersNotes || ''],
    ], [2800, 6800], true, hAccent),

    xmlSectionHeading('04', String(docData.section3Title || 'VERIFICATION LEDGER & DELIVERABLE METRICS').toUpperCase(), hAccent),
    xmlTable([
      [
        '#',
        (docData.tableHeaders && docData.tableHeaders[0]) || 'Item / Test Scenario',
        (docData.tableHeaders && docData.tableHeaders[1]) || 'Expected Criteria',
        (docData.tableHeaders && docData.tableHeaders[2]) || 'Observed Output / Evidence',
        (docData.tableHeaders && docData.tableHeaders[3]) || 'Status',
      ],
      ...(docData.ledgerRows || []).map((r, i) => [
        String(i + 1).padStart(2, '0'),
        r.item || '',
        r.expected || '',
        r.observed || '',
        r.status || 'Pass'
      ])
    ], [600, 2400, 2400, 2900, 1300], true, hAccent),
  ];

  if (Array.isArray(docData.keyFindings) && docData.keyFindings.length > 0) {
    parts.push(xmlSectionHeading('05', 'KEY FINDINGS & ACTIONABLE RECOMMENDATIONS', hAccent));
    docData.keyFindings.forEach((f, idx) => {
      parts.push(xmlPara(`${idx + 1}. ${f}`, { size: 20, color: '1E293B', before: 20, after: 45 }));
    });
  }

  parts.push(xmlSectionHeading(Array.isArray(docData.keyFindings) && docData.keyFindings.length > 0 ? '06' : '05', 'ARTIFACT LINKS & AUTHENTICITY ATTESTATION', hAccent));
  parts.push(xmlTable([
    ['Google Drive PDF Link', docData.driveLink || '[Paste Drive link with Anyone with link -> Viewer]'],
    ['GitHub Repo / Commit / PR', docData.githubLink || 'N/A'],
    ['Supporting Proof (Figma / Loom)', docData.supportingLink || 'N/A'],
  ], [3400, 6200], false, hAccent));

  parts.push(xmlPara(docData.attestationText || '', { italic: true, size: 19, color: '334155', before: 100, after: 60, bg: 'F8FAFC' }));
  parts.push(xmlTable([
    ['Intern Sign-Off', docData.signatureName || docData.internName || '', 'Submission Date', docData.submissionDate || '']
  ], [2200, 3400, 2000, 2000], false, hAccent));

  parts.push(xmlSectionHeading('OFFICIAL', 'FOUNDER EVALUATION RUBRIC (FOR EVALUATION DESK)', hAccent));
  parts.push(xmlTable([
    ['Criterion', 'Weight', 'Score (/100)', 'Founder Notes'],
    ['Technical & Domain Rigor', '35%', '[Pending]', '[ — ]'],
    ['Analytical Polish & Evidence', '30%', '[Pending]', '[ — ]'],
    ['Sprint Speed & Adherence', '20%', '[Pending]', '[ — ]'],
    ['Originality & Readiness', '15%', '[Pending]', '[ — ]'],
  ], [3200, 1400, 1600, 3400], true, hAccent));

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${parts.join('')}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`;
  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
  const wordRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;

  return buildZipStore([
    { name: '[Content_Types].xml', content: contentTypesXml },
    { name: '_rels/.rels', content: relsXml },
    { name: 'word/document.xml', content: documentXml },
    { name: 'word/_rels/document.xml.rels', content: wordRelsXml },
  ]);
}

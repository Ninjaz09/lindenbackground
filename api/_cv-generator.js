import PDFDocument from 'pdfkit';

export function generateProfessionalCvPdf() {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 0,
      info: {
        Title: 'Engr. Linden Andrei Macarangcat — Executive Curriculum Vitae',
        Author: 'Engr. Linden Andrei Macarangcat',
        Subject: 'Head of Cybersecurity · Systems Integrator · Multi-Org Security Platform Architect',
        Keywords:
          'Cybersecurity, Head of Cybersecurity, Systems Integrator, EPP, EDR, XDR, NGFW, ISO 27001, NIST CSF 2.0, FAIR, RA 10173, GDPR, HIPAA, SAST, DAST, LINEXA, LINXASEC'
      }
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', (err) => reject(err));

    const PAGE_W = 595.28;
    const MARGIN_X = 42;
    const CONTENT_W = PAGE_W - MARGIN_X * 2;

    const COLORS = {
      navy: '#0f172a',
      accent: '#2563eb',
      crimson: '#dc2626',
      ink: '#1e293b',
      body: '#334155',
      muted: '#64748b',
      rule: '#e2e8f0',
      tint: '#f8fafc',
      white: '#ffffff',
      headerSub: '#cbd5e1',
      headerBlue: '#93c5fd'
    };

    const measure = (font, size, text, width, lineGap = 0) => {
      doc.font(font).fontSize(size);
      return doc.heightOfString(text, { width, lineGap });
    };

    const drawSectionHeading = (title, y) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .fillColor(COLORS.accent)
        .text(title.toUpperCase(), MARGIN_X, y, { width: CONTENT_W, characterSpacing: 0.8 });
      const lineY = y + 14;
      doc
        .moveTo(MARGIN_X, lineY)
        .lineTo(PAGE_W - MARGIN_X, lineY)
        .lineWidth(0.9)
        .strokeColor(COLORS.rule)
        .stroke();
      return lineY + 10;
    };

    const drawBullet = (lead, text, x, y, width) => {
      const textX = x + 11;
      const textW = width - 11;
      const fullStr = `${lead}: ${text}`;
      const textH = measure('Helvetica', 8.6, fullStr, textW, 1.8);

      doc.circle(x + 3.2, y + 4.8, 1.7).fillColor(COLORS.accent).fill();
      doc
        .font('Helvetica-Bold')
        .fontSize(8.6)
        .fillColor(COLORS.ink)
        .text(`${lead}: `, textX, y, { width: textW, continued: true, lineGap: 1.8 })
        .font('Helvetica')
        .fillColor(COLORS.body)
        .text(text, { width: textW, lineGap: 1.8 });

      return y + Math.max(textH, doc.y - y) + 4;
    };

    const drawRoleBlock = (roleTitle, orgText, tagText, bullets, startY) => {
      let y = startY;
      const leftW = CONTENT_W - 150;
      const headerStr = `${roleTitle}  —  ${orgText}`;
      const headerH = measure('Helvetica-Bold', 9.6, headerStr, leftW, 1.5);

      doc
        .font('Helvetica-Bold')
        .fontSize(8)
        .fillColor(COLORS.accent)
        .text(tagText, MARGIN_X + leftW + 8, y + 1.5, { width: 142, align: 'right' });

      doc
        .font('Helvetica-Bold')
        .fontSize(9.6)
        .fillColor(COLORS.navy)
        .text(`${roleTitle} `, MARGIN_X, y, { width: leftW, continued: true, lineGap: 1.5 })
        .font('Helvetica')
        .fontSize(9)
        .fillColor(COLORS.muted)
        .text(`— ${orgText}`, { width: leftW, lineGap: 1.5 });

      y = y + Math.max(headerH, doc.y - y) + 5;
      for (const [lead, desc] of bullets) {
        y = drawBullet(lead, desc, MARGIN_X, y, CONTENT_W);
      }
      return y + 7;
    };

    // =====================================================================
    // PAGE 1 — DYNAMIC HEADER, PROFILE, CAPABILITIES MATRIX & EXPERIENCE
    // =====================================================================
    const leftW = 342;
    const rightX = MARGIN_X + leftW + 14;
    const rightW = CONTENT_W - leftW - 14;

    const nameText = 'ENGR. LINDEN ANDREI MACARANGCAT';
    const roleSubText = 'Head of Cybersecurity Department (Systems Integrator)  ·  Platform Architect  ·  Automator';
    const metaSubText = 'B.S. Computer Engineering  ·  Philippines (Open to Remote, Hybrid & Onsite)';

    const nameH = measure('Helvetica-Bold', 17.5, nameText, leftW, 1.5);
    const subH = measure('Helvetica', 9.4, roleSubText, leftW, 2);
    const metaH = measure('Helvetica', 8.3, metaSubText, leftW, 1.5);
    const leftTotalH = 24 + nameH + 5 + subH + 6 + metaH;

    const rightLines = [
      { text: 'lindenmacarangcat@gmail.com', color: COLORS.white, font: 'Helvetica-Bold' },
      { text: '+63 939 427 7310', color: COLORS.headerSub, font: 'Helvetica' },
      { text: 'linkedin.com/in/linden-andrei', color: COLORS.headerSub, font: 'Helvetica' },
      { text: 'github.com/Ninjaz09', color: COLORS.headerSub, font: 'Helvetica' },
      { text: 'Creator of LINEXA & LINXASEC', color: COLORS.headerBlue, font: 'Helvetica-Bold' }
    ];
    const rightTotalH = 26 + rightLines.length * 14;
    const headerH = Math.max(leftTotalH, rightTotalH) + 20;

    // Header Background & Bottom Rule
    doc.rect(0, 0, PAGE_W, headerH).fillColor(COLORS.navy).fill();
    doc.rect(0, headerH, PAGE_W, 3).fillColor(COLORS.accent).fill();

    // Draw Left Column Header Text Using Measured Coordinates
    let hy = 24;
    doc.font('Helvetica-Bold').fontSize(17.5).fillColor(COLORS.white).text(nameText, MARGIN_X, hy, {
      width: leftW,
      lineGap: 1.5
    });
    hy += nameH + 5;
    doc.font('Helvetica').fontSize(9.4).fillColor(COLORS.headerBlue).text(roleSubText, MARGIN_X, hy, {
      width: leftW,
      lineGap: 2
    });
    hy += subH + 6;
    doc.font('Helvetica').fontSize(8.3).fillColor(COLORS.headerSub).text(metaSubText, MARGIN_X, hy, {
      width: leftW,
      lineGap: 1.5
    });

    // Draw Right Column Contact Lines
    let ry = 26;
    for (const item of rightLines) {
      doc.font(item.font).fontSize(8.4).fillColor(item.color).text(item.text, rightX, ry, {
        width: rightW,
        align: 'right'
      });
      ry += 14;
    }

    let curY = headerH + 18;

    // 01. EXECUTIVE PROFILE
    curY = drawSectionHeading('Executive Profile', curY);
    const profileText =
      'Computer Engineering graduate and client-facing Head of the Cybersecurity Department at a Systems Integrator company. Combines executive security advisory across software and hardware defense (EPP, EDR, XDR, Next-Gen Firewalls, VLAN segmentation) with full-stack platform engineering and workflow automation. Creator of multi-organization platforms LINEXA (GRC, Privacy & FAIR financial risk modeling) and LINXASEC (SAST + DAST application security & architecture intelligence) deployable in cloud and on-premises environments. Invited university resource speaker educating engineering cohorts on rising AI risks.';
    const profileH = measure('Helvetica', 8.9, profileText, CONTENT_W, 2.1);
    doc.font('Helvetica').fontSize(8.9).fillColor(COLORS.body).text(profileText, MARGIN_X, curY, {
      width: CONTENT_W,
      lineGap: 2.1
    });
    curY += profileH + 14;

    // 02. CORE CAPABILITIES MATRIX (3 COLUMNS — MEASURED DYNAMICALLY)
    curY = drawSectionHeading('Core Capabilities & Technical Stack', curY);
    const colGap = 10;
    const colW = (CONTENT_W - colGap * 2) / 3;
    const innerPadX = 9;
    const innerW = colW - innerPadX * 2;
    const cols = [
      {
        title: 'Defense & Infrastructure',
        bullets: [
          'EPP, EDR & XDR (CrowdStrike, Bitdefender, SEQRITE, eScan)',
          'Next-Gen Firewalls (NGFW), IPS/IDS',
          'VLAN Segmentation & On-Prem Hardening',
          'SAST + DAST Application Security'
        ]
      },
      {
        title: 'GRC, Privacy & Risk',
        bullets: [
          'ISO/IEC 27001:2022 & NIST CSF 2.0',
          'Philippine DPA (RA 10173), GDPR, HIPAA',
          'FAIR Quantitative Risk (EAL Projections)',
          'Executive Audit Evidence & Remediation'
        ]
      },
      {
        title: 'Build & Automation',
        bullets: [
          'Multi-Org SaaS & On-Prem Platforms',
          'Odoo Multi-Company ERP & Telavi (SIP/API)',
          'BotSailor AI Agent, Messenger & Web Chat',
          'Clinical Healthcare UAT & AWS/Cloudflare'
        ]
      }
    ];

    const boxHeights = cols.map((col) => {
      const titleH = measure('Helvetica-Bold', 8.5, col.title, innerW, 1);
      let itemsH = 0;
      for (const b of col.bullets) {
        itemsH += measure('Helvetica', 7.8, `• ${b}`, innerW, 1.4) + 3;
      }
      return 10 + titleH + 5 + itemsH + 7;
    });
    const maxBoxH = Math.max(...boxHeights);
    const boxTop = curY;

    cols.forEach((col, i) => {
      const bx = MARGIN_X + i * (colW + colGap);
      doc.rect(bx, boxTop, colW, maxBoxH).fillColor(COLORS.tint).fill();
      doc.rect(bx, boxTop, colW, maxBoxH).lineWidth(0.7).strokeColor(COLORS.rule).stroke();

      let iy = boxTop + 10;
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor(COLORS.navy).text(col.title, bx + innerPadX, iy, {
        width: innerW
      });
      iy += measure('Helvetica-Bold', 8.5, col.title, innerW, 1) + 5;

      for (const line of col.bullets) {
        const lineStr = `• ${line}`;
        const lh = measure('Helvetica', 7.8, lineStr, innerW, 1.4);
        doc.font('Helvetica').fontSize(7.8).fillColor(COLORS.body).text(lineStr, bx + innerPadX, iy, {
          width: innerW,
          lineGap: 1.4
        });
        iy += lh + 3;
      }
    });

    curY = boxTop + maxBoxH + 16;

    // 03. PROFESSIONAL EXPERIENCE
    curY = drawSectionHeading('Leadership & Engineering Experience', curY);

    curY = drawRoleBlock(
      'Head of Cybersecurity Department',
      'Systems Integrator Company',
      'Current · Client-Facing',
      [
        [
          'Executive & Client Advisory',
          'Lead client-facing discovery and security strategy briefings across organizations, translating technical risks and regulatory pressure into budget-aligned software and hardware roadmaps.'
        ],
        [
          'Software Defense Architecture',
          'Evaluate, architect, and guide rollouts of EPP, EDR, and XDR platforms (CrowdStrike, Bitdefender, SEQRITE, eScan) to contain ransomware and behavioral threats.'
        ],
        [
          'Hardware & Network Perimeter',
          'Design Next-Gen Firewall (NGFW) policies, IPS/IDS enforcement, server isolation, and VLAN segmentation across multi-branch and on-premises environments.'
        ]
      ],
      curY
    );

    curY = drawRoleBlock(
      'Creator & Principal Architect',
      'LINEXA & LINXASEC by LINEXA',
      'Multi-Org SaaS & On-Prem',
      [
        [
          'LINEXA (GRC, Privacy & FAIR Risk)',
          'Built a multi-organization governance platform unifying ISO/IEC 27001:2022, NIST CSF 2.0, Philippine DPA (RA 10173), GDPR, HIPAA, and FAIR Expected Annual Loss (EAL) 3-year projections.'
        ],
        [
          'LINXASEC (SAST + DAST AppSec)',
          'Engineered an application security platform combining built-in SAST source/taint scanning with active DAST runtime testing, interactive Mind Maps, 35-page executive reports, and copy-ready AI remediation prompts.'
        ]
      ],
      curY
    );

    curY = drawRoleBlock(
      'Systems Integrator, Automation & Security Specialist',
      'Healthcare, ERP & Banking',
      'Cross-Industry Output',
      [
        [
          'Healthcare Privacy & UAT (KlinikaHub)',
          'Executed security validation, role-based access verification, and full clinical, lab, and pharmacy UAT aligned with Philippine Data Privacy Act (RA 10173).'
        ],
        [
          'ERP, Telephony & AI Automation',
          'Evaluated multi-company Odoo + Telavi telephony (SIP, WebSockets, REST API) integration; built BotSailor AI Agents, Messenger chatflows, and webpage chatboxes.'
        ],
        [
          'Banking User Enablement',
          'Authored bank mobile and core banking operational training guides to strengthen user readiness and reduce operational friction.'
        ]
      ],
      curY
    );

    // =====================================================================
    // PAGE 2 — SPEAKING LEADERSHIP, VERIFIED OUTPUTS & CREDENTIALS
    // =====================================================================
    doc.addPage();
    doc.rect(0, 0, PAGE_W, 42).fillColor(COLORS.navy).fill();
    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor(COLORS.white)
      .text('ENGR. LINDEN ANDREI MACARANGCAT  ·  CURRICULUM VITAE', MARGIN_X, 16, { width: 380 })
      .font('Helvetica')
      .fillColor(COLORS.headerSub)
      .text('Page 2 of 2', MARGIN_X, 16, { width: CONTENT_W, align: 'right' });

    curY = 62;

    // 04. SPEAKING & AI SECURITY AWARENESS LEADERSHIP (DYNAMIC CARD HEIGHT)
    curY = drawSectionHeading('Speaking & Security Awareness Leadership', curY);

    const spPadX = 14;
    const spW = CONTENT_W - spPadX * 2;
    const spTitle = 'Invited Resource Speaker — University of Cebu (Lapu-Lapu & Mandaue), College of Engineering';
    const spMeta = 'Seminar: "AI in Action: Transforming Technology Through Intelligent Systems"  |  Nov 14, 2026 (1:00 PM – 4:00 PM)  |  CSS Lab, 9th Floor CBE Building';
    const spBullet1 = 'Key Theme — "Before you build anything, learn to protect everything": Guided engineering students through security-by-design habits amidst rising AI-generated software risks.';
    const spBullet2 = 'Real-World Threat Education: Demonstrated how unprotected data flows, exposed credentials, missing backend authorization, and shadow AI leaks endanger systems.';

    const spTitleH = measure('Helvetica-Bold', 9.8, spTitle, spW, 1.5);
    const spMetaH = measure('Helvetica-Bold', 8.2, spMeta, spW, 1.6);
    const spB1H = measure('Helvetica', 8.6, `• ${spBullet1}`, spW, 1.8);
    const spB2H = measure('Helvetica', 8.6, `• ${spBullet2}`, spW, 1.8);
    const spCardH = 12 + spTitleH + 4 + spMetaH + 8 + spB1H + 4 + spB2H + 12;

    doc.rect(MARGIN_X, curY, CONTENT_W, spCardH).fillColor(COLORS.tint).fill();
    doc.rect(MARGIN_X, curY, 3, spCardH).fillColor(COLORS.crimson).fill();
    doc.rect(MARGIN_X, curY, CONTENT_W, spCardH).lineWidth(0.7).strokeColor(COLORS.rule).stroke();

    let spy = curY + 12;
    doc.font('Helvetica-Bold').fontSize(9.8).fillColor(COLORS.navy).text(spTitle, MARGIN_X + spPadX, spy, {
      width: spW,
      lineGap: 1.5
    });
    spy += spTitleH + 4;
    doc.font('Helvetica-Bold').fontSize(8.2).fillColor(COLORS.accent).text(spMeta, MARGIN_X + spPadX, spy, {
      width: spW,
      lineGap: 1.6
    });
    spy += spMetaH + 8;
    doc.font('Helvetica').fontSize(8.6).fillColor(COLORS.body).text(`• ${spBullet1}`, MARGIN_X + spPadX, spy, {
      width: spW,
      lineGap: 1.8
    });
    spy += spB1H + 4;
    doc.font('Helvetica').fontSize(8.6).fillColor(COLORS.body).text(`• ${spBullet2}`, MARGIN_X + spPadX, spy, {
      width: spW,
      lineGap: 1.8
    });

    curY += spCardH + 18;

    // 05. VERIFIED TECHNICAL OUTPUTS & DELIVERABLES
    curY = drawSectionHeading('Selected Verified Outputs & Deliverables', curY);
    curY = drawBullet(
      'LINXASEC 35-Page Assessment Report (Suspicious Web App Audit)',
      'Executed full SAST + active DAST inspection on a 75-file / 61,725-line web repository, identifying 17 confirmed and 7 probable vulnerabilities (CWE-798 Secrets, CWE-89 SQLi, CWE-347 JWT, CWE-918 SSRF, 15 IDOR/BOLA routes), auditing 20 security controls, and authoring a 5-phase remediation plan.',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY = drawBullet(
      'LINEXA Multi-Org Governance & FAIR Modeling',
      'Live multi-entity dashboard mapping ISO/IEC 27001:2022 clauses -> NIST CSF 2.0 functions -> FAIR stages, computing PHP 24.27M Expected Annual Loss and 3-year cumulative risk exposure projections.',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY = drawBullet(
      'EPP / EDR / XDR & NGFW Enterprise Evaluations',
      'Delivered comparative vendor matrices (CrowdStrike, Bitdefender, SEQRITE, eScan) and perimeter firewall/VLAN containment blueprints for client organizations.',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY += 12;

    // 06. EDUCATION & CERTIFICATIONS
    curY = drawSectionHeading('Education, Certifications & Recognition', curY);
    const eduItems = [
      ['Bachelor of Science in Computer Engineering', 'Academic Engineering Degree  ·  Systems, Hardware & Software Architecture'],
      ['Google Cybersecurity Professional Certificate', 'Foundations, Manage Security Risk, Networks & Network Security, Linux & SQL, Assets/Threats/Vulnerabilities, Detection & Response'],
      ['Google IT Support Professional Certificate', 'Operating Systems, Networking, Infrastructure Administration & Security Troubleshooting'],
      ['Certificate of Appreciation — Resource Speaker', 'University of Cebu – Lapu-Lapu & Mandaue, College of Engineering (Nov 14, 2026)'],
      ['Ongoing Executive Development', 'ISO/IEC 27001 & GRC Implementation Training  ·  CompTIA Security+ Preparation']
    ];

    for (const [title, detail] of eduItems) {
      const th = measure('Helvetica-Bold', 9.1, title, CONTENT_W, 1.2);
      const dh = measure('Helvetica', 8.5, detail, CONTENT_W, 1.4);
      doc.font('Helvetica-Bold').fontSize(9.1).fillColor(COLORS.navy).text(title, MARGIN_X, curY, {
        width: CONTENT_W,
        lineGap: 1.2
      });
      doc.font('Helvetica').fontSize(8.5).fillColor(COLORS.body).text(detail, MARGIN_X, curY + th + 1.5, {
        width: CONTENT_W,
        lineGap: 1.4
      });
      curY += th + 1.5 + dh + 9;
    }

    // Bottom Footnote
    doc
      .moveTo(MARGIN_X, 790)
      .lineTo(PAGE_W - MARGIN_X, 790)
      .lineWidth(0.7)
      .strokeColor(COLORS.rule)
      .stroke();
    doc
      .font('Helvetica')
      .fontSize(7.8)
      .fillColor(COLORS.muted)
      .text(
        'Authorized CV Copy  ·  Engr. Linden Andrei Macarangcat  ·  lindenmacarangcat@gmail.com  ·  +63 939 427 7310',
        MARGIN_X,
        800,
        { width: CONTENT_W, align: 'center' }
      );

    doc.end();
  });
}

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
    const MARGIN_X = 44;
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
      headerSub: '#cbd5e1'
    };

    const drawSectionHeading = (title, y) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .fillColor(COLORS.accent)
        .text(title.toUpperCase(), MARGIN_X, y, { characterSpacing: 0.9 });
      doc
        .moveTo(MARGIN_X, y + 14)
        .lineTo(PAGE_W - MARGIN_X, y + 14)
        .lineWidth(0.9)
        .strokeColor(COLORS.rule)
        .stroke();
      return y + 22;
    };

    const drawBullet = (lead, text, x, y, width) => {
      doc.circle(x + 3, y + 4.5, 1.7).fillColor(COLORS.accent).fill();
      doc
        .font('Helvetica-Bold')
        .fontSize(8.8)
        .fillColor(COLORS.ink)
        .text(`${lead}: `, x + 11, y, { width: width - 11, continued: true, lineGap: 1.5 })
        .font('Helvetica')
        .fillColor(COLORS.body)
        .text(text, { lineGap: 1.5 });
      return doc.y + 4;
    };

    // =====================================================================
    // PAGE 1 — EXECUTIVE PROFILE, CORE STACK & LEADERSHIP EXPERIENCE
    // =====================================================================
    doc.rect(0, 0, PAGE_W, 120).fillColor(COLORS.navy).fill();
    doc.rect(0, 120, PAGE_W, 3).fillColor(COLORS.accent).fill();

    // Header Left: Identity
    doc
      .font('Helvetica-Bold')
      .fontSize(20)
      .fillColor(COLORS.white)
      .text('ENGR. LINDEN ANDREI MACARANGCAT', MARGIN_X, 26, { width: 345 });

    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#93c5fd')
      .text(
        'Head of Cybersecurity Department (Systems Integrator)  ·  Platform Architect  ·  Workflow Automator',
        MARGIN_X,
        54,
        { width: 345, lineGap: 2 }
      );

    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor(COLORS.headerSub)
      .text('B.S. Computer Engineering  ·  Philippines (Open to Remote, Hybrid & Onsite)', MARGIN_X, 86, {
        width: 345
      });

    // Header Right: Direct Contact
    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor(COLORS.white)
      .text('lindenmacarangcat@gmail.com', 392, 30, { width: 159, align: 'right' })
      .fillColor(COLORS.headerSub)
      .text('+63 939 427 7310', 392, 44, { width: 159, align: 'right' })
      .text('linkedin.com/in/linden-andrei', 392, 58, { width: 159, align: 'right' })
      .text('github.com/Ninjaz09', 392, 72, { width: 159, align: 'right' })
      .fillColor('#93c5fd')
      .text('Creator of LINEXA & LINXASEC', 392, 88, { width: 159, align: 'right' });

    let curY = 138;

    // 01. EXECUTIVE SUMMARY
    curY = drawSectionHeading('Executive Profile', curY);
    doc
      .font('Helvetica')
      .fontSize(9.2)
      .fillColor(COLORS.body)
      .text(
        'Computer Engineering graduate and client-facing Head of the Cybersecurity Department at a Systems Integrator company. Bridges executive security advisory across software and hardware defense (EPP, EDR, XDR, Next-Gen Firewalls, VLAN segmentation) with hands-on software engineering and automation. Creator of multi-organization platforms LINEXA (GRC, Privacy & FAIR financial risk modeling) and LINXASEC (SAST + DAST application security & architecture intelligence) deployable in cloud and on-premises environments. Invited university resource speaker educating engineering cohorts on rising AI risks.',
        MARGIN_X,
        curY,
        { width: CONTENT_W, lineGap: 2.3 }
      );
    curY = doc.y + 14;

    // 02. CORE CAPABILITIES MATRIX (3 COLUMNS)
    curY = drawSectionHeading('Core Capabilities & Technical Stack', curY);
    const colGap = 12;
    const colW = (CONTENT_W - colGap * 2) / 3;
    const cols = [
      {
        title: 'Defense & Infrastructure',
        items: 'EPP, EDR & XDR (CrowdStrike, Bitdefender, SEQRITE, eScan)\nNext-Gen Firewalls (NGFW), IPS/IDS\nVLAN Segmentation & On-Prem Hardening\nSAST + DAST Application Security'
      },
      {
        title: 'GRC, Privacy & Risk Modeling',
        items: 'ISO/IEC 27001:2022 & NIST CSF 2.0\nPhilippine DPA (RA 10173), GDPR, HIPAA\nFAIR Quantitative Risk (Expected Annual Loss)\nExecutive Audit Evidence & Gap Remediation'
      },
      {
        title: 'Build, Integration & Automation',
        items: 'Multi-Org Web Platforms (Cloud & On-Prem)\nOdoo Multi-Company ERP & Telavi (SIP/API)\nBotSailor AI Agent, Messenger & Web Chat\nClinical Healthcare UAT & AWS/Cloudflare'
      }
    ];

    const boxTop = curY;
    const boxH = 86;
    cols.forEach((col, i) => {
      const x = MARGIN_X + i * (colW + colGap);
      doc.rect(x, boxTop, colW, boxH).fillColor(COLORS.tint).fill();
      doc.rect(x, boxTop, colW, boxH).lineWidth(0.7).strokeColor(COLORS.rule).stroke();
      doc
        .font('Helvetica-Bold')
        .fontSize(8.6)
        .fillColor(COLORS.navy)
        .text(col.title, x + 10, boxTop + 9, { width: colW - 20 });
      doc
        .font('Helvetica')
        .fontSize(7.9)
        .fillColor(COLORS.body)
        .text(col.items, x + 10, boxTop + 23, { width: colW - 20, lineGap: 2.2 });
    });
    curY = boxTop + boxH + 16;

    // 03. PROFESSIONAL EXPERIENCE
    curY = drawSectionHeading('Leadership & Engineering Experience', curY);

    // Role 1
    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor(COLORS.navy)
      .text('Head of Cybersecurity Department', MARGIN_X, curY, { continued: true })
      .font('Helvetica')
      .fontSize(9.2)
      .fillColor(COLORS.muted)
      .text('  —  Systems Integrator Company');
    doc
      .font('Helvetica-Bold')
      .fontSize(8.2)
      .fillColor(COLORS.accent)
      .text('Current  ·  Client-Facing Leadership', MARGIN_X, curY + 1, { width: CONTENT_W, align: 'right' });
    curY += 16;
    curY = drawBullet(
      'Executive & Client Advisory',
      'Lead client-facing discovery and security strategy briefings across organizations, translating technical vulnerabilities and regulatory pressure into budget-aligned software and hardware roadmaps.',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY = drawBullet(
      'Software Defense Architecture',
      'Evaluate, architect, and guide enterprise rollouts of EPP, EDR, and XDR platforms (CrowdStrike, Bitdefender, SEQRITE, eScan) to contain ransomware and behavioral threats.',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY = drawBullet(
      'Hardware & Network Perimeter',
      'Design Next-Gen Firewall (NGFW) policies, IPS/IDS enforcement, server isolation, and VLAN segmentation across multi-branch and on-premises environments.',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY += 7;

    // Role 2
    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor(COLORS.navy)
      .text('Creator & Principal Architect', MARGIN_X, curY, { continued: true })
      .font('Helvetica')
      .fontSize(9.2)
      .fillColor(COLORS.muted)
      .text('  —  LINEXA & LINXASEC by LINEXA');
    doc
      .font('Helvetica-Bold')
      .fontSize(8.2)
      .fillColor(COLORS.accent)
      .text('Multi-Org SaaS & On-Prem', MARGIN_X, curY + 1, { width: CONTENT_W, align: 'right' });
    curY += 16;
    curY = drawBullet(
      'LINEXA (GRC, Privacy & FAIR Risk)',
      'Built a multi-organization governance platform unifying ISO/IEC 27001:2022, NIST CSF 2.0, Philippine DPA (RA 10173), GDPR, HIPAA, and FAIR Expected Annual Loss (EAL) 3-year projections.',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY = drawBullet(
      'LINXASEC (SAST + DAST AppSec)',
      'Engineered an application security platform combining built-in SAST source/taint scanning with active DAST runtime testing, interactive Mind Maps, 35-page executive reports, and copy-ready AI remediation prompts.',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY += 7;

    // Role 3
    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor(COLORS.navy)
      .text('Systems Integrator, Automation & Security Specialist', MARGIN_X, curY, { continued: true })
      .font('Helvetica')
      .fontSize(9.2)
      .fillColor(COLORS.muted)
      .text('  —  Healthcare, ERP & Banking Delivery');
    doc
      .font('Helvetica-Bold')
      .fontSize(8.2)
      .fillColor(COLORS.accent)
      .text('Cross-Industry Output', MARGIN_X, curY + 1, { width: CONTENT_W, align: 'right' });
    curY += 16;
    curY = drawBullet(
      'Healthcare Privacy & UAT (KlinikaHub)',
      'Executed security validation, role-based access verification, and full clinical/pharmacy/laboratory UAT aligned with Philippine Data Privacy Act (RA 10173).',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY = drawBullet(
      'ERP, Telephony & AI Automation',
      'Evaluated multi-company Odoo + Telavi telephony (SIP, WebSockets, REST API) integration; built BotSailor AI Agents, Messenger chatflows, and embedded webpage chatboxes.',
      MARGIN_X,
      curY,
      CONTENT_W
    );
    curY = drawBullet(
      'Banking User Enablement',
      'Authored bank mobile and core banking operational training guides to reduce human-error friction during user rollout.',
      MARGIN_X,
      curY,
      CONTENT_W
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
      .text('ENGR. LINDEN ANDREI MACARANGCAT  ·  CURRICULUM VITAE', MARGIN_X, 16)
      .font('Helvetica')
      .fillColor(COLORS.headerSub)
      .text('Page 2 of 2', MARGIN_X, 16, { width: CONTENT_W, align: 'right' });

    curY = 64;

    // 04. SPEAKING & AI SECURITY AWARENESS LEADERSHIP
    curY = drawSectionHeading('Speaking & Security Awareness Leadership', curY);
    doc.rect(MARGIN_X, curY, CONTENT_W, 92).fillColor(COLORS.tint).fill();
    doc.rect(MARGIN_X, curY, 3, 92).fillColor(COLORS.crimson).fill();
    doc.rect(MARGIN_X, curY, CONTENT_W, 92).lineWidth(0.7).strokeColor(COLORS.rule).stroke();

    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor(COLORS.navy)
      .text(
        'Invited Resource Speaker — University of Cebu (Lapu-Lapu & Mandaue), College of Engineering',
        MARGIN_X + 14,
        curY + 11,
        { width: CONTENT_W - 28 }
      );
    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor(COLORS.accent)
      .text(
        'Seminar: "AI in Action: Transforming Technology Through Intelligent Systems"  |  Nov 14, 2026 (1:00 PM – 4:00 PM) · CSS Lab, 9th Floor CBE Bldg',
        MARGIN_X + 14,
        curY + 26,
        { width: CONTENT_W - 28 }
      );
    doc
      .font('Helvetica')
      .fontSize(8.8)
      .fillColor(COLORS.body)
      .text(
        '• Key Theme — "Before you build anything, learn to protect everything": Guided engineering students through security-by-design habits amidst the rapid rise of AI-generated software and AI-driven cyber threats.\n• Real-World Risk Education: Demonstrated how unprotected data flows, hardcoded credentials, missing backend authorization, and shadow AI exposure endanger users and future production systems.',
        MARGIN_X + 14,
        curY + 42,
        { width: CONTENT_W - 28, lineGap: 2 }
      );

    curY += 108;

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
    curY += 10;

    // 06. EDUCATION & CERTIFICATIONS
    curY = drawSectionHeading('Education, Certifications & Recognition', curY);
    const eduItems = [
      ['Bachelor of Science in Computer Engineering', 'Academic Engineering Degree  ·  Systems, Hardware & Software Architecture'],
      ['Google Cybersecurity Professional Certificate', 'Foundations, Manage Security Risk, Networks & Network Security, Linux & SQL, Assets/Threats/Vulnerabilities, Detection & Response'],
      ['Google IT Support Professional Certificate', 'Operating Systems, Networking, Infrastructure Administration & Security Troubleshooting'],
      ['Certificate of Appreciation — Resource Speaker', 'University of Cebu – Lapu-Lapu & Mandaue, College of Engineering (Nov 14, 2026)'],
      ['Ongoing Executive Development', 'ISO/IEC 27001 & GRC Implementation Training  ·  CompTIA Security+ Preparation']
    ];

    eduItems.forEach(([title, detail]) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(9.1)
        .fillColor(COLORS.navy)
        .text(title, MARGIN_X, curY);
      doc
        .font('Helvetica')
        .fontSize(8.5)
        .fillColor(COLORS.body)
        .text(detail, MARGIN_X, curY + 12, { width: CONTENT_W });
      curY = doc.y + 8;
    });

    // Bottom Confidentiality / Verification Footnote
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

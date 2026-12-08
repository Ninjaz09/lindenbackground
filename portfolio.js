(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Footer copyright year
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // ======================================================================
    // 1. Scroll Progress Hairline & Header Elevation
    // ======================================================================
    const header = document.getElementById('navbar');
    const scrollProgress = document.getElementById('scroll-progress');
    let scrollTicking = false;

    const updateScrollUI = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;

        if (scrollProgress) {
            scrollProgress.style.transform = `scaleX(${progress})`;
        }

        if (header) {
            header.classList.toggle('is-scrolled', scrollTop > 24);
        }

        scrollTicking = false;
    };

    window.addEventListener(
        'scroll',
        () => {
            if (!scrollTicking) {
                window.requestAnimationFrame(updateScrollUI);
                scrollTicking = true;
            }
        },
        { passive: true }
    );
    updateScrollUI();

    // ======================================================================
    // 2. Mobile Navigation Drawer
    // ======================================================================
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');

    const closeMobileDrawer = () => {
        if (!menuToggleBtn || !mobileDrawer) return;
        menuToggleBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
    };

    if (menuToggleBtn && mobileDrawer) {
        menuToggleBtn.addEventListener('click', () => {
            const isExpanded = menuToggleBtn.getAttribute('aria-expanded') === 'true';
            menuToggleBtn.setAttribute('aria-expanded', String(!isExpanded));
            mobileDrawer.hidden = isExpanded;
        });

        mobileDrawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMobileDrawer);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !mobileDrawer.hidden) {
                closeMobileDrawer();
                menuToggleBtn.focus();
            }
        });
    }

    // ======================================================================
    // 3. Active Navigation Section Tracking (Hash Links Only)
    // ======================================================================
    const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
    const hashNavLinks = navLinks.filter((link) => {
        const href = link.getAttribute('href') || '';
        return href.startsWith('#') && href.length > 1;
    });
    const trackedSections = hashNavLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if (trackedSections.length > 0 && 'IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.getAttribute('id');
                        hashNavLinks.forEach((link) => {
                            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
                        });
                    }
                });
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );

        trackedSections.forEach((section) => sectionObserver.observe(section));
    }

    // ======================================================================
    // 4. IntersectionObserver Staggered Reveals & Proof Metric Count-Up
    // ======================================================================
    const revealEls = document.querySelectorAll('.reveal');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
        );

        revealEls.forEach((el, index) => {
            if (!el.style.getPropertyValue('--stagger')) {
                el.style.setProperty('--stagger', String(index % 3));
            }
            revealObserver.observe(el);
        });
    }

    const countEls = document.querySelectorAll('[data-count]');
    const animateCount = (el) => {
        const target = Number(el.dataset.count);
        if (!Number.isFinite(target) || prefersReducedMotion) {
            return;
        }
        const duration = 650;
        const start = performance.now();

        const step = (now) => {
            const elapsed = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            el.textContent = String(Math.round(eased * target));
            if (elapsed < 1) {
                requestAnimationFrame(step);
            }
        };

        requestAnimationFrame(step);
    };

    if (countEls.length > 0 && 'IntersectionObserver' in window && !prefersReducedMotion) {
        const countObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateCount(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.4 }
        );
        countEls.forEach((el) => countObserver.observe(el));
    }

    // ======================================================================
    // 5. Pointer-Tracking Spotlight & Subtle Portrait Tilt
    // ======================================================================
    if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.spotlight-card').forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        });

        const portraitFrame = document.getElementById('hero-portrait-frame');
        if (portraitFrame) {
            portraitFrame.addEventListener('pointermove', (event) => {
                const rect = portraitFrame.getBoundingClientRect();
                const nx = (event.clientX - rect.left) / rect.width - 0.5;
                const ny = (event.clientY - rect.top) / rect.height - 0.5;
                portraitFrame.style.transform = `perspective(900px) rotateX(${(-ny * 4).toFixed(2)}deg) rotateY(${(nx * 4).toFixed(2)}deg)`;
            });

            portraitFrame.addEventListener('pointerleave', () => {
                portraitFrame.style.transform = '';
            });
        }
    }

    // ======================================================================
    // 6. LINEXA & LINXASEC Synchronized Flagship Deep-Dive Explorer
    // ======================================================================
    const SUITE_DATA = {
        linexa: {
            kicker: 'Platform Deep-Dive · LINEXA',
            title: 'Multi-Org Governance, Risk, Compliance & Data Privacy',
            problemTitle: 'Fragmented checklists do not prove security or compliance',
            problemBody:
                'Organizations often manage compliance, privacy, risk assessments, policies, and employee awareness separately. Without multi-org visibility, leaders cannot clearly answer where compliance stands, whether controls work, what risks cost financially, or what to improve next.',
            objectiveTitle: 'Where compliance meets risk intelligence, and information becomes actionable',
            objectiveBody:
                'Built for multi-organization scale and cloud, hybrid, or on-premises deployment, LINEXA unifies ISO/IEC 27001:2022 and NIST CSF 2.0 mapping, RA 10173 / GDPR / HIPAA privacy tracking, FAIR financial exposure modeling, centralized evidence, automated remediation workflows, and real-world threat education.',
            frameworksCaption: 'Core governance, privacy, and quantitative risk frameworks integrated into LINEXA.',
            frameworks: [
                'ISO/IEC 27001:2022',
                'NIST CSF 2.0',
                'Philippine Data Privacy Act of 2012 (RA 10173)',
                'GDPR',
                'HIPAA',
                'FAIR — Factor Analysis of Information Risk'
            ],
            capabilities: [
                {
                    id: 'compliance',
                    num: '01',
                    label: 'Compliance & Framework Management',
                    meta: 'Capability 01 · Control Coverage & Multi-Framework Mapping',
                    title: 'Compliance & Framework Management',
                    desc: 'Manage compliance requirements, assess control implementation, identify gaps, and monitor progress across ISO/IEC 27001:2022, NIST CSF 2.0, and other applicable frameworks with interactive clause-to-function mapping.',
                    heading: 'Framework & Control Operations',
                    points: [
                        'Clause-by-clause ISO/IEC 27001:2022 and NIST CSF 2.0 readiness',
                        'Visual multi-framework node mapping across controls and risk stages',
                        'Control effectiveness tracking (Effective, Partial, Ineffective)',
                        'Real-time program progress snapshots across org and SaaS scopes'
                    ]
                },
                {
                    id: 'privacy',
                    num: '02',
                    label: 'Data Privacy & Regulatory Compliance',
                    meta: 'Capability 02 · Global & Regional Privacy Alignment',
                    title: 'Data Privacy & Regulatory Compliance',
                    desc: 'Manage organizational data protection obligations and privacy governance across domestic and international regulatory regimes in a structured compliance workspace.',
                    heading: 'Supported Regulatory Scope',
                    points: [
                        'Philippine Data Privacy Act of 2012 (RA 10173)',
                        'General Data Protection Regulation (GDPR)',
                        'Health Insurance Portability and Accountability Act (HIPAA)',
                        'Custom privacy obligations, DPIAs, and processing registers'
                    ]
                },
                {
                    id: 'risk',
                    num: '03',
                    label: 'Risk Management',
                    meta: 'Capability 03 · Risk Lifecycle Governance',
                    title: 'Centralized Risk Management',
                    desc: 'Identify, assess, prioritize, treat, and monitor organizational risks through a centralized risk register directly linked to controls, assets, and open remediation actions.',
                    heading: 'Risk Lifecycle Controls',
                    points: [
                        'Structured risk identification and severity classification',
                        'Likelihood, impact, and residual risk scoring',
                        'Risk treatment plans mapped to accountable owners',
                        'Continuous monitoring against defined risk tolerance thresholds'
                    ]
                },
                {
                    id: 'financial',
                    num: '04',
                    label: 'Financial Risk Analysis (FAIR)',
                    meta: 'Capability 04 · Quantitative Exposure Modeling',
                    title: 'FAIR-Based Financial Risk Analysis',
                    desc: 'Translate technical cybersecurity risks into executive financial exposure using Factor Analysis of Information Risk (FAIR)—calculating Expected Annual Loss (EAL), multi-year projections, regulatory exposure, and potential loss avoided.',
                    heading: 'Financial Intelligence Outputs',
                    points: [
                        'Expected Annual Loss (EAL) modeling in local currency (PHP)',
                        '3-year cumulative financial risk projection curves',
                        'DPA / Regulatory penalty vs. operational downtime breakdown',
                        'Portfolio risk tolerance comparison and loss avoided metrics'
                    ],
                    fairMetrics: [
                        { label: 'Expected Annual Loss (EAL)', val: '₱24,265,550', note: 'DPA ₱10.21M · Ops & Downtime ₱14.05M' },
                        { label: '3-Year Cumulative Exposure', val: '₱79.16M', note: 'Year 1 ₱24.27M → Year 3 ₱28.57M' },
                        { label: 'Potential Loss Avoided', val: '₱3.67M', note: 'Tracked against ₱17.50M risk tolerance' }
                    ]
                },
                {
                    id: 'policy',
                    num: '05',
                    label: 'Policy, Evidence & Document Hub',
                    meta: 'Capability 05 · Audit-Ready Repository',
                    title: 'Policy, Evidence & Document Management',
                    desc: 'Centralize information security policies, privacy notices, standard operating procedures, audit records, compliance artifacts, and supporting verification evidence in one structured hub.',
                    heading: 'Centralized Artifacts',
                    points: [
                        'Information security and data privacy policy library',
                        'Control implementation evidence and audit trail attachments',
                        'Versioned governance procedures and review cycles',
                        'Asset inventories linked to compliance requirements'
                    ]
                },
                {
                    id: 'remediation',
                    num: '06',
                    label: 'Recommendations & Remediation Tracking',
                    meta: 'Capability 06 · Corrective Action Workflows',
                    title: 'Recommendations & Remediation Tracking',
                    desc: 'Identify compliance gaps, generate actionable improvement recommendations, organize corrective tasks with due dates, and monitor remediation velocity across teams.',
                    heading: 'Remediation Governance',
                    points: [
                        'Actionable gap-closure recommendations per control',
                        'Task status tracking (On Track, Due Soon, Overdue)',
                        'Clear ownership assignment and remediation deadlines',
                        'Verification steps before marking controls ready'
                    ]
                },
                {
                    id: 'dashboard',
                    num: '07',
                    label: 'Multi-Org GRC Dashboard & Reports',
                    meta: 'Capability 07 · Executive & Entity Visibility',
                    title: 'Multi-Org GRC Dashboard & Reporting',
                    desc: 'Gain instant visibility across multiple companies, client organizations, and in-house SaaS products—tracking overall readiness progress, active risks, open remediation actions, and control effectiveness.',
                    heading: 'Executive Outputs & Reports',
                    points: [
                        'Per-organization and in-house SaaS scope dashboards (e.g., MERP, KlinikaHub)',
                        'Program readiness progress and historical snapshot comparisons',
                        'Control effectiveness distribution across regulatory scopes',
                        'Exportable stakeholder, board, and audit readiness reports'
                    ]
                },
                {
                    id: 'awareness',
                    num: '08',
                    label: 'Cybersecurity Awareness & Education',
                    meta: 'Capability 08 · Threat Education Hub',
                    title: 'Cybersecurity Awareness & Threat Education',
                    desc: 'Strengthen organizational resilience by giving teams structured access to documented real-world cyberattacks, incident breakdowns, and practical defensive guidance.',
                    heading: 'Human-Layer Readiness',
                    points: [
                        'Documented real-world cyberattacks and incident case studies',
                        'Common attacker techniques and social engineering indicators',
                        'Practical hygiene habits for technical and non-technical staff',
                        'Continuous security culture reinforcement'
                    ]
                },
                {
                    id: 'access',
                    num: '09',
                    label: 'Multi-Org Access & On-Prem Deployment',
                    meta: 'Capability 09 · Multi-Tenant & Flexible Infrastructure',
                    title: 'Multi-Org Governance & Deployment Flexibility',
                    desc: 'Manage multiple organizations, subsidiaries, and user roles with strict tenant isolation—deployable as cloud SaaS, private VPC, or on-premises inside restricted enterprise networks.',
                    heading: 'Multi-Org & Deployment Controls',
                    points: [
                        'Multi-organization tenant isolation and scoped entity switching',
                        'Cloud SaaS, hybrid, or air-gapped/on-premises deployment ready',
                        'Role-based permissions and least-privilege administrative controls',
                        'Segregation across client workspaces and internal SaaS environments'
                    ]
                }
            ]
        },
        linxasec: {
            kicker: 'Platform Deep-Dive · LINXASEC by LINEXA',
            title: 'Multi-Org SAST + DAST Application Security & Code Intelligence',
            problemTitle: 'Working applications can still be architecturally insecure',
            problemBody:
                'With AI-assisted development, teams build and deploy faster than ever—yet an app may pass basic functional tests while failing to revoke deleted accounts, exposing APIs without authorization checks, or failing live runtime probes. Detecting these gaps requires pairing deep static source analysis (SAST) with active runtime testing (DAST).',
            objectiveTitle: 'Static depth meets live runtime validation.',
            objectiveBody:
                'Engineered for multi-organization teams and available for cloud or on-premises deployment, LINXASEC combines built-in SAST repository scanning and active DAST runtime testing into interactive security mind maps, missing-control diagnostics, executive reports, and copy-ready AI remediation prompts.',
            frameworksCaption: 'Security standards and weakness taxonomies applied dynamically to LINXASEC SAST & DAST findings.',
            frameworks: [
                'OWASP Top 10',
                'OWASP API Security Top 10',
                'OWASP ASVS',
                'MITRE ATT&CK',
                'Common Weakness Enumeration (CWE)',
                'NIST Cybersecurity Framework',
                'NIST SSDF'
            ],
            capabilities: [
                {
                    id: 'scanning',
                    num: '01',
                    label: 'Built-In SAST Code Scanning',
                    meta: 'Capability 01 · Static Application Security Testing (SAST)',
                    title: 'Built-In SAST & Multi-Org Repository Scanning',
                    desc: 'Connect repositories across multiple organizations—via cloud GitHub integration or on-premises deployments—to run deep AST taint analysis and inspect source code, dependencies, configurations, and secrets for injection flaws and auth weaknesses.',
                    heading: 'SAST Inspection Areas & Outputs',
                    points: [
                        'Multi-organization repository and project isolation',
                        'Cloud SaaS or on-premises deployment for sensitive private codebases',
                        'AST taint tracking for SQLi, SSRF, exposed secrets & misconfigurations',
                        'Authentication weaknesses and vulnerable dependency flags'
                    ]
                },
                {
                    id: 'dast',
                    num: '02',
                    label: 'Active DAST Runtime Testing',
                    meta: 'Capability 02 · Dynamic Application Security Testing (DAST)',
                    title: 'Live DAST Runtime Probing & Endpoint Verification',
                    desc: 'Actively test running web applications and live APIs like an attacker would—verifying whether unverified JWTs, broken object-level authorization (IDOR/BOLA), injection payloads, CSRF gaps, and missing security headers are actually exploitable at runtime.',
                    heading: 'DAST Runtime Validation',
                    points: [
                        'Live HTTP/API fuzzing & payload probing against running targets',
                        'Runtime verification of IDOR / BOLA & broken access boundaries',
                        'JWT tampering, session fixation & auth bypass validation',
                        'Confirms whether SAST code issues are exposed in production paths'
                    ]
                },
                {
                    id: 'architecture',
                    num: '03',
                    label: 'Architecture & Flow Analysis',
                    meta: 'Capability 03 · End-to-End Flow Tracing',
                    title: 'Security Architecture & Application Flow Analysis',
                    desc: 'Analyze how application components interact and how data moves across full-stack systems. Trace critical workflows such as user registration, login, authentication, authorization, session management, API requests, and account deletion.',
                    heading: 'Traced Critical Workflows',
                    points: [
                        'User registration, login, and credential verification paths',
                        'Authorization boundaries and role-based access enforcement',
                        'Session lifecycle, token handling, and account deletion revocation',
                        'Frontend-to-API-to-database data movement and trust boundaries'
                    ]
                },
                {
                    id: 'controls',
                    num: '04',
                    label: 'Missing Security Control Detection',
                    meta: 'Capability 04 · Architectural Gap Detection',
                    title: 'Missing Security Control Detection',
                    desc: 'Not every security weakness comes from vulnerable code—many stem from protections that were never implemented or were misconfigured. LINXASEC explains why missing controls matter, the risks of their absence, and what needs to be implemented.',
                    heading: 'Detected Control Gaps',
                    points: [
                        'Missing backend authorization checks',
                        'Weak authentication and account management',
                        'Inadequate session and token revocation',
                        'Insufficient API protection & rate controls',
                        'Missing input validation & sanitization',
                        'Insecure data handling & weak user permissions'
                    ]
                },
                {
                    id: 'mindmap',
                    num: '05',
                    label: 'Interactive Security Mind Map',
                    meta: 'Capability 05 · Interactive Graph Intelligence',
                    title: 'Interactive Application Security Mind Map',
                    desc: 'Visualize the application’s architecture through an interactive mind map connecting files, components, functions, APIs, databases, and security controls. Explore relationships, trace flows, and jump directly from findings to source code locations.',
                    heading: 'Mind Map Navigation',
                    points: [
                        'Interactive tree connecting repos, routes, functions, and auth contexts',
                        'Color-coded security states: Verified, Weak, Missing Control, Vulnerable',
                        'Connected relationship inspection across server modules and client views',
                        'Direct file-and-line navigation from architectural findings'
                    ]
                },
                {
                    id: 'remediation',
                    num: '06',
                    label: 'AI Risk Analysis & Remediation',
                    meta: 'Capability 06 · Prioritized Risk Intelligence',
                    title: 'AI-Powered Risk Analysis & Remediation',
                    desc: 'Use AI-assisted analysis to understand technical findings, evaluate real-world impact, prioritize risks, and generate actionable remediation instructions containing affected files, implementation requirements, suggested code changes, and validation test cases.',
                    heading: 'Remediation Package Contents',
                    points: [
                        'Impact assessment and risk prioritization by exploitability',
                        'Exact affected file paths and line-level code context',
                        'Implementation requirements and suggested secure code changes',
                        'Targeted validation test cases to verify the fix'
                    ]
                },
                {
                    id: 'reports',
                    num: '07',
                    label: 'Executive-Ready Security Reports',
                    meta: 'Capability 07 · Stakeholder Deliverables',
                    title: 'Executive-Ready Security Reports',
                    desc: 'Transform technical SAST and DAST scan results into professionally written security assessment reports that management, developers, and stakeholders can immediately understand and act upon.',
                    heading: 'Included Report Sections',
                    points: [
                        'Executive Summary & Application Architecture Overview',
                        'SAST + DAST Security Findings & Gap Analysis',
                        'Risk Prioritization Matrix & Recommended Remediation Roadmap',
                        'Technical Evidence, CWE/OWASP Mappings & Validation Results'
                    ]
                },
                {
                    id: 'prompts',
                    num: '08',
                    label: 'AI-Ready Remediation Prompts',
                    meta: 'Capability 08 · Developer AI Bridge',
                    title: 'AI-Ready Remediation Prompts',
                    desc: 'Turn security findings into structured, ready-to-use prompts that developers can copy directly into Google AI Studio and other AI coding assistants—bridging the gap between identifying vulnerabilities and implementing secure fixes.',
                    heading: 'Prompt Structure',
                    points: [
                        'Full application and architectural context for the AI assistant',
                        'Identified vulnerabilities, CWE context, and affected file paths',
                        'Explicit security implementation requirements & constraints',
                        'Verification and regression testing instructions'
                    ],
                    promptSample: `[LINXASEC REMEDIATION PROMPT — CWE-287 / OWASP ASVS]
Target File: server.ts (Line 60) · Flow: Registration & User Lookup
Issue: LIFE-01 — Registration uniqueness, case normalization & server validation

Context:
- Route invokes getOrCreateUser() without normalizing email casing or enforcing
  server-side uniqueness constraints prior to session issuance.

Required Changes:
1. Normalize email identifiers (trim + lowercase) before lookup and persistence.
2. Enforce server-side uniqueness and reject conflicting identity states.
3. Add validation tests verifying duplicate-case registration is blocked.`
                }
            ]
        }
    };

    let activePlatform = 'linexa';
    let activeCapId = SUITE_DATA.linexa.capabilities[0].id;

    const deepdiveKicker = document.getElementById('deepdive-kicker');
    const deepdiveTitle = document.getElementById('deepdive-title');
    const thesisProblemTitle = document.getElementById('thesis-problem-title');
    const thesisProblemBody = document.getElementById('thesis-problem-body');
    const thesisObjectiveTitle = document.getElementById('thesis-objective-title');
    const thesisObjectiveBody = document.getElementById('thesis-objective-body');
    const explorerRail = document.getElementById('explorer-rail');
    const explorerStage = document.getElementById('explorer-stage');
    const stageMeta = document.getElementById('cap-stage-meta');
    const stageTitle = document.getElementById('cap-stage-title');
    const stageDesc = document.getElementById('cap-stage-desc');
    const stageHeading = document.getElementById('cap-stage-list-heading');
    const stagePoints = document.getElementById('cap-stage-points');
    const artifactBox = document.getElementById('cap-artifact-box');
    const artifactLabel = document.getElementById('cap-artifact-label');
    const artifactBody = document.getElementById('cap-artifact-body');
    const copyPromptBtn = document.getElementById('copy-prompt-btn');
    const frameworksCaption = document.getElementById('frameworks-caption');
    const frameworksGrid = document.getElementById('frameworks-grid');

    const renderCapabilityDetail = (cap) => {
        if (!cap || !explorerStage) return;

        stageMeta.textContent = cap.meta;
        stageTitle.textContent = cap.title;
        stageDesc.textContent = cap.desc;
        stageHeading.textContent = cap.heading;

        stagePoints.innerHTML = '';
        cap.points.forEach((item) => {
            const li = document.createElement('li');
            li.textContent = item;
            stagePoints.appendChild(li);
        });

        if (cap.promptSample && artifactBox && artifactBody && artifactLabel) {
            artifactBox.hidden = false;
            artifactLabel.textContent = 'Structured Remediation Prompt Output (Google AI Studio Ready)';
            if (copyPromptBtn) {
                copyPromptBtn.hidden = false;
                copyPromptBtn.dataset.promptText = cap.promptSample;
            }
            const pre = document.createElement('pre');
            pre.className = 'prompt-code';
            pre.textContent = cap.promptSample;
            artifactBody.innerHTML = '';
            artifactBody.appendChild(pre);
        } else if (cap.fairMetrics && artifactBox && artifactBody && artifactLabel) {
            artifactBox.hidden = false;
            artifactLabel.textContent = 'Sample FAIR Financial Risk Snapshot (from LINEXA Dashboard)';
            if (copyPromptBtn) copyPromptBtn.hidden = true;

            const grid = document.createElement('div');
            grid.className = 'fair-metrics-grid';
            cap.fairMetrics.forEach((m) => {
                const cell = document.createElement('div');
                cell.className = 'fair-metric-cell';

                const lbl = document.createElement('span');
                lbl.className = 'fair-metric-label';
                lbl.textContent = m.label;

                const val = document.createElement('span');
                val.className = 'fair-metric-val tabular-nums';
                val.textContent = m.val;

                const note = document.createElement('span');
                note.className = 'fair-metric-note';
                note.textContent = m.note;

                cell.append(lbl, val, note);
                grid.appendChild(cell);
            });
            artifactBody.innerHTML = '';
            artifactBody.appendChild(grid);
        } else if (artifactBox) {
            artifactBox.hidden = true;
            if (copyPromptBtn) copyPromptBtn.hidden = true;
            if (artifactBody) artifactBody.innerHTML = '';
        }

        explorerStage.classList.remove('is-switching');
        void explorerStage.offsetWidth;
        explorerStage.classList.add('is-switching');
    };

    const renderPlatformDeepDive = (platformKey) => {
        const suite = SUITE_DATA[platformKey];
        if (!suite) return;
        activePlatform = platformKey;
        activeCapId = suite.capabilities[0].id;

        // Highlight active preview card & selector buttons
        document.querySelectorAll('[data-suite-card]').forEach((card) => {
            card.classList.toggle('is-selected', card.dataset.suiteCard === platformKey);
        });

        document.querySelectorAll('[data-platform-select]').forEach((btn) => {
            const isMatch = btn.dataset.platformSelect === platformKey;
            if (btn.classList.contains('filter-btn') || btn.classList.contains('suite-focus-btn')) {
                btn.classList.toggle('is-active', isMatch);
            }
            if (btn.getAttribute('role') === 'tab') {
                btn.setAttribute('aria-selected', String(isMatch));
            }
        });

        if (deepdiveKicker) deepdiveKicker.textContent = suite.kicker;
        if (deepdiveTitle) deepdiveTitle.textContent = suite.title;
        if (thesisProblemTitle) thesisProblemTitle.textContent = suite.problemTitle;
        if (thesisProblemBody) thesisProblemBody.textContent = suite.problemBody;
        if (thesisObjectiveTitle) thesisObjectiveTitle.textContent = suite.objectiveTitle;
        if (thesisObjectiveBody) thesisObjectiveBody.textContent = suite.objectiveBody;
        if (frameworksCaption) frameworksCaption.textContent = suite.frameworksCaption;

        // Render Capability Rail
        if (explorerRail) {
            explorerRail.innerHTML = '';
            suite.capabilities.forEach((cap, idx) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `explorer-tab${idx === 0 ? ' is-active' : ''}`;
                btn.setAttribute('role', 'tab');
                btn.setAttribute('aria-selected', String(idx === 0));
                btn.dataset.capId = cap.id;

                const numSpan = document.createElement('span');
                numSpan.className = 'tab-num tabular-nums';
                numSpan.textContent = cap.num;

                const labelSpan = document.createElement('span');
                labelSpan.className = 'tab-label';
                labelSpan.textContent = cap.label;

                btn.append(numSpan, labelSpan);
                btn.addEventListener('click', () => {
                    activeCapId = cap.id;
                    explorerRail.querySelectorAll('.explorer-tab').forEach((t) => {
                        const active = t === btn;
                        t.classList.toggle('is-active', active);
                        t.setAttribute('aria-selected', String(active));
                    });
                    renderCapabilityDetail(cap);
                });

                explorerRail.appendChild(btn);
            });
        }

        // Render Frameworks Grid
        if (frameworksGrid) {
            frameworksGrid.innerHTML = '';
            suite.frameworks.forEach((fw, idx) => {
                const cell = document.createElement('div');
                cell.className = 'framework-cell';

                const code = document.createElement('span');
                code.className = 'framework-code tabular-nums';
                code.textContent = String(idx + 1).padStart(2, '0');

                const name = document.createElement('span');
                name.className = 'framework-name';
                name.textContent = fw;

                cell.append(code, name);
                frameworksGrid.appendChild(cell);
            });
        }

        renderCapabilityDetail(suite.capabilities[0]);
    };

    document.querySelectorAll('[data-platform-select]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const targetPlatform = trigger.dataset.platformSelect;
            if (!targetPlatform) return;
            renderPlatformDeepDive(targetPlatform);

            if (trigger.classList.contains('suite-focus-btn')) {
                const deepdiveEl = document.querySelector('.suite-deepdive');
                if (deepdiveEl) {
                    deepdiveEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
                }
            }
        });
    });

    if (copyPromptBtn) {
        let promptTimer = null;
        copyPromptBtn.addEventListener('click', async () => {
            const text = copyPromptBtn.dataset.promptText || '';
            try {
                await navigator.clipboard.writeText(text);
                copyPromptBtn.textContent = 'Copied Prompt';
            } catch {
                copyPromptBtn.textContent = 'Ready to Copy';
            }
            window.clearTimeout(promptTimer);
            promptTimer = window.setTimeout(() => {
                copyPromptBtn.textContent = 'Copy Sample Prompt';
            }, 2200);
        });
    }

    // Initialize platform view from ?suite query param or default to LINEXA
    const urlSuiteParam = new URLSearchParams(window.location.search).get('suite');
    const initialPlatform = urlSuiteParam && SUITE_DATA[urlSuiteParam] ? urlSuiteParam : 'linexa';
    renderPlatformDeepDive(initialPlatform);

    // ======================================================================
    // 7. Fullscreen Lightbox for LINEXA & LINXASEC Captures
    // ======================================================================
    const LIGHTBOX_MEDIA = {
        linexa: {
            kicker: 'LINEXA',
            title: 'Multi-Org Governance, Risk, Privacy & FAIR Financial Risk Dashboard',
            src: '/assets/aistudio/Lynexa_12f44137.png',
            alt: 'Full resolution capture of LINEXA multi-org GRC Dashboard',
            showPlatformTabs: true
        },
        linxasec: {
            kicker: 'LINXASEC by LINEXA',
            title: 'Multi-Org Application Mind Map & Code Security Context',
            src: '/assets/aistudio/image_83ce137d.png',
            alt: 'Full resolution capture of LINXASEC Application Mind Map interface',
            showPlatformTabs: true
        },
        'uc-seminar': {
            kicker: 'Invited University Resource Speaker',
            title: 'University of Cebu College of Engineering — Security Awareness Amid Rising AI Risks',
            src: '/assets/aistudio/viber_image_2026-11-25_18-46-57-856_424985c1.jpg',
            alt: 'Engr. Linden Andrei Macarangcat conducting an AI Risk Security Awareness session at University of Cebu',
            showPlatformTabs: false
        },
        'uc-certificate': {
            kicker: 'University Recognition · Nov 14, 2026',
            title: 'Certificate of Appreciation — Engr. Linden Andrei Macarangcat (Resource Speaker)',
            src: '/assets/aistudio/viber_image_2026-11-25_18-46-57-954_1c5ce65c.jpg',
            alt: 'Certificate of Appreciation from University of Cebu Lapu-Lapu and Mandaue College of Engineering',
            showPlatformTabs: false
        }
    };

    const imageLightbox = document.getElementById('image-lightbox');
    const lightboxKicker = document.getElementById('lightbox-kicker');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTabBar = imageLightbox ? imageLightbox.querySelector('.filter-bar') : null;
    const openSuiteLightboxBtn = document.getElementById('open-suite-lightbox');
    let currentLightboxKey = 'linexa';

    const setLightboxView = (key) => {
        const safeKey = LIGHTBOX_MEDIA[key] ? key : 'linexa';
        currentLightboxKey = safeKey;
        const media = LIGHTBOX_MEDIA[safeKey];
        if (lightboxKicker) lightboxKicker.textContent = media.kicker;
        if (lightboxTitle) lightboxTitle.textContent = media.title;
        if (lightboxImg) {
            lightboxImg.src = media.src;
            lightboxImg.alt = media.alt;
        }
        if (lightboxTabBar) {
            lightboxTabBar.hidden = !media.showPlatformTabs;
        }
        document.querySelectorAll('[data-lightbox-switch]').forEach((btn) => {
            const active = btn.dataset.lightboxSwitch === safeKey;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-selected', String(active));
        });
    };

    const openLightboxFor = (key) => {
        setLightboxView(key);
        if (imageLightbox && typeof imageLightbox.showModal === 'function') {
            imageLightbox.showModal();
        }
    };

    if (openSuiteLightboxBtn) {
        openSuiteLightboxBtn.addEventListener('click', () => openLightboxFor(activePlatform));
    }

    document.querySelectorAll('[data-lightbox-open]').forEach((trigger) => {
        trigger.addEventListener('click', () => openLightboxFor(trigger.dataset.lightboxOpen));
    });

    document.querySelectorAll('[data-lightbox-switch]').forEach((btn) => {
        btn.addEventListener('click', () => setLightboxView(btn.dataset.lightboxSwitch));
    });

    if (imageLightbox) {
        imageLightbox.querySelectorAll('[data-lightbox-close]').forEach((btn) => {
            btn.addEventListener('click', () => imageLightbox.close());
        });

        imageLightbox.addEventListener('click', (event) => {
            if (event.target === imageLightbox) {
                imageLightbox.close();
            }
        });

        imageLightbox.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                setLightboxView(currentLightboxKey === 'linexa' ? 'linxasec' : 'linexa');
            }
        });
    }

    // ======================================================================
    // 8. Interactive Expertise Domain Filter Tabs
    // ======================================================================
    const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
    const expertiseCards = document.querySelectorAll('.expertise-card');

    skillFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.skillFilter;

            skillFilterBtns.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-selected', String(active));
            });

            expertiseCards.forEach((card) => {
                const matches = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('is-hidden', !matches);
                if (matches) {
                    card.classList.add('is-visible');
                    card.classList.remove('is-filtering-in');
                    void card.offsetWidth;
                    card.classList.add('is-filtering-in');
                }
            });
        });
    });

    // ======================================================================
    // 8B. Solutions Page: Software/Hardware Filter & Client Scenario Matcher
    // ======================================================================
    const stackFilterBtns = document.querySelectorAll('[data-stack-filter]');
    const stackCards = document.querySelectorAll('.stack-card');

    stackFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.stackFilter;

            stackFilterBtns.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-selected', String(active));
            });

            stackCards.forEach((card) => {
                const matches = filter === 'all' || card.dataset.stackCategory === filter;
                card.classList.toggle('is-hidden', !matches);
                if (matches) {
                    card.classList.add('is-visible');
                    card.classList.remove('is-filtering-in');
                    void card.offsetWidth;
                    card.classList.add('is-filtering-in');
                }
            });
        });
    });

    const ADVISOR_SCENARIOS = [
        {
            id: 'ransomware',
            num: '01',
            label: 'Ransomware & Endpoint Defense',
            meta: 'Scenario 01 · Endpoint Hardening & Rapid Containment',
            title: 'Protect Endpoints & Stop Lateral Ransomware Spread',
            desc: 'Designed for organizations moving beyond legacy antivirus to proactive behavioral detection, host isolation, and clean network containment across offices and remote staff.',
            software: 'EPP + EDR (CrowdStrike, Bitdefender, SEQRITE, or eScan) with hardened USB/device and ransomware policies.',
            hardware: 'Next-Gen Firewall (NGFW) IPS profiles + VLAN segmentation isolating critical servers and backups.',
            governance: 'LINEXA control tracking + Incident response playbooks & staff phishing awareness.',
            output: 'Endpoint policy baseline, EDR triage playbook, and segmented network containment architecture.'
        },
        {
            id: 'perimeter',
            num: '02',
            label: 'Branch Firewall & Perimeter Modernization',
            meta: 'Scenario 02 · Hardware Perimeter & Cross-Layer Visibility',
            title: 'Eliminate Flat Networks & Blind Spots Across Sites',
            desc: 'Ideal for growing multi-branch companies needing reliable Next-Gen Firewall throughput, secure site-to-site VPN/SD-WAN, and unified alert correlation.',
            software: 'XDR telemetry correlating firewall events with endpoint and identity signals.',
            hardware: 'Sized Next-Gen Firewalls (HA pair or branch UTM), managed switches, and guest/corporate VLAN separation.',
            governance: 'Centralized firewall rule governance and network posture evidence inside LINEXA.',
            output: 'Hardened NGFW deployment blueprint, branch connectivity plan, and unified XDR visibility.'
        },
        {
            id: 'healthcare',
            num: '03',
            label: 'Healthcare & Regulated Data Privacy',
            meta: 'Scenario 03 · Clinical Continuity & Regulatory Compliance',
            title: 'Safeguard Patient Records & Clinical Operations',
            desc: 'Built for clinics, diagnostics centers, and healthcare SaaS teams balancing strict patient privacy (RA 10173, HIPAA) with fast clinical availability.',
            software: 'Role-segmented clinical app validation, EPP/EDR on clinic terminals, and encrypted access.',
            hardware: 'Clinic perimeter firewalls separating diagnostic/lab equipment, guest Wi-Fi, and EHR servers.',
            governance: 'LINEXA multi-org privacy & compliance tracking (RA 10173, HIPAA, ISO 27001) + FAIR financial risk exposure.',
            output: 'DPA/HIPAA readiness roadmap, clinical UAT security report, and hardened clinic network layout.'
        },
        {
            id: 'appsec',
            num: '04',
            label: 'AI-Built Apps & Internal SaaS Hardening',
            meta: 'Scenario 04 · Full-Stack Code & Architecture Security',
            title: 'Verify Security Controls Before Shipping Fast Software',
            desc: 'Tailored for engineering and SaaS teams shipping rapidly with AI coding tools who need architectural verification beyond basic syntax linting.',
            software: 'LINXASEC built-in SAST + active DAST probing, Mind Map scanning, missing control detection, and WAF/API protection.',
            hardware: 'On-premises or private VPC deployment isolating proprietary repositories and internal build runners.',
            governance: 'OWASP Top 10, API Top 10, ASVS, MITRE ATT&CK & NIST SSDF alignment.',
            output: 'SAST + DAST security mind map, 35-page assessment report, and copy-ready AI remediation prompts.'
        },
        {
            id: 'turnkey',
            num: '05',
            label: 'Full Systems Integrator Turnkey Program',
            meta: 'Scenario 05 · End-to-End Software, Hardware & GRC',
            title: 'Unified Security, Automation & Governance Across Organizations',
            desc: 'Complete engagement led directly with executive leadership—combining software defense, hardware infrastructure, workflow automation, and multi-org governance.',
            software: 'EPP + EDR + XDR + LINEXA & LINXASEC + BotSailor AI / Odoo ERP operational workflows.',
            hardware: 'Next-Gen Firewalls, segmented branch/data-center switches, and on-prem appliance integration.',
            governance: 'Multi-org executive dashboard, FAIR Expected Annual Loss modeling, and quarterly posture reviews.',
            output: 'Turnkey integrated security architecture, operational automation, and audit-ready GRC workspace.'
        }
    ];

    const advisorRail = document.getElementById('advisor-rail');
    const advisorStage = document.getElementById('advisor-stage');
    const advisorMeta = document.getElementById('advisor-meta');
    const advisorTitle = document.getElementById('advisor-title');
    const advisorDesc = document.getElementById('advisor-desc');
    const advisorSoftware = document.getElementById('advisor-software');
    const advisorHardware = document.getElementById('advisor-hardware');
    const advisorGovernance = document.getElementById('advisor-governance');
    const advisorOutput = document.getElementById('advisor-output');

    const renderAdvisorScenario = (scenario) => {
        if (!scenario || !advisorStage) return;
        if (advisorMeta) advisorMeta.textContent = scenario.meta;
        if (advisorTitle) advisorTitle.textContent = scenario.title;
        if (advisorDesc) advisorDesc.textContent = scenario.desc;
        if (advisorSoftware) advisorSoftware.textContent = scenario.software;
        if (advisorHardware) advisorHardware.textContent = scenario.hardware;
        if (advisorGovernance) advisorGovernance.textContent = scenario.governance;
        if (advisorOutput) advisorOutput.textContent = scenario.output;

        advisorStage.classList.remove('is-switching');
        void advisorStage.offsetWidth;
        advisorStage.classList.add('is-switching');
    };

    if (advisorRail && advisorStage) {
        ADVISOR_SCENARIOS.forEach((scenario, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `explorer-tab${idx === 0 ? ' is-active' : ''}`;
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-selected', String(idx === 0));

            const numSpan = document.createElement('span');
            numSpan.className = 'tab-num tabular-nums';
            numSpan.textContent = scenario.num;

            const labelSpan = document.createElement('span');
            labelSpan.className = 'tab-label';
            labelSpan.textContent = scenario.label;

            btn.append(numSpan, labelSpan);
            btn.addEventListener('click', () => {
                advisorRail.querySelectorAll('.explorer-tab').forEach((t) => {
                    const active = t === btn;
                    t.classList.toggle('is-active', active);
                    t.setAttribute('aria-selected', String(active));
                });
                renderAdvisorScenario(scenario);
            });

            advisorRail.appendChild(btn);
        });

        renderAdvisorScenario(ADVISOR_SCENARIOS[0]);
    }

    // ======================================================================
    // 9. Interactive Methodology & Capabilities Tabs
    // ======================================================================
    const methodTabs = document.querySelectorAll('[data-method-tab]');
    const methodPanels = document.querySelectorAll('[data-method-panel]');

    methodTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.methodTab;

            methodTabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle('is-active', active);
                t.setAttribute('aria-selected', String(active));
            });

            methodPanels.forEach((panel) => {
                const isTarget = panel.dataset.methodPanel === target;
                panel.hidden = !isTarget;
                panel.classList.toggle('is-active', isTarget);
            });
        });
    });

    // ======================================================================
    // 10. Project Scope Inspection Modal
    // ======================================================================
    const PROJECT_DETAILS = {
        linexa: {
            meta: 'Multi-Org Platform · Cloud & On-Prem · GRC & FAIR Risk',
            title: 'LINEXA',
            summary:
                'Multi-organization governance, risk, compliance, and data privacy platform built to manage multiple entities, subsidiaries, and in-house SaaS scopes across cloud, hybrid, or on-premises infrastructure.',
            points: [
                'Output: Multi-org workspace supporting isolated client entities and SaaS scopes (e.g., MERP, KlinikaHub).',
                'Output: Automated ISO/IEC 27001:2022 and NIST CSF 2.0 mapping with RA 10173, GDPR, and HIPAA tracking.',
                'Output: Quantitative FAIR Expected Annual Loss (EAL) and 3-year financial risk projection models.',
                'Deployment: Available for managed cloud SaaS, private VPC, or on-premises internal hosting.'
            ]
        },
        linxasec: {
            meta: 'Multi-Org Platform · Cloud & On-Prem · SAST + DAST AppSec',
            title: 'LINXASEC by LINEXA',
            summary:
                'Multi-organization application security platform combining built-in SAST source analysis with live DAST runtime testing to uncover exploitable vulnerabilities, trace full-stack architecture, and deliver remediation artifacts across cloud or on-prem environments.',
            points: [
                'Output: Combined SAST taint analysis + live DAST runtime probing mapped to OWASP Top 10, API Top 10, ASVS, CWE & MITRE ATT&CK.',
                'Output: Interactive Application Security Mind Maps tracing repos, live API routes, auth boundaries, and control gaps.',
                'Output: 35-page executive assessment reports and copy-ready AI remediation prompts for fast developer fixes.',
                'Deployment: Multi-org isolation available for cloud SaaS or on-premises security teams.'
            ]
        },
        klinikahub: {
            meta: 'Healthcare SaaS · Security & UAT Output',
            title: 'KlinikaHub',
            summary:
                'Security validation, data privacy alignment, and end-to-end user acceptance testing for a cloud-hosted clinic management platform handling clinical, pharmacy, laboratory, and billing records.',
            points: [
                'Output: Validated authentication, session lifecycle, and role-based access control boundaries.',
                'Output: Structured UAT verification across scheduling, consultation, lab, pharmacy, and PhilHealth workflows.',
                'Output: Privacy alignment recommendations mapped to Philippine Data Privacy Act (RA 10173).'
            ]
        },
        'odoo-systems': {
            meta: 'ERP · Systems Integration · Business Automation',
            title: 'Odoo Business Systems',
            summary:
                'Multi-company ERP configuration and Odoo Studio evaluation delivering clean contact hygiene, approval routing, and CRM workflow automation.',
            points: [
                'Output: Structured multi-company Odoo configuration and contact governance model.',
                'Output: Automated approval gates and CRM workflow alignment tested for operational reliability.',
                'Output: Maintainability assessment of Odoo Studio customizations vs. standard module integrations.'
            ]
        },
        'odoo-telavi': {
            meta: 'Systems Integration · Telephony · Architecture',
            title: 'Odoo + Telavi Integration Analysis',
            summary:
                'Technical architecture and feasibility specification comparing SIP, WebSockets, and REST APIs for reliable telephony integration with Odoo.',
            points: [
                'Output: Protocol comparison matrix evaluating reliability, latency, and long-term maintenance.',
                'Output: Mapped call-handling events and agent workflow synchronization architecture.',
                'Output: Recommended integration blueprint and practical deployment roadmap.'
            ]
        },
        'endpoint-eval': {
            meta: 'Cybersecurity · EPP · EDR · XDR & Hardware Perimeter',
            title: 'EPP, EDR, XDR & Perimeter Security',
            summary:
                'Client-facing cybersecurity advisory and comparative evaluation uniting software endpoint protection (EPP, EDR, XDR) with Next-Gen Firewall and network hardware architecture.',
            points: [
                'Output: Side-by-side benchmark matrix covering CrowdStrike, Bitdefender, SEQRITE, and eScan across EPP/EDR/XDR depth.',
                'Output: Hardware firewall sizing, IPS/IDS tuning, and VLAN segmentation recommendations for client networks.',
                'Output: Practical rollout and hardening roadmap balancing executive risk reduction with operational continuity.'
            ]
        },
        'healthcare-privacy': {
            meta: 'GRC · Data Privacy · Healthcare Security',
            title: 'Healthcare Security & Privacy',
            summary:
                'Governance, risk, and compliance assessment delivering practical access segmentation, auditability, and regulatory readiness guidance for clinical systems.',
            points: [
                'Output: Role-based access segmentation and audit logging gap assessment.',
                'Output: Compliance checklist aligned to Philippine DPA 2012, HIPAA Security Rule, and HL7 considerations.',
                'Output: Prioritized risk-reduction controls for clinical and administrative workflows.'
            ]
        },
        'social-automation': {
            meta: 'Social Media · Workflow Automation',
            title: 'Social Media & Messenger Automation',
            summary:
                'Automated customer engagement pipelines connecting Facebook Pages, Instagram business accounts, and Messenger into guided conversion workflows.',
            points: [
                'Output: Live BotSailor keyword triggers, FAQ menus, and follow-up action sequences.',
                'Output: Comment-to-DM funnels turning public post inquiries into structured conversations.',
                'Output: Automated lead capture, qualification, and routing to human operators.'
            ]
        },
        'botsailor-ai': {
            meta: 'AI Agent · Chat Automation · Webpage Integration',
            title: 'BotSailor AI Agent & Chatflows',
            summary:
                'Built and deployed AI Agent chatflows and static webpage chatbox integrations that automate FAQ handling, qualify leads, and escalate edge cases cleanly.',
            points: [
                'Output: Conversational AI Agent trained on business context for automated 24/7 FAQ handling.',
                'Output: Embedded static webpage chatbox wired into automated lead capture flows.',
                'Output: Deterministic human handoff rules ensuring seamless escalation for complex inquiries.'
            ]
        }
    };

    const projectDialog = document.getElementById('project-dialog');
    const projectMetaEl = document.getElementById('project-dialog-meta');
    const projectTitleEl = document.getElementById('project-dialog-title');
    const projectSummaryEl = document.getElementById('project-dialog-summary');
    const projectPointsEl = document.getElementById('project-dialog-points');

    document.querySelectorAll('[data-project-open]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.projectOpen;
            const detail = PROJECT_DETAILS[key];
            if (!detail || !projectDialog) return;

            projectMetaEl.textContent = detail.meta;
            projectTitleEl.textContent = detail.title;
            projectSummaryEl.textContent = detail.summary;
            projectPointsEl.innerHTML = '';

            detail.points.forEach((point) => {
                const li = document.createElement('li');
                li.textContent = point;
                projectPointsEl.appendChild(li);
            });

            if (typeof projectDialog.showModal === 'function') {
                projectDialog.showModal();
            }
        });
    });

    if (projectDialog) {
        projectDialog.querySelectorAll('[data-project-close]').forEach((el) => {
            el.addEventListener('click', () => projectDialog.close());
        });

        projectDialog.addEventListener('click', (event) => {
            if (event.target === projectDialog) {
                projectDialog.close();
            }
        });
    }

    // ======================================================================
    // 11. Security Awareness Simulation Modal + Verified Credential Preview
    // ======================================================================
    const awarenessDialog = document.getElementById('awareness-dialog');
    const awarenessDocument = document.getElementById('awareness-document');
    const awarenessVerifiedBtn = document.getElementById('awareness-verified-btn');
    const awarenessStatusNote = document.getElementById('awareness-status-note');
    let pendingPreview = null;

    document.addEventListener('click', (event) => {
        const awarenessTrigger = event.target.closest('.awareness-trigger');
        if (!awarenessTrigger || !awarenessDialog) return;

        event.preventDefault();
        if (awarenessDocument) {
            awarenessDocument.textContent = awarenessTrigger.dataset.document || 'document';
        }

        const previewSrc = awarenessTrigger.dataset.previewSrc || '';
        const previewTitle = awarenessTrigger.dataset.previewTitle || 'Verified Credential';

        if (previewSrc && awarenessVerifiedBtn) {
            pendingPreview = { src: previewSrc, title: previewTitle };
            awarenessVerifiedBtn.hidden = false;
            if (awarenessStatusNote) {
                awarenessStatusNote.textContent = 'Security check pause active. Once verified, you may proceed to preview the credential.';
            }
        } else {
            pendingPreview = null;
            if (awarenessVerifiedBtn) awarenessVerifiedBtn.hidden = true;
            if (awarenessStatusNote) {
                awarenessStatusNote.textContent = 'The sample file remains blocked in this security awareness demonstration.';
            }
        }

        if (typeof awarenessDialog.showModal === 'function') {
            awarenessDialog.showModal();
        }
    });

    if (awarenessVerifiedBtn && awarenessDialog) {
        awarenessVerifiedBtn.addEventListener('click', () => {
            const target = pendingPreview;
            awarenessDialog.close();
            if (!target || !imageLightbox) return;
            if (lightboxKicker) lightboxKicker.textContent = 'Verified Credential';
            if (lightboxTitle) lightboxTitle.textContent = target.title;
            if (lightboxImg) {
                lightboxImg.src = target.src;
                lightboxImg.alt = target.title;
            }
            if (lightboxTabBar) {
                lightboxTabBar.hidden = true;
            }
            document.querySelectorAll('[data-lightbox-switch]').forEach((btn) => {
                btn.classList.remove('is-active');
                btn.setAttribute('aria-selected', 'false');
            });
            if (typeof imageLightbox.showModal === 'function') {
                imageLightbox.showModal();
            }
        });
    }

    if (awarenessDialog) {
        awarenessDialog.querySelectorAll('[data-awareness-close]').forEach((btn) => {
            btn.addEventListener('click', () => awarenessDialog.close());
        });

        awarenessDialog.addEventListener('click', (event) => {
            if (event.target === awarenessDialog) {
                awarenessDialog.close();
            }
        });
    }

    // ======================================================================
    // 12. Executive CV Brief Modal & ATS Summary Copy
    // ======================================================================
    const cvDialog = document.getElementById('cv-dialog');
    const openCvBriefBtn = document.getElementById('open-cv-brief-btn');
    const copyAtsBtn = document.getElementById('copy-ats-btn');
    const cvCopyBtn = document.getElementById('cv-copy-btn');

    const ATS_SUMMARY_TEXT = [
        'Engr. Linden Andrei Macarangcat — Executive Candidate Summary',
        'Current Role: Head of Cybersecurity Department (Systems Integrator Company)',
        'Education: B.S. in Computer Engineering | Certifications: Google Cybersecurity Certificate (6+ modules), Google IT Support',
        'Speaking: Invited Resource Speaker, University of Cebu College of Engineering ("AI in Action" & Rising AI Security Risks, Nov 2026)',
        'Location & Availability: Philippines (Open to Remote, Hybrid, and Onsite)',
        'Contact: lindenmacarangcat@gmail.com | 09394277310 | linkedin.com/in/linden-andrei/',
        '',
        'Core Strengths:',
        '- Client-Facing Security Advisory (Software & Hardware): EPP, EDR, XDR (CrowdStrike, Bitdefender, SEQRITE, eScan), Next-Gen Firewalls (NGFW), IPS/IDS, VLAN network segmentation.',
        '- Platform Builder (Multi-Org, Cloud & On-Prem): Creator of LINEXA (ISO 27001:2022, NIST CSF 2.0, RA 10173, GDPR, HIPAA, FAIR EAL) and LINXASEC (SAST + DAST AppSec, interactive mind maps, live runtime probing, AI remediation prompts).',
        '- Systems Integration & Automation: KlinikaHub healthcare SaaS security & UAT; Odoo ERP & Telavi telephony (SIP/WebSocket/API) analysis; BotSailor AI Agent & Messenger chatflows; Bank mobile & core banking user training.'
    ].join('\n');

    const openCvDialog = () => {
        if (cvDialog && typeof cvDialog.showModal === 'function') {
            cvDialog.showModal();
        }
    };

    if (openCvBriefBtn) {
        openCvBriefBtn.addEventListener('click', openCvDialog);
    }

    document.querySelectorAll('[data-open-cv-brief]').forEach((btn) => {
        btn.addEventListener('click', openCvDialog);
    });

    if (cvDialog) {
        cvDialog.querySelectorAll('[data-cv-close]').forEach((btn) => {
            btn.addEventListener('click', () => cvDialog.close());
        });

        cvDialog.addEventListener('click', (event) => {
            if (event.target === cvDialog) {
                cvDialog.close();
            }
        });
    }

    const wireAtsCopy = (btn) => {
        if (!btn) return;
        let atsTimer = null;
        const defaultLabel = btn.textContent;
        btn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(ATS_SUMMARY_TEXT);
                btn.textContent = 'ATS Summary Copied';
            } catch {
                btn.textContent = 'Summary Ready';
            }
            window.clearTimeout(atsTimer);
            atsTimer = window.setTimeout(() => {
                btn.textContent = defaultLabel;
            }, 2200);
        });
    };

    wireAtsCopy(copyAtsBtn);
    wireAtsCopy(cvCopyBtn);

    // ======================================================================
    // 13. Copy Email Micro-Interaction
    // ======================================================================
    const copyEmailBtn = document.getElementById('copy-email-btn');
    const copyEmailLabel = document.getElementById('copy-email-label');

    if (copyEmailBtn && copyEmailLabel) {
        let resetTimer = null;
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.dataset.email || 'lindenmacarangcat@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                copyEmailLabel.textContent = 'Email Copied';
            } catch {
                copyEmailLabel.textContent = email;
            }
            window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(() => {
                copyEmailLabel.textContent = 'Copy Email Address';
            }, 2200);
        });
    }

    // ======================================================================
    // 14. Direct-to-Gmail Contact Form (/api/contact + Direct Gmail Compose)
    // ======================================================================
    const contactForm = document.getElementById('contact-form');
    const contactStatus = document.getElementById('contact-status');
    const contactSubmitBtn = document.getElementById('contact-submit-btn');
    const contactSubmitLabel = document.getElementById('contact-submit-label');

    if (contactForm && contactStatus) {
        const buildComposePayload = (payload) => {
            const subject = `[Portfolio] ${payload.topic || 'Inquiry'} — ${payload.name}`;
            const body = [
                `Name: ${payload.name}`,
                `Email: ${payload.email}`,
                `Organization: ${payload.organization || 'Not specified'}`,
                `Topic: ${payload.topic || 'Portfolio Inquiry'}`,
                '',
                payload.message
            ].join('\n');

            const gmailWebHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent('lindenmacarangcat@gmail.com')}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            const mailtoHref = `mailto:lindenmacarangcat@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            return { gmailWebHref, mailtoHref };
        };

        const setFormStatus = (type, text, links = null) => {
            contactStatus.hidden = false;
            contactStatus.className = `form-status ${type}`;
            contactStatus.textContent = '';

            const msgNode = document.createElement('p');
            msgNode.style.margin = '0';
            msgNode.textContent = text;
            contactStatus.appendChild(msgNode);

            if (links) {
                const actionsRow = document.createElement('div');
                actionsRow.className = 'form-status-actions';

                const gmailBtn = document.createElement('a');
                gmailBtn.href = links.gmailWebHref;
                gmailBtn.target = '_blank';
                gmailBtn.rel = 'noopener noreferrer';
                gmailBtn.className = 'btn btn-primary btn-sm';
                gmailBtn.textContent = 'Send via Gmail Web';

                const mailtoBtn = document.createElement('a');
                mailtoBtn.href = links.mailtoHref;
                mailtoBtn.className = 'btn btn-ghost btn-sm';
                mailtoBtn.textContent = 'Open Email App';

                actionsRow.appendChild(gmailBtn);
                actionsRow.appendChild(mailtoBtn);
                contactStatus.appendChild(actionsRow);
            }
        };

        contactForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const name = (contactForm.elements.namedItem('name')?.value || '').trim();
            const email = (contactForm.elements.namedItem('email')?.value || '').trim();
            const organization = (contactForm.elements.namedItem('organization')?.value || '').trim();
            const topic = (contactForm.elements.namedItem('topic')?.value || 'Portfolio Inquiry').trim();
            const message = (contactForm.elements.namedItem('message')?.value || '').trim();
            const website = (contactForm.elements.namedItem('website')?.value || '').trim();

            if (name.length < 2 || name.length > 100) {
                setFormStatus('is-error', 'Please enter your full name (2–100 characters).');
                return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setFormStatus('is-error', 'Please enter a valid email address so Linden can reply.');
                return;
            }

            if (message.length < 10 || message.length > 3000) {
                setFormStatus('is-error', 'Please write a message of at least 10 characters.');
                return;
            }

            const payload = { name, email, organization, topic, message, website };
            const composeLinks = buildComposePayload(payload);

            if (contactSubmitBtn) contactSubmitBtn.disabled = true;
            if (contactSubmitLabel) contactSubmitLabel.textContent = 'Sending to Gmail...';
            setFormStatus('is-sending', 'Delivering your message directly to lindenmacarangcat@gmail.com...');

            try {
                const apiRes = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const apiData = await apiRes.json().catch(() => ({}));

                if (apiRes.ok && apiData.ok) {
                    setFormStatus('is-success', 'Sent! Your message was delivered directly to Linden Andrei Macarangcat’s Gmail.');
                    contactForm.reset();
                    return;
                }

                if (apiData.reason === 'smtp_not_configured') {
                    setFormStatus(
                        'is-sending',
                        'Background Gmail SMTP is awaiting GMAIL_APP_PASSWORD in server settings. Send your pre-filled message straight to lindenmacarangcat@gmail.com with one click below:',
                        composeLinks
                    );
                    return;
                }

                setFormStatus(
                    'is-error',
                    apiData.error || `Server relay returned HTTP ${apiRes.status}. Use Gmail Web or your mail app below to send immediately:`,
                    composeLinks
                );
            } catch {
                setFormStatus(
                    'is-error',
                    'Could not reach the server relay. Send your pre-filled message straight to lindenmacarangcat@gmail.com below:',
                    composeLinks
                );
            } finally {
                if (contactSubmitBtn) contactSubmitBtn.disabled = false;
                if (contactSubmitLabel) contactSubmitLabel.textContent = 'Send Directly to Gmail';
            }
        });
    }

    // ======================================================================
    // 15. Separate Platform Modals (LINEXA & LINXASEC) + Real Report Viewer
    // ======================================================================
    const contactTopicSelect = document.getElementById('contact-topic');
    const reportViewerDialog = document.getElementById('report-viewer-dialog');
    const managedDialogs = ['modal-linexa', 'modal-linxasec', 'report-viewer-dialog']
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    document.querySelectorAll('[data-open-dialog]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const targetId = trigger.dataset.openDialog;
            const targetDialog = targetId ? document.getElementById(targetId) : null;
            if (targetDialog && typeof targetDialog.showModal === 'function') {
                targetDialog.showModal();
            }
        });
    });

    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.closeDialog;
            const targetDialog = targetId ? document.getElementById(targetId) : btn.closest('dialog');
            if (targetDialog && targetDialog.open) {
                targetDialog.close();
            }
        });
    });

    managedDialogs.forEach((dialogEl) => {
        dialogEl.addEventListener('click', (event) => {
            if (event.target === dialogEl && dialogEl.open) {
                dialogEl.close();
            }
        });
    });

    document.querySelectorAll('[data-zoom-platform]').forEach((zoomBtn) => {
        zoomBtn.addEventListener('click', () => {
            const key = zoomBtn.dataset.zoomPlatform === 'linxasec' ? 'linxasec' : 'linexa';
            const parentDialog = zoomBtn.closest('dialog');
            if (parentDialog && parentDialog.open) {
                parentDialog.close();
            }
            openLightboxFor(key);
        });
    });

    document.querySelectorAll('[data-inquire-platform]').forEach((inquireBtn) => {
        inquireBtn.addEventListener('click', () => {
            const topicValue = inquireBtn.dataset.inquirePlatform;
            const parentDialog = inquireBtn.closest('dialog');
            if (parentDialog && parentDialog.open) {
                parentDialog.close();
            }
            if (contactTopicSelect && topicValue) {
                contactTopicSelect.value = topicValue;
            }
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            window.setTimeout(() => {
                const nameInput = document.getElementById('contact-name');
                if (nameInput) nameInput.focus();
            }, 420);
        });
    });

    if (reportViewerDialog) {
        document.querySelectorAll('[data-open-report-viewer]').forEach((trigger) => {
            trigger.addEventListener('click', () => {
                const parentDialog = trigger.closest('dialog');
                if (parentDialog && parentDialog.open) {
                    parentDialog.close();
                }
                if (typeof reportViewerDialog.showModal === 'function') {
                    reportViewerDialog.showModal();
                }
            });
        });
    }

    // ======================================================================
    // 16. Password-Protected Executive CV Gate (View First, Download Option)
    // ======================================================================
    const cvDownloadDialog = document.getElementById('cv-download-dialog');
    const cvDownloadForm = document.getElementById('cv-download-form');
    const cvPasswordInput = document.getElementById('cv-password-input');
    const cvPasswordToggle = document.getElementById('cv-password-toggle');
    const cvDownloadSubmit = document.getElementById('cv-download-submit');
    const cvDownloadSubmitLabel = document.getElementById('cv-download-submit-label');
    const cvDownloadStatus = document.getElementById('cv-download-status');
    const cvRequestAccessBtn = document.getElementById('cv-request-access-btn');

    const cvViewerDialog = document.getElementById('cv-viewer-dialog');
    const cvViewerIframe = document.getElementById('cv-viewer-iframe');
    const cvViewerDownloadLink = document.getElementById('cv-viewer-download-link');
    let activeCvBlobUrl = '';

    const releaseCvBlob = () => {
        if (cvViewerIframe) cvViewerIframe.src = 'about:blank';
        if (cvViewerDownloadLink) cvViewerDownloadLink.href = '#';
        if (activeCvBlobUrl) {
            URL.revokeObjectURL(activeCvBlobUrl);
            activeCvBlobUrl = '';
        }
    };

    const setCvDownloadStatus = (variant, message) => {
        if (!cvDownloadStatus) return;
        cvDownloadStatus.hidden = !message;
        cvDownloadStatus.className = `form-status${variant ? ` ${variant}` : ''}`;
        cvDownloadStatus.textContent = message || '';
    };

    const openCvDownloadDialog = () => {
        if (!cvDownloadDialog) return;
        setCvDownloadStatus('', '');
        if (cvPasswordInput) {
            cvPasswordInput.value = '';
            cvPasswordInput.type = 'password';
        }
        if (cvPasswordToggle) {
            cvPasswordToggle.textContent = 'Show';
            cvPasswordToggle.setAttribute('aria-label', 'Show password');
        }
        if (typeof cvDownloadDialog.showModal === 'function') {
            cvDownloadDialog.showModal();
            window.setTimeout(() => cvPasswordInput && cvPasswordInput.focus(), 80);
        }
    };

    document.querySelectorAll('[data-open-cv-download]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const parentDialog = trigger.closest('dialog');
            if (parentDialog && parentDialog.open) {
                parentDialog.close();
            }
            openCvDownloadDialog();
        });
    });

    if (cvDownloadDialog) {
        cvDownloadDialog.addEventListener('click', (event) => {
            if (event.target === cvDownloadDialog && cvDownloadDialog.open) {
                cvDownloadDialog.close();
            }
        });
    }

    if (cvViewerDialog) {
        cvViewerDialog.addEventListener('close', releaseCvBlob);
        cvViewerDialog.addEventListener('click', (event) => {
            if (event.target === cvViewerDialog && cvViewerDialog.open) {
                cvViewerDialog.close();
            }
        });
    }

    if (cvPasswordToggle && cvPasswordInput) {
        cvPasswordToggle.addEventListener('click', () => {
            const revealing = cvPasswordInput.type === 'password';
            cvPasswordInput.type = revealing ? 'text' : 'password';
            cvPasswordToggle.textContent = revealing ? 'Hide' : 'Show';
            cvPasswordToggle.setAttribute('aria-label', revealing ? 'Hide password' : 'Show password');
        });
    }

    if (cvRequestAccessBtn && cvDownloadDialog) {
        cvRequestAccessBtn.addEventListener('click', () => {
            cvDownloadDialog.close();
            if (contactTopicSelect) {
                contactTopicSelect.value = 'Hiring / Recruitment / Leadership';
            }
            const msgBox = document.getElementById('contact-message');
            if (msgBox && !msgBox.value.trim()) {
                msgBox.value = 'Hello Engr. Linden, could I request the password to view and download your PDF Curriculum Vitae?';
            }
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            window.setTimeout(() => {
                const nameInput = document.getElementById('contact-name');
                if (nameInput) nameInput.focus();
            }, 420);
        });
    }

    if (cvDownloadForm) {
        cvDownloadForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const enteredPassword = cvPasswordInput ? cvPasswordInput.value.trim() : '';

            if (!enteredPassword) {
                setCvDownloadStatus('is-error', 'Please enter the CV access password.');
                if (cvPasswordInput) cvPasswordInput.focus();
                return;
            }

            if (cvDownloadSubmit) cvDownloadSubmit.disabled = true;
            if (cvDownloadSubmitLabel) cvDownloadSubmitLabel.textContent = 'Verifying Password...';
            setCvDownloadStatus('is-sending', 'Verifying access password...');

            try {
                const response = await fetch('/api/cv-download', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password: enteredPassword })
                });

                const contentType = response.headers.get('content-type') || '';

                if (!response.ok || !contentType.includes('application/pdf')) {
                    const errData = await response.json().catch(() => ({}));
                    setCvDownloadStatus(
                        'is-error',
                        errData.error || 'Incorrect password. CV access remains locked.'
                    );
                    if (cvPasswordInput) {
                        cvPasswordInput.focus();
                        cvPasswordInput.select();
                    }
                    return;
                }

                const pdfBlob = await response.blob();
                releaseCvBlob();
                activeCvBlobUrl = URL.createObjectURL(pdfBlob);

                if (cvPasswordInput) cvPasswordInput.value = '';
                setCvDownloadStatus('', '');

                if (cvDownloadDialog && cvDownloadDialog.open) {
                    cvDownloadDialog.close();
                }

                if (cvViewerIframe) {
                    cvViewerIframe.src = activeCvBlobUrl;
                }
                if (cvViewerDownloadLink) {
                    cvViewerDownloadLink.href = activeCvBlobUrl;
                }
                if (cvViewerDialog && typeof cvViewerDialog.showModal === 'function') {
                    cvViewerDialog.showModal();
                }
            } catch {
                setCvDownloadStatus(
                    'is-error',
                    'Could not verify CV access right now. Please try again.'
                );
            } finally {
                if (cvDownloadSubmit) cvDownloadSubmit.disabled = false;
                if (cvDownloadSubmitLabel) cvDownloadSubmitLabel.textContent = 'Unlock & View CV';
            }
        });
    }
})();


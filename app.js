/* ==========================================================================
   Zhida Xu — Academic Homepage Client Script
   Loads verified public works from ./data/public_works.json
   Handles EN/中文 i18n, theme persistence, filtering, search, Lightbox & BibTeX.
   ========================================================================== */

(function () {
  'use strict';

  var I18N = {
    en: {
      'page.title': 'Zhida Xu — Computational Genomics & Clinical Trial Evidence',
      'skip': 'Skip to main content',
      'brand.aria': 'Zhida Xu home',
      'brand.name': 'Zhida Xu',
      'nav.aria': 'Primary navigation',
      'nav.research': 'Research',
      'nav.resources': 'Software',
      'nav.figures': 'Figures',
      'nav.works': 'Preprints & Code',
      'nav.methods': 'Methods',
      'nav.credentials': 'Credentials',
      'nav.contact': 'Contact',
      'theme.dark': 'Dark',
      'theme.light': 'Light',
      'theme.to_dark': 'Switch to dark mode',
      'theme.to_light': 'Switch to light mode',
      'lang.switch_aria': 'Switch language to Chinese',
      'hero.kicker': 'Somatic Selection · Computational Genomics · Trial Safety',
      'hero.title': 'Zhida Xu',
      'hero.role': 'M.S. Candidate in Rehabilitation Therapy Technology · School of Biomedical Engineering, Hubei University of Medicine',
      'hero.lead': 'I develop open-source computational pipelines, interactive atlases, and statistical benchmarks across somatic selection in human aging, genome-wide functional evidence calibration, biobank genetics, and randomized clinical trial safety.',
      'hero.btn.atlas': 'Variant–Trait Claim Atlas ↗',
      'hero.btn.cv': 'CV (PDF) ↗',
      'latest.badge': 'New Preprint · Research Square',
      'latest.date': 'Dec 3, 2026 · CC BY 4.0',
      'latest.title': 'Summary HLA allele frequencies reveal the hidden disease composition of diagnostic codes across four biobanks',
      'latest.summary': 'Decomposing 86 classical HLA alleles across 1,677 FinnGen endpoints (519,972 participants) recovers 636 signals in 442 codes (r = 0.93 registers; r = 0.83 non-MHC) and quantifies a 1/6 ankylosing spondylitis signal in seronegative RA across four biobanks.',
      'latest.link.doi': 'Read Preprint (DOI) ↗',
      'latest.link.code': 'Code & Atlas ↗',
      'latest.link.fig': 'Inspect Fig. 1 ⤢',
      'meta.email': 'Email',
      'aside.aria': 'Verified public research footprint',
      'motif.title': 'GENOME-WIDE & TRIAL EVIDENCE CALIBRATION',
      'motif.xaxis': 'PUBLISHED CLAIMS',
      'motif.yaxis': 'CALIBRATED SUPPORT',
      'motif.primary': 'GWAS / CRISPR',
      'motif.secondary': 'TRIAL EXCESS',
      'aside.heading': 'Verified Public Footprint',
      'aside.audit': 'Public-Only Audit',
      'stat.repos': 'Public MIT Repositories',
      'stat.preprints': 'Live Public Preprints',
      'stat.claims': 'Calibrated Variant Claims',
      'stat.labels': 'FDA Label Reactions Modelled',
      'research.kicker': 'Research Agenda',
      'research.title': 'Three Pillars of Open Computational Work',
      'research.intro': 'Every project listed here uses publicly accessible inputs, versioned code, and reproducible analytical archives built for independent verification.',
      'pillar1.title': 'Genomics & Functional Evidence Calibration',
      'pillar1.desc': 'Auditing how well published candidate-variant associations and cancer gene-dependency claims hold up against genome-wide GWAS Catalog, ClinVar, and DepMap CRISPR/RNAi perturbation screens, alongside detecting flanking 129-strain donor DNA directly from knockout mouse RNA-seq reads.',
      'pillar2.title': 'Somatic Selection, Aging & Biobank Genetics',
      'pillar2.desc': 'Quantifying somatic positive selection of chromatin regulators in aging human blood (gnomAD v4.1, MSK-CH dNdScv) alongside genomic SEM, Mendelian randomisation, S-LDSC chromatin heritability, and single-cell mapping across FinnGen and UK Biobank.',
      'pillar3.title': 'Clinical Pharmacology & Randomized Trial Safety',
      'pillar3.desc': 'Building temporally validated hierarchical trial-arm models linking ClinicalTrials.gov adverse event tables to US FDA prescription labels (openFDA, SIDER, ChEMBL) and testing drug-repositioning hypotheses across hundreds of placebo-controlled trials.',
      'pillar3.tag3': '881-RCT meta-analysis',
      'resources.kicker': 'Open Resources & Software',
      'resources.title': 'Reusable Tools & Interactive Atlases',
      'resources.intro': 'Standalone browser applications, command-line workflows, and Python/R libraries released under MIT and CC BY 4.0 licences.',
      'tool1.pill': 'Live Web Atlas',
      'tool1.title': 'Variant–Trait Claim Atlas',
      'tool1.desc': 'Zero-tracking browser tool and Zenodo archive calibrating 201,720 published variant–trait claims from 71,577 PubMed abstracts against NHGRI-EBI GWAS Catalog evidence and 239 ClinVar risk variants, with Python and R clients.',
      'tool1.link.web': 'Open Web Tool ↗',
      'tool2.pill': 'RNA-seq CLI',
      'tool2.desc': 'Calls residual 129-strain donor DNA flanking a targeted gene directly from a knockout mouse study\'s own RNA-seq reads using 4.46M shared SNP sites (plus CBA/J, DBA/2J, BALB/cJ, C3H/HeJ, and private panels) to flag flanking confounding.',
      'tool3.pill': 'Python Package',
      'tool3.desc': 'Installable Python CLI and library plus CC BY 4.0 atlas scoring 13,610 published cancer gene-dependency claims (17,920 statements across 18,530 genes) against DepMap 26Q1 CRISPR (Chronos) and DEMETER2 RNAi screens.',
      'link.github_repo': 'GitHub Repository ↗',
      'btn.copy': 'Copy',
      'btn.copied': 'Copied',
      'toast.copied': 'Copied to clipboard',
      'top.aria': 'Back to top',
      'figures.kicker': 'Visual Evidence · 5 Live Preprints',
      'figures.title': 'Selected Figures from Public Preprints',
      'figures.intro': 'Four featured analytical figures from the five live public preprints (Research Square & medRxiv). Click any figure to inspect full-resolution panel labels and statistics.',
      'figures.zoom': 'Zoom ⤢',
      'figures.fullres': 'Full Resolution ⤢',
      'figures.doi': 'Preprint DOI ↗',
      'fig1.pill': 'Research Square · Fig. 1',
      'fig1.scale': '1,677 Codes · 4 Biobanks',
      'fig1.title': 'HLA decomposition of biobank diagnostic codes',
      'fig1.desc': 'Decomposing 86 classical HLA alleles into seven anchor diseases (r = 0.91 fit; 636 signals across 442 codes in 16 ICD-10 chapters).',
      'fig2.pill': 'medRxiv · Fig. 1',
      'fig2.scale': '>900k GWAS · 210 RCTs',
      'fig2.title': 'Multi-layer musculoskeletal fibrosis study design',
      'fig2.desc': 'Anatomical disorder sites, cross-biobank GWAS scale, palmar-fascia single-cell UMAP, and randomized incretin-trial safety integration.',
      'fig3.pill': 'medRxiv · Fig. 3',
      'fig3.scale': '881 RCTs · ~1.75M Patients',
      'fig3.title': 'Positive-control calibration in 881 randomized trials',
      'fig3.desc': 'Empirical control calibration, molecule-level GLP-1RA forest estimates, and trial follow-up bubble meta-regression testing drug-repositioning claims.',
      'fig4.pill': 'medRxiv · Fig. 2',
      'fig4.scale': '8,994 Predictions · 919 Labels',
      'fig4.title': 'Out-of-time Bayesian validation of FDA label reactions',
      'fig4.desc': 'Log predictive score gains across 9 comparators, 90% interval coverage, and agreement with external statin individual-participant estimates.',
      'works.kicker': 'Verified Public Catalog',
      'works.title': 'Public Preprints & Repositories',
      'works.intro': 'Filter all 12 verified public works (10 GitHub repositories, 4 Zenodo archival DOIs, and 6 live preprints across Research Square, medRxiv & Zenodo).',
      'works.tablist_aria': 'Filter public works by research area',
      'filter.all': 'All',
      'filter.software': 'Software & Open Atlases',
      'filter.genomics': 'Genomics & Disease Genetics',
      'filter.pharmacology': 'Clinical Pharmacology & Safety',
      'works.search_label': 'Search public works',
      'works.search_placeholder': 'Filter by keyword, DOI, dataset…',
      'works.empty': 'No verified public works match the current filter.',
      'works.load_error': 'Unable to load ./data/public_works.json. Serve this directory over HTTP (e.g., python3 -m http.server) or visit https://github.com/zxu69461-creator directly.',
      'work.link.web_tool': 'Live Web Tool ↗',
      'work.link.preprint': 'medRxiv Preprint (DOI) ↗',
      'work.link.preprint_rs': 'Research Square Preprint (DOI) ↗',
      'work.link.preprint_zenodo': 'Zenodo Preprint (DOI) ↗',
      'work.link.repo': 'GitHub Repository ↗',
      'work.link.zenodo': 'Zenodo Archive ↗',
      'work.btn.figure': 'View Figure ⤢',
      'work.btn.bibtex': 'BibTeX',
      'work.btn.hide_bibtex': 'Hide BibTeX',
      'methods.kicker': 'Technical Profile',
      'methods.title': 'Methods & Reproducibility Stack',
      'methods.intro': 'Core computational methods and open-science engineering practices evidenced directly in the public repositories above.',
      'm1.title': 'Somatic & Statistical Genetics',
      'm1.i1': 'Somatic Selection & Clonal Hematopoiesis (gnomAD v4.1 / dNdScv)',
      'm1.i2': 'Genomic SEM, Common-Factor GWAS & Multivariable MR',
      'm1.i3': 'LDSC & Stratified S-LDSC Heritability',
      'm1.i4': 'HLA Fine-Scale & Diagnostic-Code Mapping',
      'm1.i5': 'FinnGen R13, UK Biobank, MSK-CH & GWAS Catalog',
      'm2.title': 'Functional & Single-Cell',
      'm2.i1': 'Raw RNA-seq Allele Calling (HISAT2 / samtools)',
      'm2.i2': 'DepMap CRISPR (Chronos) & DEMETER2 RNAi',
      'm2.i3': 'scDRS, MAGMA & Xenium Spatial Niches',
      'm2.i4': 'kallisto | bustools & limma-voom',
      'm2.i5': 'PubMed / PubTator3 / ClinVar Calibration',
      'm3.title': 'Trial & Safety Modelling',
      'm3.i1': 'Hierarchical Trial-Arm Attributable Fractions',
      'm3.i2': 'Temporal Out-of-Time Prediction Benchmarks',
      'm3.i3': 'ClinicalTrials.gov API v2 Ingestion',
      'm3.i4': 'openFDA, SIDER 4.1 & ChEMBL Linkage',
      'm3.i5': 'Positive/Negative Control Calibration',
      'm4.title': 'Open Engineering',
      'm4.i1': 'Python 3, R, SQL (DuckDB), Bash',
      'm4.i2': 'SHA-256 Checksum & Provenance Manifests',
      'm4.i3': 'Preregistered Decision Tables & pytest',
      'm4.i4': 'GitHub Actions CI & GitHub Pages',
      'm4.i5': 'Zenodo Archival DOIs & MIT / CC BY 4.0',
      'contact.kicker': 'Correspondence & Collaboration',
      'contact.title': 'Contact & Academic Identifiers',
      'contact.intro': 'Open to scientific dialogue on variant-claim calibration, knockout RNA-seq confounding, biobank genetics, clinical trial safety modelling, and prospective international doctoral research.',
      'contact.github_note': 'Public repositories, issue trackers, and open-source tools',
      'contact.orcid_note': 'Persistent researcher identifier (Zhi-da Xu)',
      'contact.linkedin_note': 'Academic profile, education, and professional updates',
      'cred.kicker': 'Training & Verification',
      'cred.title': 'Selected Verified Credentials',
      'cred.intro': 'Selected independently verifiable machine learning, AI governance, and healthcare AI credentials completed alongside graduate research.',
      'cred.verify': 'Verify Credential ↗',
      'cred0.title': 'Human Research: Data or Specimens Only Research',
      'cred0.issuer': 'CITI Program (MIT Affiliates, Record ID 81646910, 9/9 modules, valid to Jan 2030)',
      'cred1.title': 'Introduction to Machine Learning',
      'cred1.issuer': 'LMU Munich / Munich Center for Machine Learning (MCML) & AI Campus',
      'cred2.title': 'Gemini Certified University Student',
      'cred2.issuer': 'Google for Education (Accredible ID: 205513821, valid 3 years)',
      'cred3.title': 'AI Academy: Foundational Knowledge in Healthcare AI',
      'cred3.issuer': 'Stanford University School of Medicine (Continuing Medical Education)',
      'cred4.title': 'AI, Justice, and the Rule of Law',
      'cred4.issuer': 'University of Oxford (Saïd Business School, Blavatnik School, Faculty of Law) & UNESCO',
      'cred7.title': 'AI and Digital Transformation in Government',
      'cred7.issuer': 'University of Oxford (Saïd Business School) & UNESCO (24/24, CPD-certified)',
      'cred5.title': 'Introduction to AI Safety',
      'cred5.issuer': 'Center for AI Safety (all three technical modules completed at 100%)',
      'cred6.title': 'Elements of AI: Introduction to AI',
      'cred6.issuer': 'University of Helsinki & MinnaLearn (plus HPI Data Quality & CS Essentials, 100%)',
      'cred8.title': 'FIFA Diploma in Football Medicine',
      'cred8.issuer': 'FIFA Medical Network (42/42 sports & rehabilitation medicine modules, 420/420 XP)',
      'contact.email_label': 'Academic Email',
      'contact.email_note': 'School of Biomedical Engineering, Hubei University of Medicine',
      'lightbox.close_aria': 'Close figure preview',
      'lightbox.open_doi': 'Open Preprint (DOI) ↗',
      'lightbox.default_label': 'Published Preprint Figure',
      'footer.copy': '© 2026–2027 Zhida Xu · Verified public works only · Zero cookies or analytics.',
      'footer.cv': 'CV (PDF)',
      'footer.plm': 'PLM Frustration Explorer',
      'footer.atlas': 'Variant–Trait Claim Atlas',
      'footer.vault': 'Vault'
    },
    zh: {
      'page.title': '徐志达（Zhida Xu）— 计算基因组学与临床试验循证研究',
      'skip': '跳至正文内容',
      'brand.aria': '徐志达学术主页顶部',
      'brand.name': '徐志达',
      'nav.aria': '主导航栏',
      'nav.research': '研究方向',
      'nav.resources': '开源工具',
      'nav.figures': '代表性图表',
      'nav.works': '预印本与代码',
      'nav.methods': '方法栈',
      'nav.credentials': '资质认证',
      'nav.contact': '联系方式',
      'theme.dark': '深色',
      'theme.light': '浅色',
      'theme.to_dark': '切换至深色模式',
      'theme.to_light': '切换至浅色模式',
      'lang.switch_aria': 'Switch language to English',
      'hero.kicker': '体细胞选择与衰老 · 计算基因组学 · 临床试验安全性',
      'hero.title': '徐志达',
      'hero.role': '康复治疗技术学硕士研究生 · 湖北医药学院生物医学工程学院',
      'hero.lead': '我专注于开发开源计算流程、交互式证据图谱与统计学基准模型，围绕人类衰老中的体细胞选择、全基因组功能证据校准、大型生物样本库遗传学及随机对照临床试验安全性开展可复现定量研究。',
      'hero.btn.atlas': '变异–性状证据图谱 ↗',
      'hero.btn.cv': '学术简历 (PDF) ↗',
      'latest.badge': '最新上线预印本 · Research Square',
      'latest.date': '2026年12月3日 · CC BY 4.0',
      'latest.title': '汇总 HLA 等位基因频率揭示四大生物样本库临床诊断编码的隐藏疾病构成',
      'latest.summary': '基于 1,677 个 FinnGen 终点（519,972 人）的 86 个经典 HLA 等位基因加权非负最小二乘分解，构建涵盖 442 个编码、636 条信号的图谱（与国家登记库 r = 0.93、非 MHC 全基因组 r = 0.83），跨四大生物样本库与三大人群揭示血清阴性 RA 中约 1/6 的强直性脊柱炎信号。',
      'latest.link.doi': '查看预印本 (DOI) ↗',
      'latest.link.code': '代码与图谱 ↗',
      'latest.link.fig': '查看图 1 ⤢',
      'meta.email': '学术邮箱',
      'aside.aria': '已核验公开研究成果概览',
      'motif.title': '全基因组与临床试验证据校准',
      'motif.xaxis': '已发表文献主张',
      'motif.yaxis': '经校准的实证支持度',
      'motif.primary': 'GWAS / CRISPR 基准',
      'motif.secondary': '临床试验超额风险',
      'aside.heading': '已核验公开研究成果',
      'aside.audit': '仅公开内容审计',
      'stat.repos': '公开 MIT 开源代码库',
      'stat.preprints': '已上线公开预印本',
      'stat.claims': '已校准变异–性状主张',
      'stat.labels': '已建模 FDA 药品不良反应',
      'research.kicker': '研究布局',
      'research.title': '三大开源计算研究方向',
      'research.intro': '本页收录的全部项目均基于公开可获取数据、版本化代码及可复现分析归档构建，支持独立第三方核验。',
      'pillar1.title': '基因组学与功能证据校准',
      'pillar1.desc': '系统核查已发表的候选遗传变异关联与肿瘤基因依赖性主张在全基因组 GWAS Catalog、ClinVar 及 DepMap CRISPR/RNAi 扰动筛选中的可重复性；同时开发直接从敲除小鼠 RNA-seq 原始读段检出侧翼 129 品系供体 DNA 混杂的命令行工具。',
      'pillar2.title': '体细胞选择、衰老与生物样本库遗传',
      'pillar2.desc': '基于 gnomAD v4.1 与 MSK-CH（dNdScv）量化衰老血液中发育染色质调控因子的正向体细胞选择，并整合 FinnGen、UK Biobank 与滑膜/肌腱单细胞图谱，运用 Genomic SEM、MR、S-LDSC 与 scDRS/MAGMA 解析复杂疾病遗传结构。',
      'pillar3.title': '临床药理学与随机对照试验安全性',
      'pillar3.desc': '构建经时间外推验证的分层临床试验臂模型，将 ClinicalTrials.gov 不良事件注册表与美国 FDA 处方药说明书（openFDA、SIDER、ChEMBL）系统对接，并在数百项安慰剂对照随机试验中检验药物重定位假设。',
      'pillar3.tag3': '881 项 RCT Meta 分析',
      'resources.kicker': '开源资源与软件',
      'resources.title': '可复用计算工具与交互式图谱',
      'resources.intro': '所有独立浏览器应用、命令行分析流程及 Python/R 工具包均以 MIT 或 CC BY 4.0 开源协议公开发布。',
      'tool1.pill': '在线交互图谱',
      'tool1.title': 'Variant–Trait Claim Atlas<span class="zh-sub">（变异–性状证据图谱）</span>',
      'tool1.desc': '零追踪浏览器交互图谱与 Zenodo 归档库，将 71,577 篇 PubMed 摘要中的 201,720 条已发表变异–性状主张与 NHGRI-EBI GWAS Catalog 全基因组证据及 239 个 ClinVar 风险变异进行校准，并提供 Python 与 R 客户端。',
      'tool1.link.web': '打开在线工具 ↗',
      'tool2.pill': 'RNA-seq 命令行',
      'tool2.desc': '基于 446 万个共享 SNP 位点（同时内置 CBA/J、DBA/2J、BALB/cJ、C3H/HeJ 及品系特有位点面板），直接利用敲除小鼠研究自身的 RNA-seq 读段检测靶基因侧翼残留的 129 品系供体 DNA，识别邻近差异表达混杂。',
      'tool3.pill': 'Python 工具包',
      'tool3.desc': '可安装的 Python 命令行工具与程序接口（附 CC BY 4.0 开放图谱），依据 DepMap 26Q1 CRISPR（Chronos）与 DEMETER2 RNAi 全基因组筛选数据，对 13,610 条已发表肿瘤细胞基因依赖性主张（17,920 条陈述，覆盖 18,530 个基因）进行定量评分。',
      'link.github_repo': 'GitHub 仓库 ↗',
      'btn.copy': '复制',
      'btn.copied': '已复制',
      'toast.copied': '已复制到剪贴板',
      'top.aria': '回到顶部',
      'figures.kicker': '可视化证据 · 5 篇已上线公开预印本',
      'figures.title': '公开预印本代表性图表',
      'figures.intro': '以下精选 4 张核心主图，展示已上线的 5 篇公开预印本（Research Square 与 medRxiv）中的代表性结果。点击任意图表可查看大图细节与统计注释。',
      'figures.zoom': '放大查看 ⤢',
      'figures.fullres': '查看高清大图 ⤢',
      'figures.doi': '预印本 DOI ↗',
      'fig1.pill': 'Research Square · 图 1',
      'fig1.scale': '1,677 编码 · 4 大样本库',
      'fig1.title': '生物样本库临床诊断编码的 HLA 频率分解图谱',
      'fig1.desc': '将 86 个经典 HLA 等位基因分解为 7 种锚定疾病谱（血清阴性 RA 重构 r = 0.91），并在 16 个 ICD-10 章节中绘出 442 个编码的 636 条隐藏信号。',
      'fig2.pill': 'medRxiv · 图 1',
      'fig2.scale': '>90 万 GWAS · 210 项 RCT',
      'fig2.title': '手部与肩部软组织纤维化疾病的多层次研究设计',
      'fig2.desc': '解剖病变部位示意图、跨生物样本库 GWAS 规模、掌腱膜单细胞 UMAP 聚类与肠促胰素受体激动剂随机临床试验安全性整合框架。',
      'fig3.pill': 'medRxiv · 图 3',
      'fig3.scale': '881 项 RCT · 约 175 万受试者',
      'fig3.title': '881 项随机对照试验中的阳性对照校准分析',
      'fig3.desc': '基于已知阳性对照的实证校准、GLP-1RA 分子亚组森林图估计，以及随访时长气泡 Meta 回归对药物重定位主张的检验。',
      'fig4.pill': 'medRxiv · 图 2',
      'fig4.scale': '8,994 次外推预测 · 919 份说明书',
      'fig4.title': 'FDA 处方药说明书不良反应模型的时间外推贝叶斯验证',
      'fig4.desc': '分层模型相对 9 种基线方法的对数预测得分增益、90% 预测区间覆盖率校准，以及与外部他汀类个体受试者数据（IPD）基准的一致性检验。',
      'works.kicker': '已核验公开目录',
      'works.title': '公开预印本与开源代码库',
      'works.intro': '支持按研究方向与关键词检索全部 12 项已核验公开成果（涵盖 10 个 GitHub 仓库、4 项 Zenodo 永久归档与 6 篇 Research Square / medRxiv / Zenodo 已上线预印本）。',
      'works.tablist_aria': '按研究领域筛选公开成果',
      'filter.all': '全部',
      'filter.software': '软件与开放图谱',
      'filter.genomics': '基因组学与疾病遗传',
      'filter.pharmacology': '临床药理与用药安全',
      'works.search_label': '搜索公开成果',
      'works.search_placeholder': '按关键词、DOI 或数据集筛选…',
      'works.empty': '当前筛选条件下无匹配的已核验公开成果。',
      'works.load_error': '无法加载 ./data/public_works.json。请通过 HTTP 服务访问本目录（如 python3 -m http.server），或直接访问 https://github.com/zxu69461-creator。',
      'work.link.web_tool': '在线工具 ↗',
      'work.link.preprint': 'medRxiv 预印本 (DOI) ↗',
      'work.link.preprint_rs': 'Research Square 预印本 (DOI) ↗',
      'work.link.preprint_zenodo': 'Zenodo 预印本 (DOI) ↗',
      'work.link.repo': 'GitHub 仓库 ↗',
      'work.link.zenodo': 'Zenodo 归档 ↗',
      'work.btn.figure': '查看图表 ⤢',
      'work.btn.bibtex': 'BibTeX 引用',
      'work.btn.hide_bibtex': '收起 BibTeX',
      'methods.kicker': '技术栈与方法学',
      'methods.title': '计算方法与可复现工程体系',
      'methods.intro': '以下核心计算方法与开放科学工程实践均可在上述公开代码库中直接溯源验证。',
      'm1.title': '体细胞演化与统计遗传',
      'm1.i1': '体细胞正向选择与克隆性造血（gnomAD v4.1 / dNdScv）',
      'm1.i2': 'Genomic SEM、共同因子 GWAS 与多变量 MR',
      'm1.i3': 'LDSC 与分层 S-LDSC 遗传力分配',
      'm1.i4': 'HLA 精细定位与诊断编码遗传解析',
      'm1.i5': 'FinnGen R13、UK Biobank、MSK-CH 与 GWAS Catalog',
      'm2.title': '功能基因组与单细胞',
      'm2.i1': '原始 RNA-seq 等位基因分型（HISAT2 / samtools）',
      'm2.i2': 'DepMap CRISPR（Chronos）与 DEMETER2 RNAi',
      'm2.i3': 'scDRS、MAGMA 与 Xenium 空间微环境分析',
      'm2.i4': 'kallisto | bustools 与 limma-voom 差异分析',
      'm2.i5': 'PubMed / PubTator3 / ClinVar 证据校准',
      'm3.title': '临床试验与安全性建模',
      'm3.i1': '分层临床试验臂归因分数建模',
      'm3.i2': '时间外推（Out-of-Time）预测基准验证',
      'm3.i3': 'ClinicalTrials.gov API v2 数据流解析',
      'm3.i4': 'openFDA、SIDER 4.1 与 ChEMBL 多源关联',
      'm3.i5': '阳性/阴性实证对照校准',
      'm4.title': '开放科学与工程规范',
      'm4.i1': 'Python 3、R、SQL（DuckDB）与 Bash',
      'm4.i2': 'SHA-256 校验和与数据血缘清单',
      'm4.i3': '预注册分析决策表与 pytest 自动化测试',
      'm4.i4': 'GitHub Actions CI 与 GitHub Pages',
      'm4.i5': 'Zenodo 永久归档 DOI 与 MIT / CC BY 4.0',
      'contact.kicker': '学术交流与合作',
      'contact.title': '联系方式与学术标识符',
      'contact.intro': '欢迎就遗传变异证据校准、敲除小鼠 RNA-seq 混杂控制、生物样本库遗传学、临床试验安全性建模及海外博士研究机会开展学术交流。',
      'contact.github_note': '公开代码仓库、问题追踪与开源计算工具',
      'contact.orcid_note': '永久学术研究者标识符（Zhi-da Xu）',
      'contact.linkedin_note': '学术履历、教育背景与专业联络主页',
      'cred.kicker': '专业训练与可核验资质',
      'cred.title': '核心可核验认证与微学位',
      'cred.intro': '以下精选部分在研究生阶段完成的机器学习、医疗 AI 与 AI 安全治理官方认证，均支持公开在线验真。',
      'cred.verify': '在线核验证书 ↗',
      'cred0.title': '人类受试者研究伦理：数据与生物样本专项（CITI）',
      'cred0.issuer': 'CITI Program（MIT Affiliates 通道，编号 81646910，9/9 模块满分 100%，有效期至 2030 年）',
      'cred1.title': '机器学习导论微学位（Micro-Degree）',
      'cred1.issuer': '慕尼黑大学（LMU Munich）/ MCML 机器学习中心与 AI Campus（98.94%）',
      'cred2.title': 'Gemini 大学生 AI 能力认证',
      'cred2.issuer': 'Google for Education（Accredible 编号 205513821，3 年有效）',
      'cred3.title': '医疗人工智能基础认证（Healthcare AI）',
      'cred3.issuer': '斯坦福大学医学院（Stanford Medicine CME 继续医学教育）',
      'cred4.title': '人工智能、司法与法治',
      'cred4.issuer': '牛津大学（赛德商学院 / 布拉瓦尼克政府学院 / 法学院）与联合国教科文组织',
      'cred7.title': '政府人工智能与数字化转型',
      'cred7.issuer': '牛津大学赛德商学院与联合国教科文组织（24/24 满分，CPD 认证）',
      'cred5.title': '人工智能安全导论（Introduction to AI Safety）',
      'cred5.issuer': 'AI 安全中心（CAIS，全部三个技术模块满分 100%）',
      'cred6.title': 'Elements of AI：人工智能基础（2 ECTS）',
      'cred6.issuer': '赫尔辛基大学 & MinnaLearn（另附德国 HPI 数据治理与计算机基础满分认证）',
      'cred8.title': '国际足联足球医学文凭（FIFA Diploma）',
      'cred8.issuer': 'FIFA 国际足联医学网络（42/42 运动与康复医学模块全满分，420/420 XP）',
      'contact.email_label': '学术邮箱',
      'contact.email_note': '湖北医药学院生物医学工程学院',
      'lightbox.close_aria': '关闭图表预览',
      'lightbox.open_doi': '打开预印本 (DOI) ↗',
      'lightbox.default_label': '已上线预印本图表',
      'footer.copy': '© 2026–2027 徐志达（Zhida Xu）· 仅收录已核验公开成果 · 零 Cookie 与零访客追踪。',
      'footer.cv': '学术简历 (PDF)',
      'footer.plm': 'PLM 演化受挫图谱',
      'footer.atlas': '变异–性状证据图谱',
      'footer.vault': '🔒 私人库'
    }
  };

  var state = {
    lang: 'en',
    works: [],
    activeFilter: 'all',
    query: '',
    activeLightboxFig: null
  };

  function t(key) {
    var dict = I18N[state.lang] || I18N.en;
    if (Object.prototype.hasOwnProperty.call(dict, key)) {
      return dict[key];
    }
    return I18N.en[key] || key;
  }

  function pickWorkField(obj, field) {
    if (!obj) return '';
    if (state.lang === 'zh' && obj[field + '_zh']) {
      return obj[field + '_zh'];
    }
    return obj[field] || '';
  }

  /* ---------------- Language Switcher ---------------- */
  function getInitialLang() {
    var attr = document.documentElement.getAttribute('data-lang');
    if (attr === 'zh' || attr === 'en') return attr;
    try {
      var saved = localStorage.getItem('zx-lang');
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (e) {}
    return 'en';
  }

  function applyLanguage(lang, persist) {
    state.lang = lang === 'zh' ? 'zh' : 'en';
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.setAttribute('data-lang', state.lang);
    document.title = t('page.title');

    if (persist) {
      try {
        localStorage.setItem('zx-lang', state.lang);
      } catch (e) {}
    }

    var textNodes = document.querySelectorAll('[data-i18n]');
    textNodes.forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key && (Object.prototype.hasOwnProperty.call(I18N[state.lang] || {}, key) || Object.prototype.hasOwnProperty.call(I18N.en, key))) {
        el.textContent = t(key);
      }
    });

    var htmlNodes = document.querySelectorAll('[data-i18n-html]');
    htmlNodes.forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      if (key) el.innerHTML = t(key);
    });

    var placeholderNodes = document.querySelectorAll('[data-i18n-placeholder]');
    placeholderNodes.forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    var ariaNodes = document.querySelectorAll('[data-i18n-aria]');
    ariaNodes.forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    });

    var langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.setAttribute('aria-label', t('lang.switch_aria'));
      langBtn.querySelectorAll('[data-lang-opt]').forEach(function (opt) {
        var isCurrent = opt.getAttribute('data-lang-opt') === state.lang;
        opt.classList.toggle('is-active', isCurrent);
      });
    }

    // Keep theme toggle text synced with active language
    applyTheme(getCurrentTheme(), false);

    // Re-render dynamic work cards & open lightbox (if visible)
    if (state.works.length > 0) {
      renderWorks();
    }
    var modal = document.getElementById('figure-lightbox');
    if (modal && !modal.hidden && state.activeLightboxFig) {
      populateLightbox(state.activeLightboxFig);
    }
  }

  function initLanguage() {
    applyLanguage(getInitialLang(), false);
    var langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        applyLanguage(state.lang === 'zh' ? 'en' : 'zh', true);
      });
    }
  }

  /* ---------------- Theme Toggle ---------------- */
  function getCurrentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) {
      try {
        localStorage.setItem('zx-theme', theme);
      } catch (e) {}
    }

    var toggle = document.getElementById('theme-toggle');
    var label = document.getElementById('theme-label');
    var sun = document.getElementById('theme-icon-sun');
    var moon = document.getElementById('theme-icon-moon');

    if (toggle && label && sun && moon) {
      var isDark = theme === 'dark';
      toggle.setAttribute('aria-pressed', String(isDark));
      toggle.setAttribute('aria-label', isDark ? t('theme.to_light') : t('theme.to_dark'));
      label.textContent = isDark ? t('theme.light') : t('theme.dark');
      sun.hidden = !isDark;
      moon.hidden = isDark;
    }
  }

  function initTheme() {
    applyTheme(getCurrentTheme(), false);
    var toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        applyTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark', true);
      });
    }
  }

  /* ---------------- Toast & Clipboard Helpers ---------------- */
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('site-toast');
    if (!el || !msg) return;
    el.textContent = msg;
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add('is-show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-show');
      window.setTimeout(function () {
        if (!el.classList.contains('is-show')) el.hidden = true;
      }, 220);
    }, 1700);
  }

  function copyText(text, button) {
    function showCopied() {
      button.textContent = t('btn.copied');
      showToast(t('toast.copied'));
      window.setTimeout(function () {
        button.textContent = t('btn.copy');
      }, 1400);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showCopied).catch(function () {
        fallbackCopy(text);
        showCopied();
      });
    } else {
      fallbackCopy(text);
      showCopied();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function initStaticCopyButtons() {
    var buttons = document.querySelectorAll('.copy-btn[data-copy]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var payload = btn.getAttribute('data-copy') || '';
        copyText(payload, btn);
      });
    });
  }

  /* ---------------- DOM Builder for Work Cards ---------------- */
  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === 'string') el.textContent = text;
    return el;
  }

  function createExternalLink(href, text, className) {
    var a = createEl('a', className || '', text);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  function badgeClass(enLabel) {
    if (enLabel === 'Live Web Tool' || enLabel === 'medRxiv Preprint' || enLabel === 'Research Square Preprint' || enLabel === 'Zenodo Preprint' || enLabel === 'Somatic Selection') {
      return 'pill pill-live';
    }
    if (enLabel === 'Zenodo DOI' || enLabel === 'Python CLI' || enLabel === 'Python Package' || enLabel === 'CI Verified' || enLabel === 'CC BY 4.0') {
      return 'pill pill-accent';
    }
    return 'pill pill-neutral';
  }

  function buildWorkCard(work) {
    var card = createEl('article', 'work-card');
    card.setAttribute('data-category', work.category);

    var header = createEl('div', 'work-header');
    var badges = createEl('div', 'work-badges');
    badges.appendChild(createEl('span', 'pill pill-neutral', pickWorkField(work, 'kind')));

    var enBadges = work.badges || [];
    var zhBadges = work.badges_zh || [];
    enBadges.forEach(function (b, idx) {
      var displayBadge = state.lang === 'zh' && zhBadges[idx] ? zhBadges[idx] : b;
      badges.appendChild(createEl('span', badgeClass(b), displayBadge));
    });
    header.appendChild(badges);
    header.appendChild(createEl('span', 'work-date', pickWorkField(work, 'date_display') || work.date));
    card.appendChild(header);

    var titleEl = createEl('h3', 'work-title');
    var titleText = pickWorkField(work, 'title');
    var parenIdx = titleText.indexOf('（');
    if (state.lang === 'zh' && parenIdx > 0) {
      titleEl.appendChild(document.createTextNode(titleText.slice(0, parenIdx)));
      titleEl.appendChild(createEl('span', 'zh-sub', titleText.slice(parenIdx)));
    } else {
      titleEl.textContent = titleText;
    }
    card.appendChild(titleEl);
    card.appendChild(createEl('p', 'work-authors', work.authors));
    card.appendChild(createEl('p', 'work-summary', pickWorkField(work, 'summary')));

    var metricsList = state.lang === 'zh' && Array.isArray(work.metrics_zh) && work.metrics_zh.length > 0
      ? work.metrics_zh
      : (work.metrics || []);
    if (metricsList.length > 0) {
      var metricsRow = createEl('div', 'work-metrics');
      metricsList.forEach(function (m) {
        metricsRow.appendChild(createEl('span', 'metric-chip', m));
      });
      card.appendChild(metricsRow);
    }

    var footer = createEl('div', 'work-footer');
    var links = createEl('div', 'work-links');
    var lnk = work.links || {};

    if (lnk.web_tool) {
      links.appendChild(createExternalLink(lnk.web_tool, t('work.link.web_tool'), 'work-link-primary'));
    }
    if (lnk.preprint) {
      var isRS = lnk.preprint.indexOf('10.21203') !== -1 || lnk.preprint.indexOf('researchsquare') !== -1;
      var isZenodoPre = lnk.preprint.indexOf('10.5281/zenodo') !== -1 || lnk.preprint.indexOf('zenodo.org') !== -1;
      var preKey = isRS ? 'work.link.preprint_rs' : (isZenodoPre ? 'work.link.preprint_zenodo' : 'work.link.preprint');
      links.appendChild(createExternalLink(lnk.preprint, t(preKey), 'work-link-primary'));
    }
    if (lnk.repo) {
      links.appendChild(createExternalLink(lnk.repo, t('work.link.repo')));
    }
    if (lnk.zenodo) {
      links.appendChild(createExternalLink(lnk.zenodo, t('work.link.zenodo')));
    }
    if (work.figure && work.figure.src) {
      var figBtn = createEl('button', 'figure-action-btn', t('work.btn.figure'));
      figBtn.type = 'button';
      figBtn.addEventListener('click', function () {
        openLightbox(work.figure, figBtn);
      });
      links.appendChild(figBtn);
    }
    footer.appendChild(links);

    var bibBox = null;
    if (work.bibtex) {
      var citeBtn = createEl('button', 'cite-toggle', t('work.btn.bibtex'));
      citeBtn.type = 'button';
      citeBtn.setAttribute('aria-expanded', 'false');

      bibBox = createEl('div', 'bibtex-box');
      bibBox.hidden = true;

      var copyBibBtn = createEl('button', 'copy-btn', t('btn.copy'));
      copyBibBtn.type = 'button';
      copyBibBtn.addEventListener('click', function () {
        copyText(work.bibtex, copyBibBtn);
      });

      var pre = createEl('pre', 'bibtex-pre');
      pre.textContent = work.bibtex;

      bibBox.appendChild(copyBibBtn);
      bibBox.appendChild(pre);

      citeBtn.addEventListener('click', function () {
        var expanded = !bibBox.hidden;
        bibBox.hidden = expanded;
        citeBtn.setAttribute('aria-expanded', String(!expanded));
        citeBtn.textContent = expanded ? t('work.btn.bibtex') : t('work.btn.hide_bibtex');
      });

      footer.appendChild(citeBtn);
    }

    card.appendChild(footer);
    if (bibBox) {
      card.appendChild(bibBox);
    }

    return card;
  }

  /* ---------------- Filtering & Rendering ---------------- */
  function updateFilterCounts() {
    var counts = { all: state.works.length, software: 0, genomics: 0, pharmacology: 0 };
    state.works.forEach(function (w) {
      if (Object.prototype.hasOwnProperty.call(counts, w.category)) {
        counts[w.category] += 1;
      }
    });

    Object.keys(counts).forEach(function (key) {
      var el = document.querySelector('[data-count="' + key + '"]');
      if (el) el.textContent = String(counts[key]);
    });
  }

  function matchesQuery(work, q) {
    if (!q) return true;
    var haystack = [
      work.title,
      work.title_zh,
      work.subtitle,
      work.subtitle_zh,
      work.authors,
      work.summary,
      work.summary_zh,
      work.kind,
      work.kind_zh,
      work.category_label,
      work.category_label_zh,
      (work.metrics || []).join(' '),
      (work.metrics_zh || []).join(' '),
      (work.badges || []).join(' '),
      (work.badges_zh || []).join(' '),
      work.links ? Object.values(work.links).join(' ') : ''
    ].join(' ').toLowerCase();
    return haystack.indexOf(q) !== -1;
  }

  function renderWorks() {
    var container = document.getElementById('works-list');
    if (!container) return;

    var q = state.query.trim().toLowerCase();
    var filtered = state.works.filter(function (w) {
      var catOk = state.activeFilter === 'all' || w.category === state.activeFilter;
      return catOk && matchesQuery(w, q);
    });

    container.textContent = '';

    if (filtered.length === 0) {
      var empty = createEl('div', 'empty-state');
      empty.textContent = t('works.empty');
      container.appendChild(empty);
      return;
    }

    var frag = document.createDocumentFragment();
    filtered.forEach(function (w) {
      frag.appendChild(buildWorkCard(w));
    });
    container.appendChild(frag);
  }

  function initControls() {
    var filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeFilter = btn.getAttribute('data-filter') || 'all';
        filterButtons.forEach(function (other) {
          var active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-selected', String(active));
        });
        if (typeof btn.scrollIntoView === 'function') {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
        renderWorks();
      });
    });

    var searchInput = document.getElementById('works-search');
    var clearBtn = document.getElementById('works-search-clear');
    var kbdHint = document.getElementById('works-search-kbd');
    function syncSearchDecor() {
      var hasVal = !!(searchInput && searchInput.value.trim());
      if (clearBtn) clearBtn.hidden = !hasVal;
      if (kbdHint) kbdHint.hidden = hasVal;
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value || '';
        syncSearchDecor();
        renderWorks();
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', function () {
        searchInput.value = '';
        state.query = '';
        syncSearchDecor();
        renderWorks();
        searchInput.focus();
      });
    }

    document.addEventListener('keydown', function (ev) {
      if (!searchInput) return;
      var tag = (ev.target && ev.target.tagName) || '';
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || (ev.target && ev.target.isContentEditable);
      if (ev.key === '/' && !typing && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
        ev.preventDefault();
        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        searchInput.focus();
      } else if (ev.key === 'Escape' && document.activeElement === searchInput) {
        if (searchInput.value) {
          searchInput.value = '';
          state.query = '';
          syncSearchDecor();
          renderWorks();
        } else {
          searchInput.blur();
        }
      }
    });
  }

  function loadWorks() {
    var container = document.getElementById('works-list');
    if (!container) return;

    fetch('./data/public_works.json?v=20261226')
      .then(function (resp) {
        if (!resp.ok) {
          throw new Error('HTTP ' + resp.status);
        }
        return resp.json();
      })
      .then(function (payload) {
        state.works = Array.isArray(payload.works) ? payload.works : [];
        updateFilterCounts();
        renderWorks();
      })
      .catch(function () {
        container.textContent = '';
        var fallback = createEl('div', 'empty-state');
        fallback.textContent = t('works.load_error');
        container.appendChild(fallback);
      });
  }

  /* ---------------- Figure Lightbox (Gallery Navigation + 2x Zoom + Swipe) ---------------- */
  var lastFocusedTrigger = null;
  var galleryFigs = [];
  var currentGalleryIdx = -1;

  function populateLightbox(fig) {
    var img = document.getElementById('lightbox-img');
    var stage = document.getElementById('lightbox-stage');
    var label = document.getElementById('lightbox-label');
    var title = document.getElementById('lightbox-title');
    var caption = document.getElementById('lightbox-caption');
    var doi = document.getElementById('lightbox-doi');
    var counter = document.getElementById('lightbox-counter');
    var prevBtn = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');

    var displayTitle = pickWorkField(fig, 'title');
    var displayLabel = pickWorkField(fig, 'label') || t('lightbox.default_label');
    var displayCaption = pickWorkField(fig, 'caption');

    if (stage) stage.classList.remove('is-zoomed');
    if (img) {
      img.src = fig.src;
      img.alt = displayTitle || t('lightbox.default_label');
    }
    if (label) label.textContent = displayLabel;
    if (title) title.textContent = displayTitle;
    if (caption) caption.textContent = displayCaption;
    if (doi) {
      if (fig.doi_url) {
        doi.href = fig.doi_url;
        doi.hidden = false;
      } else {
        doi.hidden = true;
      }
    }

    currentGalleryIdx = galleryFigs.findIndex(function (g) { return g.src === fig.src; });
    var hasNav = galleryFigs.length > 1 && currentGalleryIdx >= 0;
    if (counter) {
      counter.hidden = !hasNav;
      if (hasNav) counter.textContent = (currentGalleryIdx + 1) + ' / ' + galleryFigs.length;
    }
    if (prevBtn) prevBtn.hidden = !hasNav;
    if (nextBtn) nextBtn.hidden = !hasNav;
  }

  function stepLightbox(delta) {
    if (galleryFigs.length < 2 || currentGalleryIdx < 0) return;
    var nextIdx = (currentGalleryIdx + delta + galleryFigs.length) % galleryFigs.length;
    state.activeLightboxFig = galleryFigs[nextIdx];
    populateLightbox(state.activeLightboxFig);
  }

  function openLightbox(fig, triggerEl) {
    var modal = document.getElementById('figure-lightbox');
    if (!modal || !fig || !fig.src) return;

    lastFocusedTrigger = triggerEl || document.activeElement;
    state.activeLightboxFig = fig;
    populateLightbox(fig);

    modal.hidden = false;
    void modal.offsetWidth;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    var closeBtn = document.getElementById('lightbox-close-btn');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    var modal = document.getElementById('figure-lightbox');
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    window.setTimeout(function () {
      if (!modal.classList.contains('is-open')) modal.hidden = true;
    }, 180);
    state.activeLightboxFig = null;
    document.body.style.overflow = '';
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
    lastFocusedTrigger = null;
  }

  function initFigureLightbox() {
    var triggers = document.querySelectorAll('.figure-trigger');
    var seenSrc = {};
    triggers.forEach(function (btn) {
      var figData = {
        src: btn.getAttribute('data-fig-src') || '',
        label: btn.getAttribute('data-fig-label') || '',
        label_zh: btn.getAttribute('data-fig-label-zh') || '',
        title: btn.getAttribute('data-fig-title') || '',
        title_zh: btn.getAttribute('data-fig-title-zh') || '',
        caption: btn.getAttribute('data-fig-caption') || '',
        caption_zh: btn.getAttribute('data-fig-caption-zh') || '',
        doi_url: btn.getAttribute('data-fig-doi') || ''
      };
      if (figData.src && !seenSrc[figData.src]) {
        seenSrc[figData.src] = true;
        galleryFigs.push(figData);
      }
      btn.addEventListener('click', function () {
        openLightbox(figData, btn);
      });
    });

    var prevBtn = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');
    if (prevBtn) prevBtn.addEventListener('click', function () { stepLightbox(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepLightbox(1); });

    var stage = document.getElementById('lightbox-stage');
    var img = document.getElementById('lightbox-img');
    if (stage && img) {
      img.addEventListener('click', function () {
        stage.classList.toggle('is-zoomed');
      });
      var touchX = 0, touchY = 0;
      stage.addEventListener('touchstart', function (ev) {
        if (ev.touches && ev.touches.length === 1) {
          touchX = ev.touches[0].clientX;
          touchY = ev.touches[0].clientY;
        }
      }, { passive: true });
      stage.addEventListener('touchend', function (ev) {
        if (stage.classList.contains('is-zoomed') || !ev.changedTouches || !ev.changedTouches.length) return;
        var dx = ev.changedTouches[0].clientX - touchX;
        var dy = Math.abs(ev.changedTouches[0].clientY - touchY);
        if (Math.abs(dx) > 48 && dy < 70) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    var closers = document.querySelectorAll('[data-lightbox-close]');
    closers.forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', function (ev) {
      var modal = document.getElementById('figure-lightbox');
      if (!modal || modal.hidden) return;
      if (ev.key === 'Escape') closeLightbox();
      else if (ev.key === 'ArrowLeft') stepLightbox(-1);
      else if (ev.key === 'ArrowRight') stepLightbox(1);
    });
  }

  /* ---------------- Smart Headroom Header, Progress & Active Scroll-Spy ---------------- */
  function initScrollUX() {
    var header = document.querySelector('.site-header');
    var progress = document.getElementById('read-progress');
    var topBtn = document.getElementById('back-to-top');
    var lastY = window.scrollY || 0;
    var accum = 0;
    var headerHidden = false;
    var ticking = false;

    function updateScroll() {
      ticking = false;
      var y = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
      var maxS = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var dy = y - lastY;
      lastY = y;

      if (progress) {
        var pct = maxS > 0 ? Math.min(1, y / maxS) : 0;
        progress.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
        progress.classList.toggle('is-active', pct > 0.005);
      }

      if (header) {
        header.classList.toggle('is-scrolled', y > 16);
        var isCompactViewport = window.innerWidth <= 960;
        var modal = document.getElementById('figure-lightbox');
        var modalOpen = modal && !modal.hidden;

        if (!isCompactViewport || modalOpen || y <= 72) {
          accum = 0;
          if (headerHidden) {
            headerHidden = false;
            header.classList.remove('is-hidden');
          }
        } else if (maxS > 0 && y < maxS - 28) {
          if (dy > 0) {
            accum = accum > 0 ? accum + dy : dy;
            if (!headerHidden && accum >= 14) {
              headerHidden = true;
              accum = 0;
              header.classList.add('is-hidden');
            }
          } else if (dy < 0) {
            accum = accum < 0 ? accum + dy : dy;
            if (headerHidden && accum <= -16) {
              headerHidden = false;
              accum = 0;
              header.classList.remove('is-hidden');
            }
          }
        }
      }

      if (topBtn) {
        topBtn.classList.toggle('is-visible', y > 520);
      }
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScroll);
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (header && window.innerWidth > 960) {
        headerHidden = false;
        header.classList.remove('is-hidden');
      }
    }, { passive: true });

    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Active Section Scroll-Spy via IntersectionObserver
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
    var sections = navLinks.map(function (a) {
      return document.querySelector(a.getAttribute('href'));
    }).filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      var activeId = '';
      var setCurrent = function (id) {
        if (!id || id === activeId) return;
        activeId = id;
        navLinks.forEach(function (a) {
          var match = a.getAttribute('href') === '#' + id;
          a.classList.toggle('is-current', match);
          if (match) {
            a.setAttribute('aria-current', 'location');
            if (window.innerWidth <= 680 && typeof a.scrollIntoView === 'function') {
              a.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
          } else {
            a.removeAttribute('aria-current');
          }
        });
      };

      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setCurrent(entry.target.id);
        });
      }, { rootMargin: '-22% 0px -62% 0px', threshold: 0 });

      sections.forEach(function (sec) { io.observe(sec); });
    }

    updateScroll();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initLanguage();
    initStaticCopyButtons();
    initFigureLightbox();
    initControls();
    initScrollUX();
    loadWorks();
  });
})();

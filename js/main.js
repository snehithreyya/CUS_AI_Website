/* ============================================================
   CUS Solution — Interactions + AI Assistant widget
   The assistant answers from the grounded CUS knowledge base
   below. When a RAG backend is configured (ASSISTANT_CONFIG
   .ragEndpoint), the assistant queries it first and falls back
   to the local KB if it is unavailable (see project plan §6).
   ============================================================ */

// ---------- Mobile nav ----------
(function () {
  const btn = document.getElementById('nav-toggle');
  const menu = document.getElementById('mobile-menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const open = menu.classList.toggle('hidden') === false;
      btn.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => menu.classList.add('hidden'))
    );
  }
})();

// ---------- Scroll reveal ----------
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || !els.length) {
    els.forEach(e => e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  els.forEach(e => io.observe(e));
})();

// ---------- Footer year ----------
(function () {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

// ============================================================
//  AI Career Assistant
// ============================================================

// Reusable call-to-action buttons rendered under an answer.
const ACTION = {
  book:     { label: 'Book a consultation', href: 'booking.html' },
  contact:  { label: 'Contact the team',    href: 'contact.html', style: 'secondary' },
  careers:  { label: 'View careers',        href: 'careers.html' },
  students: { label: 'Students & new grads', href: 'students.html', style: 'secondary' },
  services: { label: 'Explore services',    href: 'services.html' },
  industries:{ label: 'Industries we serve', href: 'industries.html', style: 'secondary' },
  insights: { label: 'Read our insights',   href: 'insights.html', style: 'secondary' },
  faq:      { label: 'See the FAQ',         href: 'faq.html', style: 'secondary' },
  privacy:  { label: 'Read the privacy policy', href: 'privacy.html', style: 'secondary' },
  terms:    { label: 'Read the terms of use', href: 'terms.html', style: 'secondary' }
};

// Grounded knowledge base. Each entry: keyword triggers, an answer,
// and optional action buttons routing to the relevant page.
const CUS_KB = [
  {
    keys: ['hello', 'hey there', 'howdy', 'greetings', 'good morning', 'good afternoon', 'good evening', 'what can you do', 'what can you help', 'how can you help', 'get started', 'menu', 'options'],
    a: "Hi! I'm the CUS Solution assistant. I can walk you through our services, industries, and careers, help you hire vetted talent, or set up a free consultation. What would you like to explore?",
    actions: [ACTION.services, ACTION.book]
  },
  {
    keys: ['thank', 'thanks', 'appreciate it', 'that helps', 'cheers', 'perfect thanks', 'great thanks'],
    a: "Happy to help! If anything else comes up — services, hiring, or booking a call — just ask. You can also reach the team anytime at info@cussolution.com or +1 (307) 313-5867.",
    actions: [ACTION.book, ACTION.contact]
  },
  {
    keys: ['cus solution', 'the company', 'about', 'who are', 'who is', 'overview', 'tell me about'],
    a: "CUS Solution is a US-based technology consulting and staffing company. We deliver software development, cloud solutions, engineering, data, and business consulting projects, build in-house technology products, and connect skilled professionals with industry opportunities.",
    actions: [ACTION.services]
  },
  {
    keys: ['service', 'services', 'offer', 'capabilities', 'practice'],
    a: "Our core practice areas are Technology Consulting, Software Development, Cloud Solutions, and Engineering Services (mechanical, industrial, and supply chain). We also run specialized capabilities in Cybersecurity, Data & AI, and Cloud & DevOps.",
    actions: [ACTION.services]
  },
  {
    keys: ['consulting', 'advisory', 'strategy', 'roadmap', 'transformation', 'modernization'],
    a: "Technology Consulting helps you set direction and de-risk delivery — digital strategy, architecture, modernization roadmaps, and hands-on delivery leadership that turns plans into shipped outcomes.",
    actions: [{ label: 'Technology Consulting', href: 'technology-consulting.html' }, ACTION.book]
  },
  {
    keys: ['software', 'development', 'app', 'application', 'web', 'build', 'engineer', 'developers'],
    a: "Software Development covers custom web and enterprise apps, cloud-native builds, SaaS platforms, AI-powered applications, and QA automation — delivered by product-minded engineering teams.",
    actions: [{ label: 'Software Development', href: 'software-development.html' }, ACTION.book]
  },
  {
    keys: ['cloud', 'devops', 'aws', 'azure', 'gcp', 'kubernetes', 'migration', 'infrastructure'],
    a: "Our Cloud Solutions / DevOps practice covers cloud migration, cloud-native engineering, and reliable delivery pipelines across AWS, Azure, and GCP — with Kubernetes, Docker, Terraform, and CI/CD automation.",
    actions: [{ label: 'Cloud Solutions', href: 'cloud-solutions.html' }, ACTION.book]
  },
  {
    keys: ['engineering', 'mechanical', 'industrial', 'supply', 'chain', 'manufacturing', 'operations'],
    a: "Engineering Services spans mechanical, industrial, and supply-chain engineering — design, process optimization, and operations support that connect the physical and digital sides of your business.",
    actions: [{ label: 'Engineering Services', href: 'engineering-services.html' }, ACTION.book]
  },
  {
    keys: ['data', 'ai', 'analytics', 'machine', 'learning', 'ml', 'bi', 'intelligence'],
    a: "Our Data & AI practice operationalizes analytics and machine learning — data engineering, business intelligence, predictive analytics, and ML — for measurable efficiency across business and engineering systems.",
    actions: [ACTION.services]
  },
  {
    keys: ['regulated', 'regulation', 'regulatory', 'compliance', 'compliant', 'hipaa', 'sox', 'pci', 'gdpr', 'soc 2', 'soc2', 'audit', 'auditor', 'fda', 'gxp', 'data privacy', 'validated system'],
    a: "Regulated work changes how technology is built, not just how it's documented. We build audit trails, access controls, data-handling rules, and validation into the delivery process itself across Healthcare, Finance & Banking, Insurance, Pharmaceuticals, and Biotechnology — and staff teams with people who know those constraints. Our Insights article walks through what actually changes by industry:",
    actions: [{ label: 'Read: compliance in regulated industries', href: 'insights-regulated-industries.html' }, ACTION.industries, ACTION.book]
  },
  {
    keys: ['cloud cost', 'cloud spend', 'cloud bill', 'finops', 'reduce cost', 'cut cost', 'lower cost', 'cost optimization', 'optimize cost', 'right-sizing', 'rightsizing', 'reserved instance', 'savings plan', 'overspend'],
    a: "Most teams can trim cloud spend meaningfully without slowing delivery — through cost visibility and tagging, right-sizing, commitment planning, and a lightweight FinOps culture. Our Cloud Solutions practice does this hands-on, and our FinOps playbook lays out the approach:",
    actions: [{ label: 'Read the FinOps playbook', href: 'insights-cloud-cost.html' }, { label: 'Cloud Solutions', href: 'cloud-solutions.html', style: 'secondary' }, ACTION.book]
  },
  {
    keys: ['ai adoption', 'adopt ai', 'ai pilot', 'pilot', 'pilot to production', 'proof of concept', 'genai', 'generative ai', 'llm', 'ai strategy', 'ai roadmap', 'ai governance', 'mlops', 'production ai'],
    a: "Most enterprise AI pilots stall before production because of use-case selection, data readiness, evaluation, or governance — not the model. We help teams take a stage-gated path from pilot to shipped value. Here's our practical guide:",
    actions: [{ label: 'Read: from pilot to production', href: 'insights-ai-adoption.html' }, ACTION.services, ACTION.book]
  },
  {
    keys: ['legacy', 'mainframe', 'rewrite', 'monolith', 'strangler', 'modernize', 'modernise', 'replatform', 'refactor', 'technical debt', 'tech debt', 'outdated system', 'old system'],
    a: "Big-bang rewrites fail more often than they ship. We modernize legacy systems incrementally — finding seams, migrating piece by piece with the strangler-fig pattern, and delivering value along the way. Technology Consulting and Software Development work together on these engagements:",
    actions: [{ label: 'Read: modernizing legacy systems', href: 'insights-legacy-modernization.html' }, { label: 'Technology Consulting', href: 'technology-consulting.html', style: 'secondary' }, ACTION.book]
  },
  {
    keys: ['sre', 'site reliability', 'reliability', 'uptime', 'downtime', 'outage', 'slos', 'service level objective', 'error budget', 'observability', 'monitoring', 'on-call', 'oncall', 'postmortem', 'post-mortem'],
    a: "Reliability comes from disciplined defaults, not heroics: SLOs that reflect what users feel, error budgets that balance speed and stability, good observability, and blameless learning after incidents. Our Cloud Solutions / DevOps teams put these practices in place — here's how we think about it:",
    actions: [{ label: 'Read: SRE practices that scale', href: 'insights-sre-reliability.html' }, { label: 'Cloud Solutions', href: 'cloud-solutions.html', style: 'secondary' }, ACTION.book]
  },
  {
    keys: ['contract-to-hire', 'contract to hire', 'direct hire', 'direct-hire', 'direct placement', 'temp to perm', 'staffing model', 'hiring model', 'engagement model', 'permanent hire', 'full-time hire', 'corp-to-corp', 'c2c', 'w2'],
    a: "The right model depends on the shape of the work: contract for defined, time-boxed needs; contract-to-hire when you want to validate fit before committing; direct hire for long-term core roles. We support all three — our hiring manager's guide breaks down the trade-offs, or we can talk through your specific roles:",
    actions: [{ label: 'Read: choosing a staffing model', href: 'insights-tech-staffing.html' }, ACTION.book, ACTION.contact]
  },
  {
    keys: ['portfolio', 'resume', 'résumé', 'github profile', 'side project', 'personal project', 'interview prep', 'interview tips', 'stand out', 'job search', 'first job', 'no experience'],
    a: "For early-career candidates, a focused portfolio often matters more than grades — go deep on a few real projects, write a clear README for each, and ship something people can actually use. Our guide covers how, and our Students & New Grads page shows the pathways we offer:",
    actions: [{ label: 'Read: building a standout portfolio', href: 'insights-new-grad-portfolio.html' }, ACTION.students, ACTION.careers]
  },
  {
    keys: ['security', 'cyber', 'cybersecurity', 'compliance', 'risk', 'identity', 'zero trust', 'breach', 'incident response'],
    a: "Our Cybersecurity practice provides advanced threat mitigation, cloud security, identity & access management, and risk assessment & compliance for regulated enterprise environments. We also wrote up a practical zero-trust roadmap on our Insights blog.",
    actions: [ACTION.services, { label: 'Read the security roadmap', href: 'insights-cybersecurity-resilience.html', style: 'secondary' }]
  },
  {
    keys: ['career', 'careers', 'job', 'jobs', 'hiring', 'apply', 'opening', 'openings', 'role', 'roles', 'position'],
    a: "We connect skilled professionals with industry opportunities across software, cloud & DevOps, data & AI, consulting, QA, and engineering tracks. Explore openings on our Careers page — and if you're a student or recent grad, we have dedicated early-career pathways.",
    actions: [ACTION.careers, ACTION.students]
  },
  {
    keys: ['student', 'students', 'graduate', 'grad', 'intern', 'internship', 'entry', 'junior', 'mentor'],
    a: "For students and new graduates we offer internships, a new-grad rotation, and apprentice-style upskilling — with a 1:1 mentor from day one and real client work. Here's how to get started:",
    actions: [ACTION.students, ACTION.careers]
  },
  {
    keys: ['hire', 'talent', 'staff', 'staffing', 'resource', 'consultant', 'contractor', 'augment', 'team'],
    a: "We provide precision-vetted talent ready for immediate integration into your critical workstreams. Tell us the roles, skills, and timeline you need and we'll start a hiring conversation — the fastest way is to book a short scoping call.",
    actions: [ACTION.book, ACTION.contact]
  },
  {
    keys: ['book', 'booking', 'schedule', 'consultation', 'appointment', 'meeting', 'call', 'demo', 'slot', 'time'],
    a: "Happy to help you book a consultation — it's a free, no-obligation 30-minute call, usually confirmed within one business day. Pick a time and we'll take it from there:",
    actions: [ACTION.book, ACTION.contact]
  },
  {
    keys: ['contact', 'reach', 'email', 'phone', 'talk', 'connect', 'inquiry', 'enquiry', 'get', 'touch'],
    a: "You can reach the team at info@cussolution.com or +1 (307) 313-5867, or use the Contact page. If you'd rather grab a time directly, you can book a consultation:",
    actions: [ACTION.contact, ACTION.book]
  },
  {
    keys: ['lead', 'quote', 'interested', 'proposal', 'estimate', 'start', 'project', 'engage', 'engagement'],
    a: "Great — let's get your project moving. Share your name, email, and a sentence on what you need and our team will follow up. The Contact form captures those details, or book a scoping call and we'll come prepared:",
    actions: [ACTION.contact, ACTION.book]
  },
  {
    keys: ['pricing', 'price', 'cost', 'rate', 'rates', 'budget', 'much'],
    a: "Pricing depends on scope, team size, and engagement model, so we tailor a quote after a short scoping conversation. The consultation is free — book a time and we'll walk through options and a ballpark:",
    actions: [ACTION.book, ACTION.contact]
  },
  {
    keys: ['industry', 'industries', 'sector', 'sectors', 'vertical', 'healthcare', 'finance', 'insurance', 'retail', 'pharma', 'biotech', 'telecom'],
    a: "We work across Information Technology, Healthcare, Finance & Banking, Insurance, Manufacturing, Retail, Supply Chain & Logistics, Telecommunications, Engineering, Pharmaceuticals, and Biotechnology.",
    actions: [ACTION.industries]
  },
  {
    keys: ['process', 'approach', 'how', 'work', 'methodology', 'model', 'deliver', 'delivery'],
    a: "We keep engagements simple: a short discovery to align on outcomes, a tailored plan with the right team, iterative delivery with clear checkpoints, and support as you scale. The best first step is a discovery call:",
    actions: [ACTION.book, ACTION.services]
  },
  {
    keys: ['where', 'location', 'located', 'based', 'us', 'usa', 'remote', 'onsite'],
    a: "CUS Solution is US-based and works with clients across the country, on-site and remotely. Reach us at info@cussolution.com or +1 (307) 313-5867.",
    actions: [ACTION.contact]
  },
  {
    keys: ['client', 'clients', 'confidential', 'names', 'reference', 'portfolio', 'case'],
    a: "Many client relationships are governed by confidentiality agreements, so we don't publicly disclose names. We deliver enterprise software, cloud migration, BI & analytics, data engineering, cybersecurity, and QA automation across these engagements.",
    actions: [ACTION.services]
  },
  {
    keys: ['innovation', 'in-house', 'product', 'saas', 'proprietary', 'platform'],
    a: "Beyond client work, CUS Solution builds proprietary technology — enterprise web apps, cloud-native apps, SaaS platforms, AI-powered applications, automation tools, and internal management systems.",
    actions: [ACTION.services]
  },
  {
    keys: ['insight', 'insights', 'blog', 'article', 'articles', 'read', 'resources', 'guide', 'guides', 'newsletter', 'post', 'posts'],
    a: "Our Insights blog shares practical guidance from our consultants and engineers — on cloud cost (FinOps), enterprise AI adoption, legacy modernization, SRE and reliability, zero-trust security, compliance in regulated industries, choosing a staffing model, and building a new-grad portfolio. Ask me about any of those, browse the latest articles or subscribe to get new ones by email.",
    actions: [ACTION.insights, ACTION.book]
  },
  {
    keys: ['how long', 'how soon', 'how fast', 'how quickly', 'timeline', 'turnaround', 'lead time', 'start date', 'availability', 'available', 'ramp up', 'when can you start', 'soon', 'timeframe'],
    a: "Timelines depend on scope, but we move fast: most engagements begin with a short discovery within a business day of reaching out, and staffing requests can surface vetted candidates quickly. Book a scoping call and we'll give you a realistic timeline for your specific need:",
    actions: [ACTION.book, ACTION.contact]
  },
  {
    keys: ['qa', 'quality assurance', 'quality engineering', 'testing', 'test automation', 'automated testing', 'defect', 'bug'],
    a: "Quality is built into our delivery: we provide QA automation, functional and regression testing, and test engineering as part of software builds — so releases ship with confidence. It's covered under Software Development.",
    actions: [{ label: 'Software Development', href: 'software-development.html' }, ACTION.book]
  },
  {
    keys: ['partner', 'partnership', 'vendor', 'collaborate', 'collaboration', 'alliance', 'subcontract', 'reseller', 'work together'],
    a: "We're open to partnerships — subcontracting, delivery alliances, and vendor relationships that expand what we can build together. Tell us what you have in mind at info@cussolution.com, or book a short call to explore fit:",
    actions: [ACTION.contact, ACTION.book]
  },
  {
    keys: ['support', 'existing client', 'current client', 'already a client', 'maintenance', 'help desk', 'ongoing support', 'sla', 'existing project', 'existing engagement'],
    a: "If you're already working with us and need support or want to extend an engagement, we're on it — reach your delivery contact directly, or email info@cussolution.com / call +1 (307) 313-5867 and we'll route you to the right team.",
    actions: [ACTION.contact]
  },
  {
    keys: ['linkedin', 'instagram', 'social media', 'social channels', 'follow you', 'follow us', 'socials'],
    a: "You can follow CUS Solution on LinkedIn (linkedin.com/company/cus-solution) and Instagram (@cus_solution) for updates, insights, and openings. Our latest write-ups also live on the Insights blog.",
    actions: [ACTION.insights, ACTION.contact]
  },
  {
    keys: ['faq', 'faqs', 'frequently asked', 'common question', 'common questions', 'help center'],
    a: "You can find quick answers on our FAQ page \u2014 what we do, how engagements and pricing work, how to hire talent, and how to start a career with us. If your question isn't there, just ask me or reach the team directly.",
    actions: [ACTION.faq, ACTION.contact]
  },
  {
    keys: ['privacy', 'privacy policy', 'personal data', 'my data', 'data collected', 'data protection', 'cookies', 'tracking', 'gdpr request'],
    a: "Our Privacy Policy explains it in plain language: the contact and booking forms simply open your own email app with a pre-filled message (nothing is stored by the site), this assistant answers from a knowledge base in your browser, and the site runs no ad or analytics trackers today. Please avoid sharing sensitive personal data in chat or forms. To access or delete anything you've sent us, email info@cussolution.com.",
    actions: [ACTION.privacy, ACTION.contact]
  },
  {
    keys: ['terms', 'terms of use', 'terms of service', 'terms and conditions', 'legal terms', 'acceptable use', 'disclaimer', 'liability', 'copyright', 'reuse your content', 'quote your article'],
    a: "Our Terms of Use cover the ground rules for this site: use it for personal or business research, don't misuse the forms or this assistant, and treat articles and answers as general information rather than professional or legal advice. Short quotes from Insights articles are welcome with attribution and a link back. Nothing on the site is a job offer \u2014 offers always come in writing. Questions go to info@cussolution.com.",
    actions: [ACTION.terms, ACTION.privacy]
  },
];

// ------------------------------------------------------------
// RAG backend hook. Set ASSISTANT_CONFIG.ragEndpoint to a URL
// that accepts { query, history } and returns { answer, actions? }
// to route the assistant through a retrieval-augmented backend.
// While it is null, the assistant runs entirely on the local KB.
// ------------------------------------------------------------
const ASSISTANT_CONFIG = {
  ragEndpoint: null,   // e.g. 'https://api.cussolution.com/assistant'
  timeoutMs: 6000
};

async function queryRAG(q, history) {
  if (!ASSISTANT_CONFIG.ragEndpoint) return null;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ASSISTANT_CONFIG.timeoutMs);
    const res = await fetch(ASSISTANT_CONFIG.ragEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q, history: history }),
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    if (data && typeof data.answer === 'string' && data.answer.trim()) {
      return { text: data.answer, actions: Array.isArray(data.actions) ? data.actions : [] };
    }
    return null;
  } catch (_) {
    return null; // network/abort/parse — fall back to local KB
  }
}

// Follow-up question chips shown under an answer, chosen from the
// answer's primary action so suggestions stay on-topic.
const FOLLOWUPS = {
  'services.html': ['How do I hire talent?', 'What industries do you serve?', 'Book a consultation'],
  'industries.html': ['What services do you offer?', 'How does compliance work in regulated industries?', 'Book a consultation'],
  'careers.html': ['Tell me about students and new grads', 'What are the staffing models?', 'Contact the team'],
  'students.html': ['Explore careers', 'How do I build a portfolio?', 'Contact the team'],
  'booking.html': ['What services do you offer?', 'Contact the team', 'See the FAQ'],
  'contact.html': ['Book a consultation', 'What services do you offer?', 'See the FAQ'],
  'insights.html': ['What services do you offer?', 'Book a consultation'],
  'faq.html': ['What services do you offer?', 'Book a consultation'],
  'privacy.html': ['Contact the team', 'See the FAQ'],
  'terms.html': ['How is my data handled?', 'Contact the team']
};
function followupsFor(item) {
  const first = (item.actions || []).find(a => a && FOLLOWUPS[a.href]);
  return first ? FOLLOWUPS[first.href] : ['What services do you offer?', 'Book a consultation'];
}

// The conversation is kept in sessionStorage so it survives moving
// between pages (every page reloads the widget) and lasts until the
// browser tab is closed. Storage can be unavailable (private modes,
// blocked site data), so every access is guarded and the chat still
// works in memory without it.
const CHAT_STORE_KEY = 'cus-assistant-session-v1';
const CHAT_MAX_MESSAGES = 60;
const chatStore = {
  load() {
    try {
      const data = JSON.parse(sessionStorage.getItem(CHAT_STORE_KEY) || 'null');
      return data && Array.isArray(data.messages) ? data : null;
    } catch (_) { return null; }
  },
  save(data) {
    try { sessionStorage.setItem(CHAT_STORE_KEY, JSON.stringify(data)); } catch (_) { /* storage full or blocked */ }
  },
  clear() {
    try { sessionStorage.removeItem(CHAT_STORE_KEY); } catch (_) { /* ignore */ }
  }
};

const CHAT = {
  el: {},
  booted: false,
  history: [],
  transcript: [],   // [{ who, text, actions?, followups? }] — what is rendered
  init() {
    this.el.launcher = document.getElementById('chat-launcher');
    this.el.panel = document.getElementById('chat-panel');
    this.el.body = document.getElementById('chat-body');
    this.el.input = document.getElementById('chat-text');
    this.el.send = document.getElementById('chat-send');
    this.el.close = document.getElementById('chat-close');
    if (!this.el.launcher) return;

    this.el.launcher.addEventListener('click', () => this.toggle());
    this.el.close.addEventListener('click', () => this.toggle(false));
    this.el.send.addEventListener('click', () => this.submit());
    this.el.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.submit(); });
    document.querySelectorAll('.sugg').forEach(s =>
      s.addEventListener('click', () => { this.el.input.value = s.textContent; this.submit(); })
    );
    this.addResetButton();
    this.restore();
  },
  // Rebuild the conversation from this browser session, if there is one.
  restore() {
    const saved = chatStore.load();
    if (!saved || !saved.messages.length) return;
    this.booted = true;
    const last = saved.messages.length - 1;
    saved.messages.forEach((m, i) => {
      if (!m || typeof m.text !== 'string' || (m.who !== 'user' && m.who !== 'bot')) return;
      // Only the latest answer keeps its follow-up chips, as in a live chat.
      this.add(m.text, m.who, m.actions, i === last ? m.followups : null, true);
    });
    this.history = Array.isArray(saved.history) ? saved.history.slice(-CHAT_MAX_MESSAGES) : [];
    if (saved.open) this.toggle(true, true);
  },
  persist() {
    this.transcript = this.transcript.slice(-CHAT_MAX_MESSAGES);
    this.history = this.history.slice(-CHAT_MAX_MESSAGES);
    chatStore.save({
      messages: this.transcript,
      history: this.history,
      open: this.el.panel.classList.contains('open')
    });
  },
  addResetButton() {
    if (!this.el.close || document.getElementById('chat-reset')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'chat-reset';
    b.className = 'chat-reset';
    b.textContent = 'New chat';
    b.setAttribute('aria-label', 'Start a new conversation');
    b.addEventListener('click', () => this.reset());
    const group = document.createElement('div');
    group.className = 'chat-head-actions';
    this.el.close.parentNode.insertBefore(group, this.el.close);
    group.appendChild(b);
    group.appendChild(this.el.close);
  },
  reset() {
    chatStore.clear();
    this.transcript = [];
    this.history = [];
    this.el.body.innerHTML = '';
    this.booted = false;
    this.toggle(true);
  },
  toggle(force, restoring) {
    const open = force !== undefined ? force : !this.el.panel.classList.contains('open');
    this.el.panel.classList.toggle('open', open);
    if (open && !this.booted) {
      this.booted = true;
      this.bot("Hi! I'm the CUS Solution assistant. I can answer questions about our services, industries, and careers — and help you book a consultation or reach the team. What can I help you with?");
    }
    // Reopened after a page change: don't steal focus from the new page.
    if (open && !restoring) setTimeout(() => this.el.input.focus(), 250);
    this.persist();
  },
  add(text, who, actions, followups, restoring) {
    const m = document.createElement('div');
    m.className = 'msg ' + who;
    const t = document.createElement('span');
    t.textContent = text;
    m.appendChild(t);
    if (actions && actions.length) {
      const wrap = document.createElement('div');
      wrap.className = 'chat-actions';
      actions.forEach(act => {
        if (!act || !act.href || !act.label) return;
        const a = document.createElement('a');
        a.className = 'chat-action' + (act.style === 'secondary' ? ' secondary' : '');
        a.href = act.href;
        a.textContent = act.label;
        wrap.appendChild(a);
      });
      if (wrap.childNodes.length) m.appendChild(wrap);
    }
    if (followups && followups.length) {
      const fw = document.createElement('div');
      fw.className = 'chat-followups';
      followups.forEach(f => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sugg';
        b.textContent = f;
        b.addEventListener('click', () => {
          this.clearFollowups();
          this.el.input.value = f; this.submit();
        });
        fw.appendChild(b);
      });
      m.appendChild(fw);
    }
    this.el.body.appendChild(m);
    this.el.body.scrollTop = this.el.body.scrollHeight;
    // Record real messages (not the typing indicator) so they survive navigation.
    if (text) {
      this.transcript.push({ who, text, actions: actions || [], followups: followups || [] });
      if (!restoring) this.persist();
    }
    return m;
  },
  bot(text, actions, followups) { this.add(text, 'bot', actions, followups); },
  clearFollowups() {
    document.querySelectorAll('.chat-followups').forEach(n => n.remove());
    this.transcript.forEach(m => { m.followups = []; });
  },
  matchKB(q) {
    const ql = q.toLowerCase();
    let best = null, bestScore = 0;
    for (const item of CUS_KB) {
      // Weight each hit by its word count so specific multi-word keys
      // ("cloud cost", "contract to hire") outrank broad single words.
      const score = item.keys.reduce((s, k) => s + (ql.includes(k) ? k.trim().split(/\s+/).length : 0), 0);
      if (score > bestScore) { bestScore = score; best = item; }
    }
    if (best && bestScore > 0) return { text: best.a, actions: best.actions || [], followups: followupsFor(best) };
    return {
      text: "Great question. I keep answers grounded in CUS Solution's work, so I can't speak to that specifically — but our team can. You can book a consultation or reach them at info@cussolution.com / +1 (307) 313-5867. Meanwhile, I can help with our services, industries, careers, or hiring talent.",
      actions: [ACTION.book, ACTION.contact]
    };
  },
  async respond(q) {
    // Try the RAG backend first when configured; fall back to the local KB.
    const rag = await queryRAG(q, this.history.slice(-6));
    return rag || this.matchKB(q);
  },
  submit() {
    const q = this.el.input.value.trim();
    if (!q) return;
    this.history.push({ role: 'user', text: q });
    this.add(q, 'user');
    this.el.input.value = '';
    const typing = this.add('', 'bot');
    typing.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';
    const started = Date.now();
    this.respond(q).then(reply => {
      const wait = Math.max(0, 500 - (Date.now() - started));
      setTimeout(() => {
        typing.remove();
        this.clearFollowups();
        this.history.push({ role: 'assistant', text: reply.text });
        this.bot(reply.text, reply.actions, reply.followups);
      }, wait);
    });
  }
};
document.addEventListener('DOMContentLoaded', () => CHAT.init());

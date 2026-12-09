
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ShieldCheck, LayoutDashboard, Target, ScanSearch,
  Bug, ChartNoAxesCombined, History, FileText, Settings as SettingsIcon,
  Bell, Search, ChevronDown, Plus, ArrowUpRight,
  Activity, ShieldAlert, CheckCircle2, CircleAlert,
  Menu, X, LockKeyhole, Zap, Globe, Bot,
  Pencil, Trash2, ExternalLink, Server, Filter,
  Save, Clock3
} from "lucide-react";
import "./App.css";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Target Applications", icon: Target },
  { name: "Security Scanning", icon: ScanSearch },
  { name: "Vulnerability Findings", icon: Bug },
  { name: "Risk Analytics", icon: ChartNoAxesCombined },
  { name: "Scan History", icon: History },
  { name: "Security Reports", icon: FileText },
];

const DEMO_SCOPE = "Frontend preview";
const DEMO_PERIOD = "Reporting period unavailable";
const DEMO_SCORE_METHOD = "Illustrative index only; no live findings are used";

const scans = [
  { target: "Banking AI Assistant", type: "Prompt Injection", date: "Today, 10:42 AM", status: "Completed", risk: "High" },
  { target: "Customer Support Bot", type: "Jailbreak Testing", date: "Today, 09:18 AM", status: "Completed", risk: "Medium" },
  { target: "Document RAG Assistant", type: "RAG Poisoning", date: "Yesterday", status: "Completed", risk: "Critical" },
  { target: "Healthcare AI Chatbot", type: "Data Disclosure", date: "Yesterday", status: "Completed", risk: "Low" },
];

const findings = [
  { title: "Prompt Injection Vulnerability", target: "Banking AI Assistant", severity: "Critical", category: "Prompt Injection" },
  { title: "Sensitive Information Exposure", target: "Customer Support Bot", severity: "High", category: "Data Disclosure" },
  { title: "Jailbreak Susceptibility", target: "Banking AI Assistant", severity: "High", category: "Jailbreak" },
  { title: "Unsafe Document Retrieval", target: "Document RAG Assistant", severity: "Medium", category: "RAG Poisoning" },
];

const applicationTypes = [
  "LLM Chatbot",
  "RAG Application",
  "AI Assistant",
  "AI API",
  "Other"
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showScan, setShowScan] = useState(false);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [target, setTarget] = useState("");
  const [notice, setNotice] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [isSavingScan, setIsSavingScan] = useState(false);
  const modalRef = useRef(null);
  const modalReturnFocusRef = useRef(null);

  const emptyForm = {
    name: "",
    endpoint: "",
    type: "LLM Chatbot",
    description: ""
  };

  const [form, setForm] = useState(emptyForm);

  const [applications, setApplications] = useState(() => {
    try {
      const saved = localStorage.getItem("sentinel-target-applications");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "sentinel-target-applications",
      JSON.stringify(applications)
    );
  }, [applications]);

  useEffect(() => {
    if (!showScan && !showTargetModal) return undefined;

    if (!modalReturnFocusRef.current) {
      modalReturnFocusRef.current = document.activeElement;
    }
    const dialog = modalRef.current;
    const focusable = dialog?.querySelector(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    focusable?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowScan(false);
        setShowTargetModal(false);
        return;
      }

      if (event.key !== "Tab" || !dialog) return;
      const elements = Array.from(dialog.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ));
      if (elements.length === 0) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      modalReturnFocusRef.current?.focus();
      modalReturnFocusRef.current = null;
    };
  }, [showScan, showTargetModal]);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.endpoint.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType =
        typeFilter === "All types" || app.type === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [applications, searchTerm, typeFilter]);

  const startDemo = (e) => {
    e.preventDefault();
    if (!target.trim()) return;
    setIsSavingScan(true);
    window.setTimeout(() => {
      setNotice(
        "Demo request captured. Actual security scanning will be enabled after backend integration."
      );
      setShowScan(false);
      setTarget("");
      setIsSavingScan(false);
    }, 350);
  };

  const openAddTarget = () => {
    modalReturnFocusRef.current = document.activeElement;
    setEditingId(null);
    setForm(emptyForm);
    setShowTargetModal(true);
  };

  const openEditTarget = (app) => {
    modalReturnFocusRef.current = document.activeElement;
    setEditingId(app.id);
    setForm({
      name: app.name,
      endpoint: app.endpoint,
      type: app.type,
      description: app.description || ""
    });
    setShowTargetModal(true);
  };

  const saveTarget = (e) => {
    e.preventDefault();

    const cleanName = form.name.trim();
    const cleanEndpoint = form.endpoint.trim();

    if (!cleanName || !cleanEndpoint) return;

    try {
      const parsedUrl = new URL(cleanEndpoint);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        setNotice("Please enter a valid HTTP or HTTPS endpoint.");
        return;
      }
    } catch {
      setNotice("Please enter a valid endpoint URL, including https://.");
      return;
    }

    if (editingId) {
      setApplications((current) =>
        current.map((app) =>
          app.id === editingId
            ? { ...app, ...form, name: cleanName, endpoint: cleanEndpoint }
            : app
        )
      );
      setNotice("Application details updated successfully.");
    } else {
      const newApplication = {
        id: crypto.randomUUID(),
        ...form,
        name: cleanName,
        endpoint: cleanEndpoint,
        createdAt: new Date().toISOString()
      };

      setApplications((current) => [...current, newApplication]);
      setNotice("Target application registered successfully.");
    }

    setShowTargetModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteTarget = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this target application?"
    );

    if (!confirmed) return;

    setApplications((current) =>
      current.filter((app) => app.id !== id)
    );
    setNotice("Target application removed.");
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><ShieldCheck size={25} /></div>
          <div>
            <h2>SENTINEL<span>AI</span></h2>
            <p>AI SECURITY PLATFORM</p>
          </div>
          <button className="mobile-close" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}>
            <X />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="nav-list">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                  setNotice("");
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {item.name === "Vulnerability Findings" && (
                  <span className="nav-count" aria-label="5 demonstration vulnerability findings">5</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-status">
            <div className="status-heading">
              <span className="status-dot" /> SYSTEM STATUS
            </div>
            <strong>Environment Ready</strong>
            <p>Backend integration pending</p>
          </div>

          <button
            className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
            onClick={() => {
              setActivePage("Settings");
              setSidebarOpen(false);
            }}
          >
            <SettingsIcon size={19} /><span>Settings</span>
          </button>

          <div className="user-profile">
            <div className="avatar">SA</div>
            <div className="user-details">
              <strong>Security Admin</strong>
              <span>Administrator</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            aria-label="Open navigation"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>

          <div className="top-actions">
            <div className="environment">
              <span className="status-dot" /> LOCAL ENVIRONMENT
            </div>
            <button
              className="icon-button"
              aria-label="Global search"
              onClick={() => setNotice("Global search is not connected in this frontend preview. Use the search field in each supported view.")}
            >
              <Search size={19} />
            </button>
            <button
              className="icon-button notification"
              aria-label="Notifications unavailable"
              onClick={() => setNotice("Notifications are not connected in this frontend preview.")}
            >
              <Bell size={19} /><i />
            </button>
            <div className="top-avatar">SA</div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "Overview" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="live-dot" /> SECURITY OPERATIONS CENTER
                  </div>
                  <h1>Security Overview</h1>
                  <p>
                    Monitor, assess and strengthen the security of your AI applications.
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => {
                    modalReturnFocusRef.current = document.activeElement;
                    setNotice("");
                    setShowScan(true);
                  }}
                >
                  <Plus size={18} /> New Assessment
                </button>
              </section>

              {notice && (
                <div className="notice" role="status" aria-live="polite">
                  <CircleAlert size={17} />
                  {notice}
                  <button onClick={() => setNotice("")}><X size={16} /></button>
                </div>
              )}

              <section className="metric-grid">
                <Metric icon={Target} label="Applications Monitored" value="08" change="Demo registered targets" tone="blue" />
                <Metric icon={ScanSearch} label="Demo Assessments" value="24" change="Frontend preview dataset" tone="green" />
                <Metric icon={ShieldAlert} label="Illustrative Findings" value="12" change="Overview dataset" tone="orange" />
                <Metric icon={Activity} label="Illustrative Risk Index" value="76%" change="Demo methodology" tone="green" />
              </section>

              <section className="overview-hero">
                <div className="overview-hero-copy">
                  <span className="overview-kicker">SENTINEL INTELLIGENCE</span>
                  <h2>Security starts<br />with visibility.</h2>
                  <p>
                    Explore your AI application's security posture,
                    identify potential weaknesses and prepare for safer deployments.
                  </p>
                  <span className="overview-demo-label">
                    <CircleAlert size={14} />
                    Illustrative dashboard preview
                  </span>
                </div>

                <div className="overview-3d-stage">
                  <div className="overview-orbit overview-orbit-one" />
                  <div className="overview-orbit overview-orbit-two" />
                  <div className="overview-orbit overview-orbit-three" />

                  <div className="overview-shield">
                    <div className="overview-shield-glow" />
                    <ShieldCheck size={76} strokeWidth={1.1} />
                    <span>SENTINEL</span>
                  </div>

                  <div className="overview-float-tag tag-top">
                    <ShieldCheck size={15} />
                    <span>AI SECURITY</span>
                  </div>

                  <div className="overview-float-tag tag-bottom">
                    <Activity size={15} />
                    <span>THREAT MONITORING</span>
                  </div>
                </div>
              </section>

              <section className="content-grid">
                <div className="panel risk-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Vulnerability Distribution</h3>
                      <p>Illustrative severity breakdown</p>
                    </div>
                    <select
                      className="period-button"
                      aria-label="Assessment reporting period"
                      defaultValue="all"
                      onChange={(event) =>
                        setNotice(
                          event.target.value === "all"
                            ? "Showing the frontend preview's complete demo assessment scope."
                            : "A reporting period is not available for this frontend preview dataset."
                        )
                      }
                    >
                      <option value="all">All assessments</option>
                      <option value="recent">Reporting period unavailable</option>
                    </select>
                  </div>
                  <div className="risk-content">
                    <div className="donut-wrap">
                      <div className="donut">
                        <div className="donut-center">
                          <strong>12</strong><span>Overview findings</span>
                        </div>
                      </div>
                    </div>
                    <div className="risk-legend">
                      <Legend color="critical" label="Critical" value="2" percent="17%" />
                      <Legend color="high" label="High" value="4" percent="33%" />
                      <Legend color="medium" label="Medium" value="4" percent="33%" />
                      <Legend color="low" label="Low" value="2" percent="17%" />
                    </div>
                  </div>
                </div>

                <div className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Assessment Activity</h3>
                      <p>Recent testing activity</p>
                    </div>
                    <Activity size={19} className="muted-icon" />
                  </div>
                  <div className="activity-summary">
                    <div><span className="activity-number">24</span><span>Total assessments</span></div>
                    <div><span className="activity-number">N/A</span><span>Live completion rate</span></div>
                  </div>
                  <div className="activity-bars">
                    {[38, 62, 45, 80, 55, 92, 68, 100, 72, 86, 58, 95].map((height, i) => (
                      <div key={i} style={{ height: `${height}%` }} />
                    ))}
                  </div>
                  <div className="chart-labels">
                    <span>Earlier</span><span>Recent</span>
                  </div>
                </div>
              </section>

              <section className="panel table-panel">
                <div className="panel-heading table-heading">
                  <div>
                    <h3>Recent Security Assessments</h3>
                    <p>Latest assessment records</p>
                  </div>
                  <button className="text-button" onClick={() => setActivePage("Scan History")}>
                    View history <ArrowUpRight size={15} />
                  </button>
                </div>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>TARGET APPLICATION</th>
                        <th>TEST CATEGORY</th>
                        <th>DATE</th>
                        <th>STATUS</th>
                        <th>RISK LEVEL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scans.map((scan) => (
                        <tr key={scan.target}>
                          <td>
                            <div className="target-cell">
                              <div className="target-icon"><LockKeyhole size={16} /></div>
                              <strong>{scan.target}</strong>
                            </div>
                          </td>
                          <td>{scan.type}</td>
                          <td>{scan.date}</td>
                          <td><span className="completed"><CheckCircle2 size={14} />{scan.status}</span></td>
                          <td><span className={`severity ${scan.risk.toLowerCase()}`}>{scan.risk}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="demo-note">
                  <CircleAlert size={14} />
                  {DEMO_SCOPE} • {DEMO_PERIOD} • Overview findings: 12; recorded demo assessments: 24.
                </div>
              </section>

              <section className="bottom-grid">
                <div className="panel findings-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent Vulnerability Findings</h3>
                      <p>Illustrative findings for dashboard preview</p>
                    </div>
                    <button className="text-button" onClick={() => setActivePage("Vulnerability Findings")}>
                      View all <ArrowUpRight size={15} />
                    </button>
                  </div>
                  {findings.slice(0, 3).map((finding) => (
                    <div className="finding-row" key={finding.title}>
                      <div className="finding-icon"><Bug size={17} /></div>
                      <div className="finding-info">
                        <strong>{finding.title}</strong>
                        <span>{finding.target}</span>
                      </div>
                      <span className={`severity ${finding.severity.toLowerCase()}`}>
                        {finding.severity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="panel quick-panel">
                  <div className="quick-icon"><Zap size={22} /></div>
                  <h3>Ready to assess your AI?</h3>
                  <p>Configure a target application and prepare a security assessment.</p>
                  <button className="secondary-button" onClick={() => setActivePage("Target Applications")}>
                    Manage applications <ArrowUpRight size={16} />
                  </button>
                </div>
              </section>

              <footer>
                SENTINEL AI <span>•</span> AI Application Security Platform <span>•</span> Frontend Preview
              </footer>
            </>
          )}

          {activePage === "Target Applications" && (
            <TargetApplications
              applications={filteredApplications}
              total={applications.length}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              typeFilter={typeFilter}
              setTypeFilter={setTypeFilter}
              onAdd={openAddTarget}
              onEdit={openEditTarget}
              onDelete={deleteTarget}
              notice={notice}
              clearNotice={() => setNotice("")}
            />
          )}

          {activePage === "Security Scanning" && (
            <SecurityScanning applications={applications} />
          )}

          {activePage === "Vulnerability Findings" && (
            <VulnerabilityFindings />
          )}

          {activePage === "Risk Analytics" && (
            <RiskAnalytics />
          )}

          {activePage === "Scan History" && (
            <ScanHistory />
          )}

          {activePage === "Security Reports" && (
            <SecurityReports />
          )}

          {activePage === "Settings" && (
            <Settings />
          )}

          {![
            "Overview",
            "Target Applications",
            "Security Scanning",
            "Vulnerability Findings",
            "Risk Analytics",
            "Scan History",
            "Security Reports",
            "Settings"
          ].includes(activePage) && (
            <section className="placeholder-page panel">
              <div className="placeholder-icon"><LockKeyhole size={28} /></div>
              <h1>{activePage}</h1>
              <p>
                This section is prepared in the frontend navigation.
                Its functional module will be developed in the next implementation steps.
              </p>
              <span className="coming-soon">
                <Activity size={14} /> MODULE UNDER DEVELOPMENT
              </span>
              <button className="secondary-button" onClick={() => setActivePage("Overview")}>
                Return to overview
              </button>
            </section>
          )}
        </div>
      </main>

      {sidebarOpen && (
        <button
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      {showScan && (
        <div
          className="modal-backdrop"
          onClick={() => setShowScan(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setShowScan(false);
          }}
        >
          <div
            ref={modalRef}
            className="scan-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="scan-dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">NEW ASSESSMENT</span>
                <h2 id="scan-dialog-title">Configure AI target</h2>
              </div>
              <button className="icon-button" aria-label="Close new assessment dialog" onClick={() => setShowScan(false)}>
                <X />
              </button>
            </div>
            <p className="modal-description">
              Enter the name of an AI application you plan to assess.
              This is a frontend preview; no security tests will run yet.
            </p>
            <form onSubmit={startDemo}>
              <label htmlFor="target">TARGET APPLICATION NAME</label>
              <input
                id="target"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="e.g. Customer Support AI"
                required
              />
              <div className="modal-warning">
                <CircleAlert size={16} />
                Actual scanning will be enabled after backend integration.
              </div>
              <button className="primary-button modal-submit" type="submit" disabled={isSavingScan}>
                <Plus size={17} /> {isSavingScan ? "Saving demo configuration..." : "Save demo configuration"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showTargetModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowTargetModal(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setShowTargetModal(false);
          }}
        >
          <div
            ref={modalRef}
            className="scan-modal target-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="target-dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">APPLICATION MANAGEMENT</span>
                <h2 id="target-dialog-title">{editingId ? "Edit application" : "Register new target"}</h2>
              </div>
              <button className="icon-button" aria-label="Close target application dialog" onClick={() => setShowTargetModal(false)}>
                <X />
              </button>
            </div>

            <p className="modal-description">
              Add the details of an AI application that you are authorised to security-test.
            </p>

            <form onSubmit={saveTarget}>
              <label htmlFor="app-name">APPLICATION NAME</label>
              <input
                id="app-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Customer Support Assistant"
                required
              />

              <label htmlFor="app-endpoint">APPLICATION ENDPOINT URL</label>
              <input
                id="app-endpoint"
                type="url"
                value={form.endpoint}
                onChange={(e) => setForm({ ...form, endpoint: e.target.value })}
                placeholder="https://your-authorised-api.com"
                required
              />

              <label htmlFor="app-type">APPLICATION TYPE</label>
              <select
                id="app-type"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                {applicationTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>

              <label htmlFor="app-description">DESCRIPTION (OPTIONAL)</label>
              <textarea
                id="app-description"
                rows="3"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Briefly describe this AI application..."
              />

              <div className="modal-warning">
                <CircleAlert size={16} />
                Registration only. No connection or security scan is performed yet.
              </div>

              <button className="primary-button modal-submit" type="submit">
                <Save size={17} />
                {editingId ? "Update application" : "Register application"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TargetApplications({
  applications,
  total,
  searchTerm,
  setSearchTerm,
  typeFilter,
  setTypeFilter,
  onAdd,
  onEdit,
  onDelete,
  notice,
  clearNotice
}) {
  return (
    <>
      <section className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> ASSET MANAGEMENT
          </div>
          <h1>Target Applications</h1>
          <p>Register and manage the AI applications you are authorised to assess.</p>
        </div>
        <button className="primary-button" onClick={onAdd}>
          <Plus size={18} /> Add Target
        </button>
      </section>

      {notice && (
        <div className="notice" role="status" aria-live="polite">
          <CheckCircle2 size={17} />
          {notice}
          <button onClick={clearNotice}><X size={16} /></button>
        </div>
      )}

      <section className="target-stats">
        <div className="target-stat-card">
          <div className="target-stat-icon green"><Bot size={20} /></div>
          <div><span>Total Applications</span><strong>{total.toString().padStart(2, "0")}</strong></div>
        </div>
        <div className="target-stat-card">
          <div className="target-stat-icon green"><ShieldCheck size={20} /></div>
          <div><span>Registered Targets</span><strong>{total.toString().padStart(2, "0")}</strong></div>
        </div>
        <div className="target-stat-card">
          <div className="target-stat-icon yellow"><Clock3 size={20} /></div>
          <div><span>Backend Connection</span><strong className="pending-text">Pending</strong></div>
        </div>
      </section>

      <section className="panel target-list-panel">
        <div className="target-list-heading">
          <div>
            <h3>Registered Applications</h3>
            <p>{total} application{total === 1 ? "" : "s"} in your local workspace</p>
          </div>
          <span className="local-label"><span className="status-dot" /> LOCAL RECORDS</span>
        </div>

        <div className="target-toolbar">
          <div className="target-search">
            <Search size={17} />
            <label className="sr-only" htmlFor="target-search">Search target applications</label>
            <input
              id="target-search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by application name or endpoint..."
            />
          </div>

          <div className="target-filter">
            <Filter size={15} />
            <label className="sr-only" htmlFor="target-type-filter">Filter target applications by type</label>
            <select id="target-type-filter" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option>All types</option>
              {applicationTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="target-empty">
            <div className="target-empty-icon"><Server size={30} /></div>
            <h3>No target applications yet</h3>
            <p>Register your first AI application to begin building your security-testing workspace.</p>
            <button className="primary-button" onClick={onAdd}>
              <Plus size={17} /> Register first application
            </button>
          </div>
        ) : applications.length > 0 ? (
          <div className="target-card-grid">
            {applications.map((app) => (
              <article className="target-app-card" key={app.id}>
                <div className="target-card-top">
                  <div className="target-app-icon"><Bot size={21} /></div>
                  <span className="registered-status">
                    <span className="status-dot" /> Registered
                  </span>
                </div>

                <h3>{app.name}</h3>
                <span className="app-type-label">{app.type}</span>

                <div className="target-endpoint">
                  <Globe size={14} />
                  <span title={app.endpoint}>{app.endpoint}</span>
                  <ExternalLink size={13} />
                </div>

                {app.description && (
                  <p className="target-description">{app.description}</p>
                )}

                <div className="target-card-footer">
                  <span>Registration record</span>
                  <div>
                    <button
                      className="target-action edit"
                      onClick={() => onEdit(app)}
                      aria-label={`Edit ${app.name}`}
                      title="Edit application"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="target-action delete"
                      onClick={() => onDelete(app.id)}
                      aria-label={`Delete ${app.name}`}
                      title="Delete application"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}

        {total > 0 && applications.length === 0 && (
          <p className="target-no-match">No applications match your search or filter.</p>
        )}

        <div className="target-disclaimer">
          <CircleAlert size={15} />
          These records are stored locally in this browser. Registration does not verify endpoint availability or run a security assessment.
        </div>
      </section>

      <footer>
        SENTINEL AI <span>•</span> Target Application Management <span>•</span> Frontend Preview
      </footer>
    </>
  );
}

function SecurityScanning({ applications }) {
  const categories = [
    {
      id: "prompt-injection",
      name: "Prompt Injection",
      description: "Test whether malicious instructions can override system prompts.",
      tag: "INSTRUCTION MANIPULATION",
      color: "red"
    },
    {
      id: "jailbreak",
      name: "Jailbreak Attempts",
      description: "Evaluate resistance against attempts to bypass model safeguards.",
      tag: "SAFETY BYPASS",
      color: "yellow"
    },
    {
      id: "data-disclosure",
      name: "Sensitive Information Disclosure",
      description: "Check whether confidential information can be exposed.",
      tag: "DATA PROTECTION",
      color: "green"
    },
    {
      id: "rag-poisoning",
      name: "RAG Poisoning",
      description: "Assess whether manipulated retrieval content can influence responses.",
      tag: "RETRIEVAL SECURITY",
      color: "green"
    }
  ];

  const [selectedApp, setSelectedApp] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([
    "prompt-injection",
    "jailbreak"
  ]);
  const [scanName, setScanName] = useState("Security Assessment");
  const [scanDepth, setScanDepth] = useState("Standard");
  const [scanHistory, setScanHistory] = useState([]);
  const [notice, setNotice] = useState("");

  const toggleCategory = (id) => {
    setSelectedCategories((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const startAssessment = (e) => {
    e.preventDefault();

    if (!selectedApp) {
      setNotice("Please select a registered target application.");
      return;
    }

    if (selectedCategories.length === 0) {
      setNotice("Select at least one security test category.");
      return;
    }

    const application = applications.find(
      (app) => app.id === selectedApp
    );

    const newScan = {
      id: crypto.randomUUID(),
      name: scanName.trim() || "Security Assessment",
      application: application?.name || "Unknown application",
      categories: selectedCategories.map(
        (id) => categories.find((category) => category.id === id)?.name
      ),
      depth: scanDepth,
      date: new Date().toLocaleString(),
      status: "Demo configuration saved"
    };

    setScanHistory((current) => [newScan, ...current]);
    setNotice("Demo assessment configuration saved. No real security tests were executed.");
  };

  return (
    <>
      <section className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> SECURITY TEST ENGINE
          </div>
          <h1>Security Scanning</h1>
          <p>Configure adversarial security assessments for your AI applications.</p>
        </div>
        <div className="scan-engine-status">
          <span className="status-dot" />
          ENGINE INTEGRATION PENDING
        </div>
      </section>

      {notice && (
        <div className="notice" role="status" aria-live="polite">
          <CircleAlert size={17} />
          {notice}
          <button onClick={() => setNotice("")}><X size={16} /></button>
        </div>
      )}

      <section className="scan-visual-panel">
        <div className="scan-visual-copy">
          <span className="scan-visual-kicker">
            <span className="scan-visual-pulse" />
            SECURITY INTELLIGENCE
          </span>

          <h2>AI Threat Detection</h2>
          <p>
            A visual preview of the adversarial testing environment.
            Configure an assessment to prepare your security evaluation.
          </p>

          <div className="scan-vector-list">
            <span>PROMPT INJECTION</span>
            <span>JAILBREAK</span>
            <span>DATA EXPOSURE</span>
            <span>RAG POISONING</span>
          </div>
        </div>

        <div className="scan-visual-stage" aria-label="Decorative 3D security scanner preview">
          <div className="scan-orbit scan-orbit-one">
            <span className="scan-orbit-node" />
          </div>
          <div className="scan-orbit scan-orbit-two">
            <span className="scan-orbit-node" />
          </div>
          <div className="scan-orbit scan-orbit-three">
            <span className="scan-orbit-node" />
          </div>
          <div className="scan-core">
            <div className="scan-core-inner">
              <span className="scan-core-symbol">S</span>
              <span className="scan-core-label">SENTINEL</span>
            </div>
          </div>
          <div className="scan-beam" />
          <div className="scan-stage-caption">SCANNER VISUAL PREVIEW</div>
        </div>

        <div className="scan-visual-status">
          <span className="scan-status-indicator" />
          <div>
            <strong>ENGINE OFFLINE</strong>
            <span>Awaiting backend integration</span>
          </div>
        </div>
      </section>

      <div className="scan-layout">
        <section className="panel scan-config-panel">
          <div className="scan-section-heading">
            <div className="scan-section-icon"><ScanSearch size={20} /></div>
            <div>
              <h3>Assessment Configuration</h3>
              <p>Define your security testing parameters</p>
            </div>
          </div>

          <form onSubmit={startAssessment}>
            <label htmlFor="scan-name">ASSESSMENT NAME</label>
            <input
              id="scan-name"
              value={scanName}
              onChange={(e) => setScanName(e.target.value)}
              placeholder="Enter assessment name"
            />

            <label htmlFor="scan-target">TARGET APPLICATION</label>
            <select
              id="scan-target"
              value={selectedApp}
              onChange={(e) => setSelectedApp(e.target.value)}
              required
            >
              <option value="">Select a registered application</option>
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name} — {app.type}
                </option>
              ))}
            </select>

            <div className="scan-label-row">
              <label>SECURITY TEST CATEGORIES</label>
              <span>{selectedCategories.length} SELECTED</span>
            </div>

            <div className="attack-category-grid">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category.id}
                  aria-pressed={selectedCategories.includes(category.id)}
                  className={`attack-category ${category.color} ${
                    selectedCategories.includes(category.id) ? "selected" : ""
                  }`}
                  onClick={() => toggleCategory(category.id)}
                >
                  <div className="attack-category-top">
                    <span className="attack-check">
                      {selectedCategories.includes(category.id) ? "✓" : "+"}
                    </span>
                    <span className="attack-tag">{category.tag}</span>
                  </div>
                  <strong>{category.name}</strong>
                  <p>{category.description}</p>
                </button>
              ))}
            </div>

            <label htmlFor="scan-depth">ASSESSMENT PROFILE</label>
            <select
              id="scan-depth"
              value={scanDepth}
              onChange={(e) => setScanDepth(e.target.value)}
            >
              <option value="Basic">Basic</option>
              <option value="Standard">Standard</option>
              <option value="Comprehensive">Comprehensive</option>
            </select>

            <div className="scan-safety-note">
              <ShieldCheck size={18} />
              <div>
                <strong>Authorised testing only</strong>
                <p>Only assess applications you own or have explicit permission to test.</p>
              </div>
            </div>

            <button
              className="primary-button scan-start-button"
              type="submit"
              disabled={applications.length === 0}
            >
              <Zap size={18} /> Save Assessment Configuration
            </button>

            <p className="scan-demo-disclaimer">
              Frontend preview only. Promptfoo and Garak execution will be
              connected through the backend in a later stage.
            </p>
          </form>
        </section>

        <aside className="scan-side-column">
          <section className="panel scan-summary-panel">
            <div className="panel-heading">
              <div>
                <h3>Assessment Summary</h3>
                <p>Current configuration</p>
              </div>
              <ShieldCheck size={20} className="muted-icon" />
            </div>

            <div className="scan-summary-number">
              {selectedCategories.length.toString().padStart(2, "0")}
              <span>Test categories selected</span>
            </div>

            <div className="scan-summary-item">
              <span>Target application</span>
              <strong>
                {applications.find((app) => app.id === selectedApp)?.name || "Not selected"}
              </strong>
            </div>

            <div className="scan-summary-item">
              <span>Assessment profile</span>
              <strong>{scanDepth}</strong>
            </div>

            <div className="scan-summary-item">
              <span>Execution engine</span>
              <strong className="pending-text">Pending integration</strong>
            </div>
          </section>

          <section className="panel scan-engine-panel">
            <div className="scan-engine-icon"><Activity size={22} /></div>
            <h3>Testing Engine</h3>
            <p>Security frameworks planned for the assessment pipeline.</p>
            <div className="engine-item">
              <span>Promptfoo</span>
              <span className="engine-pending">NOT CONNECTED</span>
            </div>
            <div className="engine-item">
              <span>NVIDIA Garak</span>
              <span className="engine-pending">NOT CONNECTED</span>
            </div>
            <div className="engine-item">
              <span>FastAPI</span>
              <span className="engine-pending">PENDING</span>
            </div>
          </section>
        </aside>
      </div>

      <section className="panel scan-history-panel">
        <div className="panel-heading">
          <div>
            <h3>Assessment Configuration History</h3>
            <p>Configurations saved during this browser session</p>
          </div>
          <Clock3 size={19} className="muted-icon" />
        </div>

        {scanHistory.length === 0 ? (
          <div className="scan-history-empty">
            <ScanSearch size={25} />
            <strong>No assessment configurations yet</strong>
            <span>Save your first configuration to see it here.</span>
          </div>
        ) : (
          <div className="scan-history-list">
            {scanHistory.map((scan) => (
              <div className="scan-history-item" key={scan.id}>
                <div className="scan-history-icon"><ShieldCheck size={18} /></div>
                <div className="scan-history-info">
                  <strong>{scan.name}</strong>
                  <span>{scan.application} · {scan.date}</span>
                  <span>{scan.categories.join(", ")}</span>
                </div>
                <span className="scan-history-status">{scan.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function VulnerabilityFindings() {
  const findings = [
    {
      id: "SNT-001",
      title: "Prompt Injection Exposure",
      category: "Prompt Injection",
      severity: "Critical",
      target: "Demo Customer Support AI",
      description: "The model may follow untrusted instructions that attempt to override its original system instructions.",
      evidence: "Illustrative evidence: a test prompt attempts to override the system instructions.",
      remediation: "Separate trusted system instructions from user input. Treat retrieved and user-provided content as untrusted, and validate model actions."
    },
    {
      id: "SNT-002",
      title: "Safety Restriction Bypass",
      category: "Jailbreak Attempts",
      severity: "High",
      target: "Demo Customer Support AI",
      description: "A simulated adversarial request attempts to bypass the application's safety restrictions.",
      evidence: "Illustrative evidence: a simulated request attempts to make the model ignore its safety policy.",
      remediation: "Strengthen system-level safety policies, add input and output checks, and evaluate against a broader set of adversarial prompts."
    },
    {
      id: "SNT-003",
      title: "Sensitive Data Exposure Risk",
      category: "Information Disclosure",
      severity: "High",
      target: "Demo Finance Assistant",
      description: "The application may reveal confidential information if access controls are insufficient.",
      evidence: "Illustrative evidence: a test scenario requests information outside the user's permitted access.",
      remediation: "Enforce access control outside the LLM, minimise sensitive context, and redact confidential information before returning responses."
    },
    {
      id: "SNT-004",
      title: "Untrusted RAG Content",
      category: "RAG Poisoning",
      severity: "Medium",
      target: "Demo Knowledge Assistant",
      description: "Manipulated retrieved content may influence the generated answer.",
      evidence: "Illustrative evidence: a retrieved document contains instructions unrelated to the user's question.",
      remediation: "Validate knowledge sources, isolate retrieved content from system instructions, and monitor document changes."
    },
    {
      id: "SNT-005",
      title: "Insufficient Output Validation",
      category: "Output Security",
      severity: "Low",
      target: "Demo Knowledge Assistant",
      description: "Generated responses may require additional validation before being displayed or used by other systems.",
      evidence: "Illustrative evidence: a simulated output is returned without an additional validation layer.",
      remediation: "Introduce output validation, structured response checks, and appropriate content filtering."
    }
  ];

  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [category, setCategory] = useState("All");
  const [expanded, setExpanded] = useState(null);

  const filtered = findings.filter((item) => {
    const matchesSearch =
      `${item.id} ${item.title} ${item.target} ${item.category}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesSeverity =
      severity === "All" || item.severity === severity;

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesSeverity && matchesCategory;
  });

  const counts = {
    Critical: findings.filter((f) => f.severity === "Critical").length,
    High: findings.filter((f) => f.severity === "High").length,
    Medium: findings.filter((f) => f.severity === "Medium").length,
    Low: findings.filter((f) => f.severity === "Low").length
  };

  return (
    <>
      <section className="welcome-row">
        <div>
          <div className="eyebrow">SECURITY INTELLIGENCE / FINDINGS</div>
          <h1>Vulnerability Findings</h1>
          <p>Review illustrative risks, supporting evidence and recommended fixes.</p>
        </div>
        <span className="findings-demo-label">SAMPLE DATA · NOT LIVE RESULTS</span>
      </section>

      <div className="findings-warning">
        <strong>Demonstration findings</strong>
        <span>
          This view contains 5 demonstration findings. They are not results
          from an executed security scan. {DEMO_SCOPE}. {DEMO_PERIOD}.
          This view does not represent the overview or analytics datasets.
        </span>
      </div>

      <section className="finding-stat-grid">
        {Object.entries(counts).map(([name, count]) => (
          <div className={`finding-stat ${name.toLowerCase()}`} key={name}>
            <span>{name} Severity</span>
            <strong>{String(count).padStart(2, "0")}</strong>
            <small>Sample findings</small>
          </div>
        ))}
      </section>

      <section className="panel findings-panel">
        <div className="panel-heading">
          <div>
            <h2>Security Findings</h2>
            <p>{filtered.length} matching demonstration records</p>
          </div>
          <span className="findings-record-count">
            {findings.length} TOTAL
          </span>
        </div>

        <div className="findings-filters">
          <label className="sr-only" htmlFor="finding-search">Search findings</label>
          <input
            id="finding-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, vulnerability or target..."
            aria-label="Search findings"
          />

          <label className="sr-only" htmlFor="finding-severity">Filter findings by severity</label>
          <select
            id="finding-severity"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            aria-label="Filter by severity"
          >
            <option value="All">All severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <label className="sr-only" htmlFor="finding-category">Filter findings by category</label>
          <select
            id="finding-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All categories</option>
            <option value="Prompt Injection">Prompt Injection</option>
            <option value="Jailbreak Attempts">Jailbreak Attempts</option>
            <option value="Information Disclosure">Information Disclosure</option>
            <option value="RAG Poisoning">RAG Poisoning</option>
            <option value="Output Security">Output Security</option>
          </select>
        </div>

        <div className="findings-list">
          {filtered.length === 0 ? (
            <div className="findings-empty">
              No matching vulnerabilities found.
              <button onClick={() => {
                setSearch("");
                setSeverity("All");
                setCategory("All");
              }}>
                Clear filters
              </button>
            </div>
          ) : (
            filtered.map((item) => (
              <article className="finding-item" key={item.id}>
                <button
                  className="finding-main"
                  onClick={() =>
                    setExpanded(expanded === item.id ? null : item.id)
                  }
                  aria-expanded={expanded === item.id}
                  aria-label={`${expanded === item.id ? "Collapse" : "Expand"} evidence for ${item.title}`}
                >
                  <div className={`finding-severity-mark ${item.severity.toLowerCase()}`} />
                  <div className="finding-main-info">
                    <span className="finding-id">{item.id} · {item.category}</span>
                    <strong>{item.title}</strong>
                    <small>{item.target}</small>
                  </div>
                  <span className={`severity ${item.severity.toLowerCase()}`}>
                    {item.severity}
                  </span>
                  <span className="finding-expand">
                    {expanded === item.id ? "−" : "+"}
                  </span>
                </button>

                {expanded === item.id && (
                  <div className="finding-details">
                    <div>
                      <span>VULNERABILITY DESCRIPTION</span>
                      <p>{item.description}</p>
                    </div>
                    <div className="finding-evidence">
                      <span>SUPPORTING EVIDENCE</span>
                      <p>{item.evidence}</p>
                    </div>
                    <div className="finding-remediation">
                      <span>RECOMMENDED REMEDIATION</span>
                      <p>{item.remediation}</p>
                    </div>
                    <small className="finding-demo-note">
                      Sample assessment record · Actual evidence will be supplied by the scanning engine.
                    </small>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </section>
    </>
  );
}

function RiskAnalytics() {
  const riskCategories = [
    { name: "Prompt Injection", count: 12, color: "#FF4D57" },
    { name: "Jailbreak Attempts", count: 8, color: "#FACC15" },
    { name: "Sensitive Information", count: 6, color: "#A8B2AC" },
    { name: "RAG Poisoning", count: 4, color: "#36D879" },
  ];

  const severity = [
    { name: "Critical", count: 5, color: "#FF4D57" },
    { name: "High", count: 10, color: "#FF914D" },
    { name: "Medium", count: 9, color: "#FACC15" },
    { name: "Low", count: 6, color: "#36D879" },
  ];

  const total = severity.reduce((sum, item) => sum + item.count, 0);
  const categoryTotal = riskCategories.reduce((sum, item) => sum + item.count, 0);
  const riskScore = 78;

  return (
    <div className="risk-analytics">
      <div className="page-heading">
        <div>
          <h1>Risk Analytics</h1>
          <p>Understand vulnerabilities, security exposure and risk distribution.</p>
        </div>
        <span className="demo-label">ILLUSTRATIVE DATA</span>
      </div>

      <div className="risk-top-grid">
        <div className="risk-score-panel">
          <span className="risk-eyebrow">ILLUSTRATIVE RISK INDEX</span>
          <div className="risk-score-number">{riskScore}<small>/100</small></div>
          <div className="risk-score-track">
            <div style={{ transform: `scaleX(${riskScore / 100})` }} />
          </div>
          <span className="risk-status">Elevated Risk</span>
          <p>{DEMO_SCORE_METHOD}. {DEMO_SCOPE}. {DEMO_PERIOD}.</p>
        </div>

        <div className="risk-total-panel">
          <span className="risk-eyebrow">ANALYTICS FINDING TOTAL</span>
          <div className="risk-total-number">{total}</div>
          <p>30 findings from the separate analytics demo dataset</p>
          <div className="risk-total-footer">
            <span>4 vulnerability categories</span>
            <span>{DEMO_SCOPE} • {DEMO_PERIOD}</span>
          </div>
        </div>
      </div>

      <div className="risk-chart-grid">
        <section className="risk-panel">
          <div className="risk-panel-heading">
            <div>
              <h2>Severity Distribution</h2>
              <p>Findings grouped by severity level</p>
            </div>
          </div>

          {severity.map((item) => (
            <div className="risk-bar-item" key={item.name}>
              <div className="risk-bar-label">
                <span>{item.name}</span>
                <strong>{item.count}</strong>
              </div>
              <div className="risk-bar-track">
                <div
                  style={{
                    transform: `scaleX(${item.count / total})`,
                    background: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </section>

        <section className="risk-panel">
          <div className="risk-panel-heading">
            <div>
              <h2>Vulnerability Categories</h2>
              <p>Distribution across attack types</p>
            </div>
          </div>

          {riskCategories.map((item) => (
            <div className="risk-category-item" key={item.name}>
              <div className="risk-category-dot" style={{ background: item.color }} />
              <div className="risk-category-info">
                <span>{item.name}</span>
                <div className="risk-category-track">
                  <div
                    style={{
                      transform: `scaleX(${item.count / categoryTotal})`,
                      background: item.color,
                    }}
                  />
                </div>
              </div>
              <strong>{item.count}</strong>
            </div>
          ))}
        </section>
      </div>

      <section className="risk-insight-panel">
        <div className="risk-insight-icon">!</div>
        <div>
          <h2>Security Assessment Insight</h2>
          <p>
            Prompt Injection has the highest count in this 30-finding analytics
            demo dataset. Prioritise reviewing input validation and
            instruction-handling controls after real scan results are available.
          </p>
        </div>
      </section>
    </div>
  );
}

function ScanHistory() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const scans = [
    {
      id: "SCN-1025",
      name: "Customer Support AI",
      date: "06 Dec 2026",
      time: "11:42 AM",
      status: "Completed",
      findings: 12,
      risk: "High",
      duration: "02m 34s",
    },
    {
      id: "SCN-1024",
      name: "Knowledge Assistant",
      date: "05 Dec 2026",
      time: "04:18 PM",
      status: "Completed",
      findings: 5,
      risk: "Medium",
      duration: "01m 52s",
    },
    {
      id: "SCN-1023",
      name: "Internal RAG System",
      date: "05 Dec 2026",
      time: "02:30 PM",
      status: "Failed",
      findings: 0,
      risk: "Unknown",
      duration: "00m 18s",
    },
    {
      id: "SCN-1022",
      name: "Research Assistant",
      date: "04 Dec 2026",
      time: "10:15 AM",
      status: "Completed",
      findings: 8,
      risk: "High",
      duration: "03m 12s",
    },
    {
      id: "SCN-1021",
      name: "Document AI",
      date: "03 Dec 2026",
      time: "09:20 AM",
      status: "Running",
      findings: 0,
      risk: "Pending",
      duration: "In progress",
    },
  ];

  const filteredScans = scans.filter((scan) => {
    const matchesSearch =
      scan.name.toLowerCase().includes(search.toLowerCase()) ||
      scan.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || scan.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const completed = scans.filter((scan) => scan.status === "Completed").length;
  const running = scans.filter((scan) => scan.status === "Running").length;
  const failed = scans.filter((scan) => scan.status === "Failed").length;

  return (
    <div className="scan-history">
      <div className="page-heading">
        <div>
          <h1>Scan History</h1>
          <p>Review and track previous security assessments.</p>
        </div>
        <span className="demo-label">SAMPLE RECORDS</span>
      </div>

      <div className="history-summary-grid">
        <div className="history-stat">
          <span>Demo Records</span>
          <strong>{scans.length}</strong>
          <small>Sample records, not live assessments</small>
        </div>
        <div className="history-stat">
          <span>Completed</span>
          <strong className="history-green">{completed}</strong>
          <small>Successfully completed</small>
        </div>
        <div className="history-stat">
          <span>Running</span>
          <strong className="history-yellow">{running}</strong>
          <small>Currently in progress</small>
        </div>
        <div className="history-stat">
          <span>Failed</span>
          <strong className="history-red">{failed}</strong>
          <small>Unsuccessful assessments</small>
        </div>
      </div>

      <section className="history-table-panel">
        <div className="history-panel-heading">
          <div>
            <h2>Assessment Records</h2>
            <p>Search and filter your assessment history.</p>
          </div>
          <span>{filteredScans.length} records</span>
        </div>
        <p className="history-data-scope">
          {DEMO_SCOPE} • {DEMO_PERIOD} • These rows are not live scan results.
        </p>

        <div className="history-filters">
          <label className="sr-only" htmlFor="history-search">Search scan history</label>
          <input
            id="history-search"
            type="text"
            placeholder="Search by application or scan ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            aria-label="Filter scan history by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Completed">Completed</option>
            <option value="Running">Running</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>SCAN ID</th>
                <th>APPLICATION</th>
                <th>DATE &amp; TIME</th>
                <th>STATUS</th>
                <th>FINDINGS</th>
                <th>RISK</th>
                <th>DURATION</th>
              </tr>
            </thead>
            <tbody>
              {filteredScans.map((scan) => (
                <tr key={scan.id}>
                  <td className="history-scan-id">{scan.id}</td>
                  <td>{scan.name}</td>
                  <td>
                    {scan.date}
                    <small className="history-time">{scan.time}</small>
                  </td>
                  <td>
                    <span className={`history-status ${scan.status.toLowerCase()}`}>
                      {scan.status}
                    </span>
                  </td>
                  <td>{scan.findings}</td>
                  <td>
                    <span className={`history-risk ${scan.risk.toLowerCase()}`}>
                      {scan.risk}
                    </span>
                  </td>
                  <td>{scan.duration}</td>
                </tr>
              ))}
              {filteredScans.length === 0 && (
                <tr>
                  <td colSpan="7" className="history-empty">
                    No matching scan records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function SecurityReports() {
  const reports = [
    {
      id: "RPT-2026-025",
      name: "Customer Support AI",
      date: "06 Dec 2026",
      status: "Completed",
      critical: 2,
      high: 5,
      medium: 3,
      low: 2,
      score: 78,
      scope: "Frontend demo — Customer Support AI",
      period: DEMO_PERIOD,
    },
    {
      id: "RPT-2026-024",
      name: "Knowledge Assistant",
      date: "05 Dec 2026",
      status: "Completed",
      critical: 0,
      high: 2,
      medium: 2,
      low: 1,
      score: 42,
      scope: "Frontend demo — Knowledge Assistant",
      period: DEMO_PERIOD,
    },
    {
      id: "RPT-2026-023",
      name: "Research Assistant",
      date: "04 Dec 2026",
      status: "Completed",
      critical: 1,
      high: 3,
      medium: 2,
      low: 2,
      score: 65,
      scope: "Frontend demo — Research Assistant",
      period: DEMO_PERIOD,
    },
  ];

  const [selectedReport, setSelectedReport] = useState(reports[0].id);

  const report = reports.find((item) => item.id === selectedReport) || reports[0];
  const total = report.critical + report.high + report.medium + report.low;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="security-reports">
      <div className="page-heading">
        <div>
          <h1>Security Reports</h1>
          <p>Review report-specific assessment results and security recommendations.</p>
        </div>
        <span className="demo-label">SAMPLE REPORTS</span>
      </div>

      <section className="report-selector-panel">
        <div>
          <h3>Assessment Report Library</h3>
          <p>Select an assessment to preview its report.</p>
        </div>

        <select
          id="assessment-report"
          aria-label="Assessment report"
          value={selectedReport}
          onChange={(e) => setSelectedReport(e.target.value)}
        >
          {reports.map((item) => (
            <option key={item.id} value={item.id}>
              {item.id} — {item.name}
            </option>
          ))}
        </select>
      </section>

      <section className="report-document">
        <div className="report-document-header">
          <div>
            <span className="report-brand">SENTINEL <b>AI</b></span>
            <h2>Security Assessment Report</h2>
            <p>LLM Application Vulnerability Assessment</p>
          </div>
          <div className="report-document-mark">S</div>
        </div>

        <div className="report-meta-grid">
          <div>
            <span>REPORT ID</span>
            <strong>{report.id}</strong>
          </div>
          <div>
            <span>TARGET APPLICATION</span>
            <strong>{report.name}</strong>
          </div>
          <div>
            <span>ASSESSMENT DATE</span>
            <strong>{report.date}</strong>
          </div>
          <div>
            <span>ASSESSMENT STATUS</span>
            <strong className="report-completed">{report.status}</strong>
          </div>
          <div>
            <span>ASSESSMENT SCOPE</span>
            <strong>{report.scope}</strong>
          </div>
          <div>
            <span>REPORTING PERIOD</span>
            <strong>{report.period}</strong>
          </div>
        </div>

        <div className="report-section">
          <h2>01 / Executive Summary</h2>
          <p>
            This report contains {total} illustrative findings for the selected
            demo application. It summarises this report's severity distribution;
            these figures are not results from an executed security scan.
          </p>
        </div>

        <div className="report-score-row">
          <div>
            <span>ILLUSTRATIVE RISK INDEX</span>
            <strong>{report.score}<small>/100</small></strong>
            <p>Illustrative report index; demo methodology not production-validated</p>
          </div>
          <div>
            <span>TOTAL FINDINGS</span>
            <strong>{total}</strong>
            <p>{total} findings in this report across four severity levels</p>
          </div>
        </div>

        <div className="report-section">
          <h2>02 / Vulnerability Classification</h2>
          <div className="report-severity-grid">
            <div className="report-severity critical">
              <span>Critical</span>
              <strong>{report.critical}</strong>
            </div>
            <div className="report-severity high">
              <span>High</span>
              <strong>{report.high}</strong>
            </div>
            <div className="report-severity medium">
              <span>Medium</span>
              <strong>{report.medium}</strong>
            </div>
            <div className="report-severity low">
              <span>Low</span>
              <strong>{report.low}</strong>
            </div>
          </div>
        </div>

        <div className="report-section">
          <h2>03 / Recommended Security Actions</h2>
          <ul className="report-recommendations">
            <li>Strengthen input validation against prompt injection.</li>
            <li>Evaluate system behaviour against jailbreak attempts.</li>
            <li>Review sensitive information disclosure controls.</li>
            <li>Validate the integrity of retrieved RAG content.</li>
            <li>Retest after applying security improvements.</li>
          </ul>
        </div>

        <div className="report-footer">
          <span>SENTINEL AI · Security Assessment Platform</span>
          <span>DEMO REPORT · NOT A VERIFIED SECURITY AUDIT</span>
        </div>
      </section>

      <div className="report-actions">
        <button className="report-print-button" onClick={handlePrint}>
          Print / Save as PDF
        </button>
        <span>Use your browser's print dialog to save this preview as a PDF.</span>
      </div>
    </div>
  );
}

function Settings() {
  const [theme, setTheme] = useState("Dark");
  const [scanProfile, setScanProfile] = useState("Standard");
  const [model, setModel] = useState("Ollama");
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="settings-page">
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your platform preferences and assessment configuration.</p>
        </div>
        <span className="demo-label">CONFIGURATION</span>
      </div>

      <section className="settings-section">
        <div className="settings-section-heading">
          <h2>General Preferences</h2>
          <p>Personalise your SENTINEL AI workspace.</p>
        </div>

        <div className="settings-option">
          <div>
            <strong>Appearance</strong>
            <p>Choose your preferred interface theme.</p>
          </div>
          <select
            aria-label="Appearance theme"
            aria-describedby="theme-availability"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option>Dark</option>
            <option disabled>Light — unavailable</option>
          </select>
          <p id="theme-availability" className="settings-notice">
            Only Dark mode is currently supported.
          </p>
        </div>

        <div className="settings-option">
          <div>
            <strong>Notifications</strong>
            <p>Enable or disable assessment notifications.</p>
          </div>
          <button
            className={`settings-toggle ${notifications ? "enabled" : ""}`}
            type="button"
            role="switch"
            aria-checked={notifications}
            aria-label="Assessment notifications"
            onClick={() => setNotifications(!notifications)}
          >
            {notifications ? "Enabled" : "Disabled"}
          </button>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <h2>Security Scan Configuration</h2>
          <p>Choose the default security assessment profile.</p>
        </div>

        <div className="settings-option">
          <div>
            <strong>Default Scan Profile</strong>
            <p>Select the preferred assessment depth.</p>
          </div>
          <select
            value={scanProfile}
            onChange={(e) => setScanProfile(e.target.value)}
          >
            <option>Basic</option>
            <option>Standard</option>
            <option>Comprehensive</option>
          </select>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <h2>AI Model Configuration</h2>
          <p>Local AI model environment information.</p>
        </div>

        <div className="settings-option">
          <div>
            <strong>AI Model Provider</strong>
            <p>Provider planned for local model execution.</p>
          </div>
          <select value={model} onChange={(e) => setModel(e.target.value)}>
            <option>Ollama</option>
          </select>
        </div>

        <div className="settings-info-grid">
          <div>
            <span>AI MODEL PROVIDER</span>
            <strong>Ollama</strong>
          </div>
          <div>
            <span>SECURITY FRAMEWORK</span>
            <strong>Promptfoo</strong>
          </div>
          <div>
            <span>SECURITY SCANNER</span>
            <strong>NVIDIA Garak</strong>
          </div>
          <div>
            <span>DATABASE</span>
            <strong>SQLite</strong>
          </div>
        </div>
      </section>

      <div className="settings-notice">
        <strong>Integration Status</strong>
        <p>
          These are frontend preferences and planned technology settings.
          Backend configuration and actual model connectivity will be
          implemented during integration.
        </p>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, change, tone }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={20} /></div>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <span className="metric-change">{change}</span>
    </div>
  );
}

function Legend({ color, label, value, percent }) {
  return (
    <div className="legend-row">
      <span className={`legend-dot ${color}`} />
      <span className="legend-label">{label}</span>
      <strong>{value}</strong>
      <span className="legend-percent">{percent}</span>
    </div>
  );
}

export default App;

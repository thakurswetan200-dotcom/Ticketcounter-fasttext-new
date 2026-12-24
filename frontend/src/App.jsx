
import { useState } from "react";

import {
  LayoutDashboard,
  Ticket,
  Users,
  Settings,
  ChartNoAxesCombined,
  Inbox,
  PlusCircle,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  Headset,
  Sparkles,
} from "lucide-react";

import ManagerDashboard from "./pages/ManagerDashboard";
import AllTickets from "./pages/AllTickets";
import SubmitTicket from "./pages/SubmitTicket";

import "./App.css";


/* ROLE-BASED NAVIGATION */

const navigation = {
  Manager: [
    { label: "Overview", icon: LayoutDashboard },
    { label: "All Tickets", icon: Ticket },
    { label: "Team Performance", icon: Users },
    { label: "Reports & Analytics", icon: ChartNoAxesCombined },
    { label: "Settings", icon: Settings },
  ],

  Agent: [
    { label: "My Workspace", icon: LayoutDashboard },
    { label: "My Tickets", icon: Inbox },
    { label: "All Tickets", icon: Ticket },
  ],

  Customer: [
    { label: "My Dashboard", icon: LayoutDashboard },
    { label: "My Tickets", icon: Ticket },
    { label: "Submit Ticket", icon: PlusCircle },
  ],
};


/* ROLE-BASED PROFILE INFORMATION */

const roleInformation = {
  Manager: {
    name: "Support Manager",
    initials: "SM",
    description:
      "Monitor support operations, ticket routing and team activity from one place.",
  },

  Agent: {
    name: "Support Agent",
    initials: "SA",
    description:
      "Manage assigned tickets and support customers efficiently.",
  },

  Customer: {
    name: "Customer",
    initials: "CU",
    description:
      "Submit support tickets and track your requests from one place.",
  },
};


/* MAIN APPLICATION */

function App() {

  // Customer opens by default
  const [role, setRole] = useState("Customer");

  // Submit Ticket opens first
  const [activePage, setActivePage] =
    useState("Submit Ticket");

  const [sidebarOpen, setSidebarOpen] =
    useState(false);


  /* CHANGE WORKSPACE */

  const handleRoleChange = (event) => {

    const nextRole = event.target.value;

    setRole(nextRole);

    setActivePage(
      navigation[nextRole][0].label
    );

    setSidebarOpen(false);
  };


  /* CHANGE PAGE */

  const handlePageChange = (page) => {

    setActivePage(page);

    setSidebarOpen(false);
  };


  const currentDate =
    new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });


  return (

    <div className="app-layout">

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >

        <div className="brand">

          <div className="brand-icon">
            <Headset size={23} />
          </div>

          <div>
            <h2>TicketRouter</h2>
            <span>INTELLIGENT SUPPORT</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>

        </div>


        {/* WORKSPACE SELECTOR */}

        <div className="workspace-label">
          WORKSPACE
        </div>

        <div className="role-selector">

          <label htmlFor="role-select">
            Current workspace
          </label>

          <select
            id="role-select"
            value={role}
            onChange={handleRoleChange}
          >

            <option value="Manager">
              Manager
            </option>

            <option value="Agent">
              Agent
            </option>

            <option value="Customer">
              Customer
            </option>

          </select>

        </div>


        {/* NAVIGATION MENU */}

        <div className="nav-label">
          MENU
        </div>

        <nav className="sidebar-nav">

          {navigation[role].map((item) => {

            const Icon = item.icon;

            return (

              <button
                key={item.label}
                className={`nav-item ${
                  activePage === item.label
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  handlePageChange(item.label)
                }
              >

                <Icon size={19} />

                <span>
                  {item.label}
                </span>

              </button>

            );
          })}

        </nav>


        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <div className="ai-status">

            <div className="ai-status-icon">
              <Sparkles size={18} />
            </div>

            <div>

              <strong>
                AI Engine Active
              </strong>

              <span>
                Model serving enabled
              </span>

            </div>

            <span className="status-dot" />

          </div>


          {/* DYNAMIC PROFILE */}

          <div className="profile">

            <div className="avatar">
              {roleInformation[role].initials}
            </div>

            <div className="profile-info">

              <strong>
                {roleInformation[role].name}
              </strong>

              <span>
                {role} Account
              </span>

            </div>

            <ChevronDown size={17} />

          </div>

        </div>

      </aside>


      {/* MOBILE OVERLAY */}

      {sidebarOpen && (

        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />

      )}


      {/* MAIN WORKSPACE */}

      <main className="main-area">

        <header className="topbar">

          <div className="topbar-left">

            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >

              <Menu size={22} />

            </button>

            <div>

              <span className="breadcrumb">
                Workspace / {role}
              </span>

              <h1>
                {activePage}
              </h1>

            </div>

          </div>


          {/* TOPBAR ACTIONS */}

          <div className="topbar-actions">

            <div className="search-box">

              <Search size={17} />

              <input placeholder="Search tickets..." />

              <kbd>Ctrl K</kbd>

            </div>

            <button
              className="notification-button"
              aria-label="Notifications"
            >

              <Bell size={19} />

              <span />

            </button>

            <div className="topbar-avatar">
              {roleInformation[role].initials}
            </div>

          </div>

        </header>


        {/* PAGE CONTENT */}

        <section className="page-content">

          <div className="welcome-section">

            <div>

              <span className="eyebrow">
                TICKETROUTER WORKSPACE
              </span>

              <h2>
                Welcome back,{" "}
                {roleInformation[role].name}
              </h2>

              <p>
                {roleInformation[role].description}
              </p>

            </div>


            <div className="date-display">

              <span>Today</span>

              <strong>
                {currentDate}
              </strong>

            </div>

          </div>


          {/* ROLE-BASED PAGE RENDERING */}

          {role === "Manager" &&
          activePage === "Overview" ? (

            <ManagerDashboard />

          ) : activePage === "All Tickets" &&
            (
              role === "Manager" ||
              role === "Agent"
            ) ? (

            <AllTickets />

          ) : role === "Customer" &&
            activePage === "Submit Ticket" ? (

            <SubmitTicket />

          ) : (

            <div className="placeholder-panel">

              <h3>
                {activePage}
              </h3>

              <p>
                This workspace section will be
                implemented in the next
                development phase.
              </p>

            </div>

          )}

        </section>

      </main>

    </div>

  );
}

export default App;

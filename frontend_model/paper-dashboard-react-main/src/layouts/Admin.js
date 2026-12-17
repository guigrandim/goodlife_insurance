/*!

=========================================================
* Paper Dashboard React - v1.3.2
=========================================================

* Product Page: https://www.creative-tim.com/product/paper-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)

* Licensed under MIT (https://github.com/creativetimofficial/paper-dashboard-react/blob/main/LICENSE.md)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/
import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import DemoNavbar from "components/Navbars/DemoNavbar.js";
import Sidebar from "components/Sidebar/Sidebar.js";
import routes from "routes.js";

function Dashboard(props) {
  const location = useLocation();
  React.useEffect(() => {
    document.documentElement.classList.remove("nav-open");
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="executive-shell">
      <Sidebar {...props} routes={routes} />
      <div className="executive-main">
        <DemoNavbar />
        <main className="executive-content">
          <Routes>
            {routes.map((route) => (
              <Route
                key={route.path}
                path={route.path.replace(/^\//, "")}
                element={route.component}
              />
            ))}
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
          <footer className="app-footer">
            Viva Melhor S.A. <span>•</span> Priorização de oportunidades de cross-sell
          </footer>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;

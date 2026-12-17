import React from "react";
import { useLocation } from "react-router-dom";
import routes from "routes.js";

function DemoNavbar() {
  const location = useLocation();
  const activeRoute = routes.find((route) =>
    location.pathname.endsWith(route.path)
  );
  const pageTitle = activeRoute ? activeRoute.name : "Pontuar clientes";

  const openMenu = () => {
    document.documentElement.classList.toggle("nav-open");
  };

  return (
    <header className="executive-topbar">
      <button
        className="menu-toggle"
        type="button"
        onClick={openMenu}
        aria-label="Abrir menu"
      >
        <span />
        <span />
        <span />
      </button>
      <div className="topbar-title">
        <span className="eyebrow">VIVA MELHOR S.A. / SEGURO VEICULAR</span>
        <h1>{pageTitle}</h1>
      </div>
      <div className="capacity-chip">
        <span className="capacity-chip-label">Capacidade da campanha</span>
        <strong>20.000 ligações</strong>
      </div>
    </header>
  );
}

export default DemoNavbar;

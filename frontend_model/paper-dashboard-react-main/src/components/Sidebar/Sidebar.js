import React from "react";
import { NavLink } from "react-router-dom";

function Sidebar({ routes }) {
  const closeMenu = () => document.documentElement.classList.remove("nav-open");

  return (
    <>
      <button
        className="sidebar-backdrop"
        type="button"
        aria-label="Fechar menu"
        onClick={closeMenu}
      />
      <aside className="sidebar executive-sidebar" aria-label="Navegação principal">
        <NavLink className="brand-lockup" to="/admin/dashboard" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">VM</span>
          <span className="brand-name">
            Viva Melhor
            <small>Inteligência comercial</small>
          </span>
        </NavLink>

        <div className="sidebar-section-label">Workspace</div>
        <nav>
          {routes.map((route) => (
            <NavLink
              key={route.path}
              to={route.layout + route.path}
              onClick={closeMenu}
              className={({ isActive }) =>
                "sidebar-link" + (isActive ? " active" : "")
              }
            >
              <i className={route.icon} aria-hidden="true" />
              <span>{route.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="status-dot" />
          <div>
            Modelo disponível
            <small>XGBoost · avaliação reservada</small>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

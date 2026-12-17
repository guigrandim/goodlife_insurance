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
import Dashboard from "views/Dashboard.js";
import Results from "views/Results.js";

var routes = [
  {
    path: "/dashboard",
    name: "Pontuar clientes",
    icon: "nc-icon nc-single-02",
    component: <Dashboard />,
    layout: "/admin",
  },
  {
    path: "/resultados",
    name: "Resultados e ROI",
    icon: "nc-icon nc-chart-bar-32",
    component: <Results />,
    layout: "/admin",
  },
];
export default routes;

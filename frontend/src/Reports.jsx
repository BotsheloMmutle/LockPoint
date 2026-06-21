import { useEffect, useState } from "react";
function Reports() {
  return (
    <div className="page-container">
      <h1>Reports</h1>

      <div className="cards">
        <div className="card">
          <h3>Total Users</h3>
          <p>25</p>
        </div>

        <div className="card">
          <h3>Open Tickets</h3>
          <p>7</p>
        </div>

        <div className="card">
          <h3>Security Events</h3>
          <p>12</p>
        </div>
      </div>
    </div>
  );
}

export default Reports;
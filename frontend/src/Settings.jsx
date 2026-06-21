import { useState } from "react";

function Settings() {
  const [companyName, setCompanyName] = useState("LockPoint");

  return (
    <div className="page-container">
      <h1>Settings</h1>

      <label>LockPoint</label>

      <input
        type="text"
        value={companyName}
        onChange={(e) => setCompanyName(e.target.value)}
      />

      <button>Save</button>
    </div>
  );
}

export default Settings;
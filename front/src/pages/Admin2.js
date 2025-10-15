// src/pages/Admin2Dashboard.js
import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../contexts/AuthContext";

const BACKEND_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Admin2Dashboard = () => {
  const { token, user, logout } = useAuth();
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const [loads, setLoads] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all loads
  const fetchLoads = async () => {
    try {
      setLoading(true);
      const res = await API.get("/admin2/loads", authHeaders);
      setLoads(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err.response?.data || err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchLoads();
  }, [token]);

  // Approve load
  const handleApprove = async (loadId) => {
    try {
      const note = prompt("Enter approval note (optional):");
      await API.put(`/admin2/loads/${loadId}/approve`, { note }, authHeaders);
      fetchLoads(); // Refresh after approval
    } catch (err) {
      console.error("Error approving load:", err.response?.data || err.message);
    }
  };

  if (loading) return <p>Loading...</p>;

  // Filter loads
  const completedNotApproved = loads.filter(
    (load) => load.status === "completed" && !load.isApproved
  );
  const alreadyApproved = loads.filter((load) => load.isApproved);

  // Helper to get full POD URL
  const getPODUrl = (podUrl) => (podUrl && typeof podUrl === "string" ? `${BACKEND_URL}${podUrl}` : null);

  return (
    <div>
             <header>
      <span>Welcome, {user?.name}</span>
      <button onClick={logout}>Logout</button>
    </header>
      <h1>Admin2 Dashboard</h1>

      {/* Completed but not approved */}
      <section>
        <h2>Completed Loads (Pending Approval)</h2>
        {completedNotApproved.length === 0 ? (
          <p>No completed loads pending approval.</p>
        ) : (
          <table border="1">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Customer</th>
                <th>Truck</th>
                <th>Driver</th>
                <th>POD</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {completedNotApproved.map((load) => (
                <tr key={load._id}>
                  <td>{load.ticketNumber}</td>
                  <td>{load.customer?.name}</td>
                  <td>{load.truck?.registrationNumber}</td>
                  <td>{load.driver?.name}</td>
                  <td>
                    {getPODUrl(load.podUrl) ? (
                      <a
                        href={getPODUrl(load.podUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        View POD
                      </a>
                    ) : (
                      "No POD"
                    )}
                  </td>
                  <td>{load.status}</td>
                  <td>
                    <button onClick={() => handleApprove(load._id)}>Approve</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Already approved */}
      <section>
        <h2>Verified / Approved Loads</h2>
        {alreadyApproved.length === 0 ? (
          <p>No approved loads yet.</p>
        ) : (
          <table border="1">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Customer</th>
                <th>Truck</th>
                <th>Driver</th>
                <th>POD</th>
                <th>Status</th>
                <th>Approval Note</th>
              </tr>
            </thead>
            <tbody>
              {alreadyApproved.map((load) => (
                <tr key={load._id}>
                  <td>{load.ticketNumber}</td>
                  <td>{load.customer?.name}</td>
                  <td>{load.truck?.registrationNumber}</td>
                  <td>{load.driver?.name}</td>
                  <td>
                    {getPODUrl(load.podUrl) ? (
                      <a
                        href={getPODUrl(load.podUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        View POD
                      </a>
                    ) : (
                      "No POD"
                    )}
                  </td>
                  <td>{load.status}</td>
                  <td>{load.approvalNote || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default Admin2Dashboard;

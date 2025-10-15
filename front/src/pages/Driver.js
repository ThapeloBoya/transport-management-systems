// src/pages/DriverDashboard.js
import React, { useState, useEffect } from "react";
import API from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import "../styles/DriverDashboard.css";
import { sanitizeInput } from "../utils/sanitize";

const BACKEND_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const DriverDashboard = () => {
  const { token, user, logout } = useAuth();
  const driverEmail = user?.email;
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const [loads, setLoads] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedLoadId, setSelectedLoadId] = useState("");
  const [editLoadForm, setEditLoadForm] = useState({ status: "", notes: "", podUrl: "" });
  const [newLoadForm, setNewLoadForm] = useState({
    customer: "",
    pickupLocation: "",
    deliveryLocation: "",
    truck: "",
    weight: "",
    cargoType: "",
    notes: "",
  });
  const [statusFilter, setStatusFilter] = useState("");

  // Fetch driver loads, trucks, customers
  const fetchData = async () => {
    try {
      const [loadsRes, trucksRes, customersRes] = await Promise.all([
        API.get(`/driver-loads/driver?email=${driverEmail}`, authHeaders),
        API.get("/trucks", authHeaders),
        API.get("/customers", authHeaders),
      ]);

      setLoads(loadsRes.data);
      setTrucks(trucksRes.data);
      setCustomers(customersRes.data);
    } catch (err) {
      console.error("Fetch error:", err.response?.data || err.message);
      alert("Failed to fetch data");
    }
  };

  useEffect(() => {
    if (!driverEmail || !token) return;
    fetchData();
  }, [driverEmail, token]);

  if (!driverEmail || !token) return <p>Loading driver info...</p>;

  const handleLoadRowClick = (load) => {
    setSelectedLoadId(load._id);
    setEditLoadForm({
      status: sanitizeInput(load.status),
      notes: sanitizeInput(load.notes || ""),
      podUrl: sanitizeInput(load.podUrl || ""),
    });
  };

  const handleEditLoadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedLoadId) return alert("Select a load first");

    try {
      await API.patch(
        `/driver-loads/${selectedLoadId}`,
        {
          status: sanitizeInput(editLoadForm.status),
          notes: sanitizeInput(editLoadForm.notes),
          podUrl: sanitizeInput(editLoadForm.podUrl),
          updatedBy: driverEmail,
        },
        authHeaders
      );

      setSelectedLoadId("");
      setEditLoadForm({ status: "", notes: "", podUrl: "" });
      fetchData();
    } catch (err) {
      console.error("Error updating load:", err.response?.data || err.message);
      alert("Failed to update load");
    }
  };

  const handleNewLoadSubmit = async (e) => {
    e.preventDefault();
    if (!newLoadForm.customer) return alert("Select a customer");

    try {
      const res = await API.post(
        "/driver-loads/driver",
        {
          ...newLoadForm,
          customer: sanitizeInput(newLoadForm.customer),
          pickupLocation: sanitizeInput(newLoadForm.pickupLocation),
          deliveryLocation: sanitizeInput(newLoadForm.deliveryLocation),
          truck: sanitizeInput(newLoadForm.truck),
          cargoType: sanitizeInput(newLoadForm.cargoType),
          notes: sanitizeInput(newLoadForm.notes),
          driverEmail,
          weight: newLoadForm.weight ? Number(newLoadForm.weight) : undefined,
        },
        authHeaders
      );

      setLoads((prev) => [res.data, ...prev]);
      setNewLoadForm({ customer: "", pickupLocation: "", deliveryLocation: "", truck: "", weight: "", cargoType: "", notes: "" });
    } catch (err) {
      console.error("Error creating load:", err.response?.data || err.message);
      alert("Failed to create load");
    }
  };

const handleGeneratePOD = async (loadId) => {
  try {
    const res = await API.post(`/driver-loads/${loadId}/generate-pod`, {}, authHeaders);

    // Update local state so the POD URL appears in the table
    setLoads((prev) =>
      prev.map((load) =>
        load._id === loadId ? { ...load, podUrl: res.data.podUrl } : load
      )
    );

    // Optionally show a success message
    alert("POD generated successfully! Click 'View POD' to open it.");

  } catch (err) {
    console.error("Error generating POD:", err.response?.data || err.message);
    alert("Failed to generate POD");
  }
};


  const filteredLoads = statusFilter ? loads.filter((l) => l.status === statusFilter) : loads;

  return (
    <div className="driver-dashboard">
      <header>
        <span>Welcome, {user?.name}</span>
        <button onClick={logout}>Logout</button>
      </header>
      <h1>Driver Dashboard</h1>

      {/* Filter */}
      <section className="filter-section">
        <label>Filter by status: </label>
        <select value={statusFilter} onChange={(e) => setStatusFilter(sanitizeInput(e.target.value))}>
          <option value="">All</option>
          <option value="waiting">Waiting</option>
          <option value="in transit">In Transit</option>
          <option value="completed">Completed</option>
          <option value="canceled">Canceled</option>
        </select>
      </section>

      {/* Assigned Loads */}
      <section className="loads-section">
        <h2>Assigned Loads</h2>
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Pickup</th>
              <th>Delivery</th>
              <th>Truck</th>
              <th>Status</th>
              <th>Notes/POD</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLoads.map((load) => (
              <tr
                key={load._id}
                onClick={() => handleLoadRowClick(load)}
                className={selectedLoadId === load._id ? "selected-load" : ""}
              >
                <td>{load.customer?.name || "-"}</td>
                <td>{load.pickupLocation}</td>
                <td>{load.deliveryLocation}</td>
                <td>{load.truck?.registrationNumber || "-"}</td>
                <td>{load.status}</td>
                <td>{load.notes || load.podUrl || "-"}</td>
                <td>
  {load.podUrl ? (
    <>
      <a
        href={`${BACKEND_URL}${load.podUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
      >
        View POD
      </a>
      <span style={{ marginLeft: "0.5rem", color: "green", fontWeight: "bold" }}>
        POD Ready
      </span>
    </>
  ) : load.status === "completed" ? (
    <button
      onClick={(e) => {
        e.stopPropagation();
        handleGeneratePOD(load._id);
      }}
    >
      Generate POD
    </button>
  ) : (
    "-"
  )}
</td>

              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Edit Load */}
      <section className="edit-load-section">
        <h2>Edit Load</h2>
        <form onSubmit={handleEditLoadSubmit}>
          <select
            value={editLoadForm.status}
            onChange={(e) => setEditLoadForm({ ...editLoadForm, status: sanitizeInput(e.target.value) })}
          >
            <option value="waiting">Waiting</option>
            <option value="in transit">In Transit</option>
            <option value="completed">Completed</option>
            <option value="canceled">Canceled</option>
          </select>
          <input
            placeholder="Notes"
            value={editLoadForm.notes}
            onChange={(e) => setEditLoadForm({ ...editLoadForm, notes: sanitizeInput(e.target.value) })}
          />
          <input
            placeholder="POD URL"
            value={editLoadForm.podUrl}
            onChange={(e) => setEditLoadForm({ ...editLoadForm, podUrl: sanitizeInput(e.target.value) })}
          />
          <button type="submit">Save Changes</button>
        </form>
      </section>

      {/* Add Load */}
      <section className="new-load-section">
        <h2>Add New Load</h2>
        <form onSubmit={handleNewLoadSubmit}>
          <select
            value={newLoadForm.customer}
            onChange={(e) => setNewLoadForm({ ...newLoadForm, customer: sanitizeInput(e.target.value) })}
            required
          >
            <option value="">Select Customer</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Pickup Location"
            value={newLoadForm.pickupLocation}
            onChange={(e) => setNewLoadForm({ ...newLoadForm, pickupLocation: sanitizeInput(e.target.value) })}
            required
          />
          <input
            placeholder="Delivery Location"
            value={newLoadForm.deliveryLocation}
            onChange={(e) => setNewLoadForm({ ...newLoadForm, deliveryLocation: sanitizeInput(e.target.value) })}
            required
          />
          <select
            value={newLoadForm.truck}
            onChange={(e) => setNewLoadForm({ ...newLoadForm, truck: sanitizeInput(e.target.value) })}
          >
            <option value="">Select Truck</option>
            {trucks.map((t) => (
              <option key={t._id} value={t._id}>
                {t.registrationNumber}
              </option>
            ))}
          </select>
          <input
            placeholder="Weight"
            type="number"
            value={newLoadForm.weight}
            onChange={(e) => setNewLoadForm({ ...newLoadForm, weight: sanitizeInput(e.target.value) })}
          />
          <input
            placeholder="Cargo Type"
            value={newLoadForm.cargoType}
            onChange={(e) => setNewLoadForm({ ...newLoadForm, cargoType: sanitizeInput(e.target.value) })}
          />
          <input
            placeholder="Notes"
            value={newLoadForm.notes}
            onChange={(e) => setNewLoadForm({ ...newLoadForm, notes: sanitizeInput(e.target.value) })}
          />
          <button type="submit">Add Load</button>
        </form>
      </section>
    </div>
  );
};

export default DriverDashboard;

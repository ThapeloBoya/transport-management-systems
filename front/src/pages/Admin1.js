// src/pages/Admin1.js
import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import Modal from "../components/Modal";
import "../styles/Admin1.css";
import { sanitizeInput } from "../utils/sanitize";

const Admin1 = () => {
  const { token, user, logout } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loads, setLoads] = useState([]);
  const [users, setUsers] = useState([]);

  const [customerForm, setCustomerForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [truckForm, setTruckForm] = useState({
    registrationNumber: "",
    model: "",
    capacity: "",
    make: "",
    year: "",
    fuelType: "diesel",
    status: "available",
    insuranceExpiry: "",
    mileage: "",
  });
  const [loadForm, setLoadForm] = useState({
    collectionDate: "",
    client: "",
    pickupLocation: "",
    deliveryLocation: "",
    driver: "",
    truck: "",
    status: "waiting",
    deliveryDate: "",
    deliveryDay: "",
    weight: "",
    cargoType: "",
    priority: "normal",
    customerRef: "",
    notes: "",
  });
  const [driverForm, setDriverForm] = useState({ name: "", email: "", phone: "" });

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalEntity, setModalEntity] = useState("");
  const [modalData, setModalData] = useState({});

  // Helper for headers
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  // Fetch all data
  const fetchData = async () => {
    try {
      const [custRes, truckRes, driverRes, loadRes, usersRes] = await Promise.all([
        API.get("/customers", authHeaders),
        API.get("/trucks", authHeaders),
        API.get("/drivers", authHeaders),
        API.get("/loads", authHeaders),
        API.get("/users", authHeaders),
      ]);
      setCustomers(custRes.data);
      setTrucks(truckRes.data);
      setDrivers(driverRes.data);
      setLoads(loadRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  // Logout handler
  const handleLogout = () => {
    logout();
    window.location.href = "/login"; // redirect to login page
  };

  // Open edit modal
  const openEditModal = (entityType, data) => {
    setModalEntity(entityType);
    setModalData(data);
    setModalOpen(true);
  };

  // Save edits from modal
  const handleSave = async (updatedData) => {
    try {
      let url = "";
      switch (modalEntity) {
        case "Customer":
          url = `/customers/${updatedData._id}`;
          break;
        case "Truck":
          url = `/trucks/${updatedData._id}`;
          break;
        case "Driver":
          url = `/drivers/${updatedData._id}`;
          break;
        case "Load":
          url = `/loads/${updatedData._id}`;
          break;
        default:
          break;
      }
      await API.put(url, updatedData, authHeaders);
      setModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert("Error updating " + modalEntity);
    }
  };

  // Delete handler
  const handleDelete = async (entityType, id) => {
    if (!window.confirm("Are you sure you want to delete?")) return;
    try {
      let url = "";
      switch (entityType) {
        case "Customer":
          url = `/customers/${id}`;
          break;
        case "Truck":
          url = `/trucks/${id}`;
          break;
        case "Driver":
          url = `/drivers/${id}`;
          break;
        case "Load":
          url = `/loads/${id}`;
          break;
        default:
          break;
      }
      await API.delete(url, authHeaders);
      fetchData();
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert("Error deleting " + entityType);
    }
  };

  // CUSTOMER HANDLER
  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/customers", customerForm, authHeaders);
      setCustomerForm({ name: "", email: "", phone: "", address: "" });
      fetchData();
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert("Error adding customer");
    }
  };

  // TRUCK HANDLER
  const handleTruckSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post(
        "/trucks",
        {
          registrationNumber: truckForm.registrationNumber,
          model: truckForm.model,
          capacity: truckForm.capacity ? Number(truckForm.capacity) : undefined,
          make: truckForm.make || undefined,
          year: truckForm.year ? Number(truckForm.year) : undefined,
          fuelType: truckForm.fuelType,
          status: truckForm.status,
          insuranceExpiry: truckForm.insuranceExpiry ? new Date(truckForm.insuranceExpiry) : undefined,
          mileage: truckForm.mileage ? Number(truckForm.mileage) : undefined,
          type: "",
        },
        authHeaders
      );
      setTruckForm({
        registrationNumber: "",
        model: "",
        capacity: "",
        make: "",
        year: "",
        fuelType: "diesel",
        status: "available",
        insuranceExpiry: "",
        mileage: "",
      });
      fetchData();
    } catch (err) {
      console.error("Error adding truck:", err.response?.data || err.message);
      alert("Error adding truck");
    }
  };

  // LOAD HANDLER
  const handleLoadSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post(
        "/loads",
        {
          customer: loadForm.client,
          driver: loadForm.driver || undefined,
          truck: loadForm.truck || undefined,
          collectionDate: loadForm.collectionDate ? new Date(loadForm.collectionDate) : undefined,
          deliveryDate: loadForm.deliveryDate ? new Date(loadForm.deliveryDate) : undefined,
          pickupLocation: loadForm.pickupLocation,
          deliveryLocation: loadForm.deliveryLocation,
          deliveryDay: loadForm.deliveryDay,
          cargoType: loadForm.cargoType,
          priority: loadForm.priority,
          customerRef: loadForm.customerRef,
          notes: loadForm.notes,
          status: loadForm.status,
          weight: loadForm.weight ? Number(loadForm.weight) : undefined,
        },
        authHeaders
      );
      setLoadForm({
        collectionDate: "",
        client: "",
        pickupLocation: "",
        deliveryLocation: "",
        driver: "",
        truck: "",
        status: "waiting",
        deliveryDate: "",
        deliveryDay: "",
        weight: "",
        cargoType: "",
        priority: "normal",
        customerRef: "",
        notes: "",
      });
      fetchData();
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert("Error creating load");
    }
  };

  // DRIVER HANDLERS
  const handleUserSelect = (e) => {
    const selectedUser = users.find((u) => u._id === e.target.value);
    if (selectedUser) {
      setDriverForm({
        name: selectedUser.name || "",
        email: selectedUser.email || "",
        phone: selectedUser.phone || "",
      });
    } else {
      setDriverForm({ name: "", email: "", phone: "" });
    }
  };

  const handleDriverSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/drivers", driverForm, authHeaders);
      setDriverForm({ name: "", email: "", phone: "" });
      fetchData();
    } catch (err) {
      console.error("Error adding driver:", err.response?.data || err.message);
      alert("Error adding driver");
    }
  };

  return (
    <div>
      <header>
        <span>Welcome, {user?.name}</span>
        <button onClick={logout}>Logout</button>
      </header>
      <h1>Admin1 Dashboard</h1>

      {/* Customers Section */}
      <section>
        <h2>Add Customer</h2>
        <form onSubmit={handleCustomerSubmit}>
          <input
            placeholder="Name"
            value={customerForm.name}
            onChange={(e) => setCustomerForm({ ...customerForm, name: sanitizeInput(e.target.value) })}
            required
          />
          <input
            placeholder="Email"
            value={customerForm.email}
            onChange={(e) => setCustomerForm({ ...customerForm, email: sanitizeInput(e.target.value) })}
            required
          />
          <input
            placeholder="Phone"
            value={customerForm.phone}
            onChange={(e) => setCustomerForm({ ...customerForm, phone: sanitizeInput(e.target.value) })}
            required
          />
          <input
            placeholder="Address"
            value={customerForm.address}
            onChange={(e) => setCustomerForm({ ...customerForm, address: sanitizeInput(e.target.value) })}
            required
          />
          <button type="submit">Add Customer</button>
        </form>

        <h3>Customers</h3>
        <table border="1">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.phone}</td>
                <td>{c.address}</td>
                <td>
                  <button onClick={() => openEditModal("Customer", c)}>Edit</button>
                  <button onClick={() => handleDelete("Customer", c._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Trucks Section */}
      <section>
        <h2>Add Truck</h2>
        <form onSubmit={handleTruckSubmit}>
          <input
            placeholder="Registration Number"
            value={truckForm.registrationNumber}
            onChange={(e) => setTruckForm({ ...truckForm, registrationNumber: sanitizeInput(e.target.value) })}
            required
          />
          <input
            placeholder="Model"
            value={truckForm.model}
            onChange={(e) => setTruckForm({ ...truckForm, model: sanitizeInput(e.target.value) })}
            required
          />
          <input
            placeholder="Capacity"
            value={truckForm.capacity}
            onChange={(e) => setTruckForm({ ...truckForm, capacity: sanitizeInput(e.target.value) })}
            required
          />
          <input
            placeholder="Make"
            value={truckForm.make}
            onChange={(e) => setTruckForm({ ...truckForm, make: sanitizeInput(e.target.value) })}
          />
          <input
            placeholder="Year"
            type="number"
            value={truckForm.year}
            onChange={(e) => setTruckForm({ ...truckForm, year: sanitizeInput(e.target.value) })}
          />
          <select
            value={truckForm.fuelType}
            onChange={(e) => setTruckForm({ ...truckForm, fuelType: sanitizeInput(e.target.value) })}
          >
            <option value="diesel">Diesel</option>
            <option value="petrol">Petrol</option>
            <option value="electric">Electric</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <select
            value={truckForm.status}
            onChange={(e) => setTruckForm({ ...truckForm, status: sanitizeInput(e.target.value) })}
          >
            <option value="available">Available</option>
            <option value="in service">In Service</option>
            <option value="under maintenance">Under Maintenance</option>
          </select>
          <input
            type="date"
            placeholder="Insurance Expiry"
            value={truckForm.insuranceExpiry}
            onChange={(e) => setTruckForm({ ...truckForm, insuranceExpiry: sanitizeInput(e.target.value) })}
          />
          <input
            placeholder="Mileage"
            type="number"
            value={truckForm.mileage}
            onChange={(e) => setTruckForm({ ...truckForm, mileage: sanitizeInput(e.target.value) })}
          />
          <button type="submit">Add Truck</button>
        </form>

        <h3>Trucks</h3>
        <table border="1">
          <thead>
            <tr>
              <th>Reg No</th>
              <th>Model</th>
              <th>Capacity</th>
              <th>Make</th>
              <th>Year</th>
              <th>Fuel</th>
              <th>Status</th>
              <th>Insurance</th>
              <th>Mileage</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {trucks.map((t) => (
              <tr key={t._id}>
                <td>{t.registrationNumber}</td>
                <td>{t.model}</td>
                <td>{t.capacity}</td>
                <td>{t.make}</td>
                <td>{t.year}</td>
                <td>{t.fuelType}</td>
                <td>{t.status}</td>
                <td>{t.insuranceExpiry ? new Date(t.insuranceExpiry).toLocaleDateString() : ""}</td>
                <td>{t.mileage}</td>
                <td>
                  <button onClick={() => openEditModal("Truck", t)}>Edit</button>
                  <button onClick={() => handleDelete("Truck", t._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

{/* Drivers Section */}
<section>
  <h2>Drivers</h2>

  {/* --- Edit existing driver --- */}
  <div style={{ marginBottom: "20px" }}>
    <h3>Edit Existing Driver</h3>
    <label>Select Existing User:</label>
    <select onChange={handleUserSelect} value="">
      <option value="">-- Select Username --</option>
      {users.map((u) => (
        <option key={u._id} value={u._id}>
          {u.email}
        </option>
      ))}
    </select>

    <input
      placeholder="Name"
      value={driverForm.name}
      onChange={(e) => setDriverForm({ ...driverForm, name: sanitizeInput(e.target.value) })}
      required
    />
    <input
      placeholder="Email"
      value={driverForm.email}
      onChange={(e) => setDriverForm({ ...driverForm, email: sanitizeInput(e.target.value) })}
      required
    />
    <input
      placeholder="Phone"
      value={driverForm.phone}
      onChange={(e) => setDriverForm({ ...driverForm, phone: sanitizeInput(e.target.value) })}
    />
    <button onClick={handleDriverSubmit}>Update Driver</button>
  </div>

  {/* --- Register new driver --- */}
  <div style={{ marginTop: "40px" }}>
    <h3>Register New Driver</h3>
 <form
    onSubmit={async (e) => {
      e.preventDefault();
      try {
        await API.post(
          "/auth/register", // make sure this matches your backend route
          {
            name: driverForm.name,
            email: driverForm.email,
            password: driverForm.password,
            role: "driver",
          },
          authHeaders
        );
        setDriverForm({ name: "", email: "", phone: "", password: "" });
        fetchData();
        alert("Driver registered successfully");
      } catch (err) {
        console.error(err.response?.data || err.message);
        alert(err.response?.data?.message || "Error registering driver");
      }
    }}
  >
    <input
      placeholder="Name"
      value={driverForm.name}
      onChange={(e) =>
        setDriverForm({ ...driverForm, name: sanitizeInput(e.target.value) })
      }
      required
    />
    <input
      placeholder="Email"
      value={driverForm.email}
      onChange={(e) =>
        setDriverForm({ ...driverForm, email: sanitizeInput(e.target.value) })
      }
      required
    />
    <input
      placeholder="Password"
      type="password"
      value={driverForm.password || ""}
      onChange={(e) =>
        setDriverForm({ ...driverForm, password: sanitizeInput(e.target.value) })
      }
      required
    />
    <button type="submit">Register Driver</button>
  </form>
  </div>

  {/* --- Drivers table --- */}
  <h3>Existing Drivers</h3>
  <table border="1">
    <thead>
      <tr>
        <th>Name</th>
        <th>Email / Username</th>
        <th>Phone</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {drivers.map((d) => (
        <tr key={d._id}>
          <td>{d.name}</td>
          <td>{d.email}</td>
          <td>{d.phone}</td>
          <td>
            <button onClick={() => openEditModal("Driver", d)}>Edit</button>
            <button onClick={() => handleDelete("Driver", d._id)}>Delete</button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</section>


      {/* Loads Section */}
      <section>
        <h2>Create New Load</h2>
        <form onSubmit={handleLoadSubmit}>
          <input
            type="date"
            value={loadForm.collectionDate}
            onChange={(e) => setLoadForm({ ...loadForm, collectionDate: sanitizeInput(e.target.value) })}
            required
          />
          <select
            value={loadForm.client}
            onChange={(e) => setLoadForm({ ...loadForm, client: sanitizeInput(e.target.value) })}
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
            value={loadForm.pickupLocation}
            onChange={(e) => setLoadForm({ ...loadForm, pickupLocation: sanitizeInput(e.target.value) })}
            required
          />
          <input
            placeholder="Delivery Location"
            value={loadForm.deliveryLocation}
            onChange={(e) => setLoadForm({ ...loadForm, deliveryLocation: sanitizeInput(e.target.value) })}
            required
          />

          <select
            value={loadForm.driver}
            onChange={(e) => setLoadForm({ ...loadForm, driver: sanitizeInput(e.target.value) })}
          >
            <option value="">-- Assign Driver (optional) --</option>
            {drivers.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.email})
              </option>
            ))}
          </select>

          <select
            value={loadForm.truck}
            onChange={(e) => setLoadForm({ ...loadForm, truck: sanitizeInput(e.target.value) })}
          >
            <option value="">Select Truck</option>
            {trucks.map((t) => (
              <option key={t._id} value={t._id}>
                {t.registrationNumber}
              </option>
            ))}
          </select>

          <select
            value={loadForm.status}
            onChange={(e) => setLoadForm({ ...loadForm, status: sanitizeInput(e.target.value) })}
          >
            <option value="waiting">Waiting</option>
            <option value="in transit">In Transit</option>
            <option value="completed">Completed</option>
            <option value="canceled">Canceled</option>
          </select>

          <input
            type="date"
            value={loadForm.deliveryDate}
            onChange={(e) => setLoadForm({ ...loadForm, deliveryDate: sanitizeInput(e.target.value) })}
          />
          <input
            placeholder="Delivery Day"
            value={loadForm.deliveryDay}
            onChange={(e) => setLoadForm({ ...loadForm, deliveryDay: sanitizeInput(e.target.value) })}
          />
          <input
            placeholder="Weight"
            type="number"
            value={loadForm.weight}
            onChange={(e) => setLoadForm({ ...loadForm, weight: sanitizeInput(e.target.value) })}
          />
          <input
            placeholder="Cargo Type"
            value={loadForm.cargoType}
            onChange={(e) => setLoadForm({ ...loadForm, cargoType: sanitizeInput(e.target.value) })}
          />
          <select
            value={loadForm.priority}
            onChange={(e) => setLoadForm({ ...loadForm, priority: sanitizeInput(e.target.value) })}
          >
            <option value="normal">Normal</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <input
            placeholder="Customer Ref"
            value={loadForm.customerRef}
            onChange={(e) => setLoadForm({ ...loadForm, customerRef: sanitizeInput(e.target.value) })}
          />
          <input
            placeholder="Notes"
            value={loadForm.notes}
            onChange={(e) => setLoadForm({ ...loadForm, notes: sanitizeInput(e.target.value) })}
          />
          <button type="submit">Create Load</button>
        </form>

        <h3>Loads</h3>
        <table border="1">
          <thead>
            <tr>
              <th>Client</th>
              <th>Pickup</th>
              <th>Delivery</th>
              <th>Driver</th>
              <th>Truck</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loads.map((l) => (
              <tr key={l._id}>
                <td>{l.customer?.name}</td>
                <td>{l.pickupLocation}</td>
                <td>{l.deliveryLocation}</td>
                <td>{l.driver ? `${l.driver.name} (${l.driver.email})` : "Unassigned"}</td>
                <td>{l.truck?.registrationNumber}</td>
                <td>{l.status}</td>
                <td>
                  <button onClick={() => openEditModal("Load", l)}>Edit</button>
                  <button onClick={() => handleDelete("Load", l._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <h2>Edit {modalEntity}</h2>
        {Object.keys(modalData).map(
          (key) =>
            key !== "_id" && (
              <input
                key={key}
                placeholder={key}
                value={modalData[key] || ""}
                onChange={(e) => setModalData({ ...modalData, [key]: sanitizeInput(e.target.value) })}
              />
            )
        )}
        <button onClick={() => handleSave(modalData)}>Save</button>
      </Modal>
    </div>
  );
};

export default Admin1;

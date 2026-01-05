import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const STATUS_FILTERS = [
  { key: "pending", label: "Pending" },
  { key: "assigned", label: "Assigned" },
  { key: "completed", label: "Completed" },
];

const STATUS_ACTIONS = [
  { key: "enroute", label: "Mark enroute" },
  { key: "completed", label: "Complete" },
  { key: "cancelled", label: "Cancel" },
];

function Dispatch() {
  const baseUrl = import.meta.env.VITE_SERVER_URL;
  const [rides, setRides] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selectedRideId, setSelectedRideId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    pickup: "",
    dropoff: "",
    customerName: "",
    customerPhone: "",
  });
  const [formError, setFormError] = useState("");
  const [driverId, setDriverId] = useState("");
  const selectedRide = useMemo(
    () => rides.find((ride) => ride._id === selectedRideId),
    [rides, selectedRideId]
  );

  const fetchRides = async (filter = statusFilter) => {
    setLoading(true);
    setError("");
    try {
      const url = `${baseUrl}/api/tars/rides?status=${filter}`;
      const response = await axios.get(url);
      const fetchedRides = response.data.rides || [];
      setRides(fetchedRides);
      if (fetchedRides.length) {
        setSelectedRideId((current) => current || fetchedRides[0]._id);
      } else {
        setSelectedRideId(null);
      }
    } catch (err) {
      setError("Unable to load rides.");
    } finally {
      setLoading(false);
    }
  };

  const fetchDrivers = async () => {
    try {
      const response = await axios.get(`${baseUrl}/api/tars/drivers`);
      setDrivers(response.data.drivers || []);
    } catch (err) {
      setDrivers([]);
    }
  };

  useEffect(() => {
    fetchRides();
  }, [statusFilter]);

  useEffect(() => {
    fetchDrivers();
  }, []);

  useEffect(() => {
    setDriverId(selectedRide?.driverId || "");
  }, [selectedRide]);

  const handleCreateRide = async () => {
    setFormError("");
    if (!formData.pickup.trim() || !formData.dropoff.trim()) {
      setFormError("Pickup and dropoff are required.");
      return;
    }
    try {
      const response = await axios.post(`${baseUrl}/api/tars/rides`, {
        pickup: formData.pickup.trim(),
        dropoff: formData.dropoff.trim(),
        customerName: formData.customerName.trim(),
        customerPhone: formData.customerPhone.trim(),
      });
      const created = response.data.ride;
      if (created && statusFilter === "pending") {
        setRides((prev) => [created, ...prev]);
        setSelectedRideId(created._id);
      } else {
        fetchRides();
      }
      setFormData({
        pickup: "",
        dropoff: "",
        customerName: "",
        customerPhone: "",
      });
    } catch (err) {
      setFormError("Failed to create ride.");
    }
  };

  const handleAssignDriver = async () => {
    if (!selectedRide || !driverId) return;
    try {
      const response = await axios.post(
        `${baseUrl}/api/tars/rides/${selectedRide._id}/assign`,
        { driverId }
      );
      const updated = response.data.ride;
      if (updated) {
        setRides((prev) => prev.map((ride) => (ride._id === updated._id ? updated : ride)));
      }
    } catch (err) {
      setError("Failed to assign driver.");
    }
  };

  const handleStatusUpdate = async (nextStatus) => {
    if (!selectedRide) return;
    try {
      const response = await axios.post(
        `${baseUrl}/api/tars/rides/${selectedRide._id}/status`,
        { status: nextStatus }
      );
      const updated = response.data.ride;
      if (updated) {
        setRides((prev) => prev.map((ride) => (ride._id === updated._id ? updated : ride)));
      }
    } catch (err) {
      setError("Failed to update ride status.");
    }
  };

  return (
    <div className="flex flex-col h-full">
      <header className="border-b px-4 py-3">
        <p className="text-xs uppercase tracking-wide text-gray-500">Dispatch Console</p>
        <h1 className="text-2xl font-semibold text-gray-900">TARS Dispatch</h1>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-1/2 border-r px-4 py-4 overflow-y-auto">
          <div className="mb-4 rounded-lg border p-3">
            <h2 className="text-sm font-semibold text-gray-700">Create Ride</h2>
            <div className="mt-2 flex flex-col gap-2 text-sm">
              <input
                className="w-full rounded border px-2 py-1"
                placeholder="Pickup"
                value={formData.pickup}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, pickup: event.target.value }))
                }
              />
              <input
                className="w-full rounded border px-2 py-1"
                placeholder="Dropoff"
                value={formData.dropoff}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, dropoff: event.target.value }))
                }
              />
              <input
                className="w-full rounded border px-2 py-1"
                placeholder="Customer name"
                value={formData.customerName}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, customerName: event.target.value }))
                }
              />
              <input
                className="w-full rounded border px-2 py-1"
                placeholder="Customer phone"
                value={formData.customerPhone}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, customerPhone: event.target.value }))
                }
              />
              {formError ? (
                <p className="text-xs text-red-600">{formError}</p>
              ) : null}
              <button
                className="mt-1 rounded bg-black px-3 py-2 text-sm font-semibold text-white"
                onClick={handleCreateRide}
              >
                Create ride
              </button>
            </div>
          </div>

          <div className="flex gap-2 pb-3">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.key}
                className={`rounded-full border px-3 py-1 text-xs ${
                  statusFilter === filter.key
                    ? "border-black bg-black text-white"
                    : "border-gray-300 text-gray-600"
                }`}
                onClick={() => setStatusFilter(filter.key)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {loading ? <p className="text-sm text-gray-500">Loading rides...</p> : null}
          {error ? <p className="text-sm text-red-500">{error}</p> : null}

          <div className="flex flex-col gap-2">
            {rides.map((ride) => (
              <button
                key={ride._id}
                className={`rounded-lg border p-3 text-left text-sm ${
                  ride._id === selectedRideId ? "border-black bg-gray-50" : "border-gray-200"
                }`}
                onClick={() => setSelectedRideId(ride._id)}
              >
                <p className="font-semibold text-gray-900">{ride.customerName || "Unknown rider"}</p>
                <p className="text-gray-500">
                  {ride.pickup} -> {ride.dropoff}
                </p>
                <p className="mt-1 text-xs uppercase text-gray-400">{ride.status}</p>
              </button>
            ))}
            {!loading && rides.length === 0 ? (
              <p className="text-sm text-gray-500">No rides found for this status.</p>
            ) : null}
          </div>
        </aside>

        <section className="w-1/2 px-4 py-4 overflow-y-auto">
          {selectedRide ? (
            <div className="flex flex-col gap-4">
              <div className="rounded-lg border p-4">
                <h2 className="text-lg font-semibold text-gray-900">Ride details</h2>
                <div className="mt-3 text-sm text-gray-700">
                  <p>
                    <span className="font-semibold">Customer:</span>{" "}
                    {selectedRide.customerName || "Unknown"}
                  </p>
                  <p>
                    <span className="font-semibold">Phone:</span>{" "}
                    {selectedRide.customerPhone || "N/A"}
                  </p>
                  <p>
                    <span className="font-semibold">Pickup:</span> {selectedRide.pickup}
                  </p>
                  <p>
                    <span className="font-semibold">Dropoff:</span> {selectedRide.dropoff}
                  </p>
                  <p className="mt-2 text-xs uppercase text-gray-400">
                    Status: {selectedRide.status}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <h3 className="text-sm font-semibold text-gray-700">Assign driver</h3>
                <div className="mt-2 flex flex-col gap-2">
                  <select
                    className="rounded border px-2 py-1 text-sm"
                    value={driverId}
                    onChange={(event) => setDriverId(event.target.value)}
                  >
                    <option value="">Select driver</option>
                    {drivers.map((driver) => (
                      <option key={driver._id} value={driver._id}>
                        {driver.name} ({driver.status})
                      </option>
                    ))}
                  </select>
                  <button
                    className="rounded bg-black px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    onClick={handleAssignDriver}
                    disabled={!driverId}
                  >
                    Assign driver
                  </button>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <h3 className="text-sm font-semibold text-gray-700">Ride actions</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {STATUS_ACTIONS.map((action) => (
                    <button
                      key={action.key}
                      className="rounded border border-gray-300 px-3 py-2 text-sm"
                      onClick={() => handleStatusUpdate(action.key)}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Select a ride to view details.</p>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dispatch;

import { useEffect, useState } from "react";
import API from "../services/api.js";

function AdminDashboard() {
    const [plans, setPlans] = useState([]);
    const [subscriptions, setSubscriptions] = useState([]);
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);

    const [planData, setPlanData] = useState({
        name: "",
        description: "",
        price: "",
        duration: "",
    });

    const config = {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
    };

    const fetchData = async () => {
        try {
            const [plansResponse, subscriptionsResponse] = await Promise.all([
                API.get("/plans/all", config),
                API.get("/subscriptions/all", config),
            ]);

            setPlans(plansResponse.data.data || []);
            setSubscriptions(subscriptionsResponse.data.data || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load admin dashboard."
            );
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setPlanData({
            ...planData,
            [e.target.name]: e.target.value,
        });
    };

    const resetForm = () => {
        setEditingId(null);
        setPlanData({
            name: "",
            description: "",
            price: "",
            duration: "",
        });
    };

    const createPlan = async (e) => {
        e.preventDefault();

        try {
            await API.post("/plans", {
                ...planData,
                price: Number(planData.price),
                duration: Number(planData.duration),
            }, config);

            setMessage("Plan created successfully!");
            resetForm();
            fetchData();
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to create plan.");
        }
    };

    const editPlan = (plan) => {
        setEditingId(plan._id);

        setPlanData({
            name: plan.name,
            description: plan.description || "",
            price: plan.price,
            duration: plan.duration,
        });

        window.scrollTo(0, 0);
    };

    const updatePlan = async (e) => {
        e.preventDefault();

        try {
            await API.put(`/plans/${editingId}`, {
                ...planData,
                price: Number(planData.price),
                duration: Number(planData.duration),
            }, config);

            setMessage("Plan updated successfully!");
            resetForm();
            fetchData();
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to update plan.");
        }
    };

    const deactivatePlan = async (id) => {
        if (!window.confirm("Are you sure you want to deactivate this plan?")) {
            return;
        }

        try {
            await API.patch(`/plans/${id}/deactivate`, {}, config);
            setMessage("Plan deactivated successfully!");
            fetchData();
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to deactivate plan.");
        }
    };

    const reactivatePlan = async (id) => {
        try {
            await API.patch(`/plans/${id}/reactivate`, {}, config);
            setMessage("Plan reactivated successfully!");
            fetchData();
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to reactivate plan.");
        }
    };

    return (
        <div className="dashboard">
            <h2>Admin Dashboard</h2>

            {message && <p>{message}</p>}

            <h3>{editingId ? "Edit Plan" : "Create New Plan"}</h3>

            <form
                className="plan-form"
                onSubmit={editingId ? updatePlan : createPlan}
            >
                <input
                    type="text"
                    name="name"
                    placeholder="Plan Name"
                    value={planData.name}
                    onChange={handleChange}
                    required
                />

                <input
                    type="text"
                    name="description"
                    placeholder="Description"
                    value={planData.description}
                    onChange={handleChange}
                />

                <input
                    type="number"
                    name="price"
                    placeholder="Price"
                    value={planData.price}
                    onChange={handleChange}
                    min="1"
                    required
                />

                <input
                    type="number"
                    name="duration"
                    placeholder="Duration in days"
                    value={planData.duration}
                    onChange={handleChange}
                    min="1"
                    required
                />

                <button type="submit">
                    {editingId ? "Update Plan" : "Create Plan"}
                </button>

                {editingId && (
                    <button type="button" onClick={resetForm}>
                        Cancel
                    </button>
                )}
            </form>

            <h3>All Plans</h3>

            {plans.map((plan) => (
                <div className="plan-card" key={plan._id}>
                    <h4>{plan.name}</h4>
                    <p>{plan.description}</p>
                    <p>Price: ₹{plan.price}</p>
                    <p>Duration: {plan.duration} days</p>

                    <p>
                        Status: {plan.isActive ? "Active" : "Inactive"}
                    </p>

                    <button onClick={() => editPlan(plan)}>
                        Edit
                    </button>

                    {plan.isActive ? (
                        <button onClick={() => deactivatePlan(plan._id)}>
                            Deactivate
                        </button>
                    ) : (
                        <button onClick={() => reactivatePlan(plan._id)}>
                            Reactivate
                        </button>
                    )}
                </div>
            ))}

            {plans.length === 0 && <p>No plans available.</p>}

            <h3>All Subscriptions</h3>

            {subscriptions.map((subscription) => (
                <div className="subscription-card" key={subscription._id}>
                    <p>Subscription ID: {subscription._id}</p>
                    <p>Status: {subscription.status}</p>
                </div>
            ))}

            {subscriptions.length === 0 && (
                <p>No subscriptions available.</p>
            )}
        </div>
    );
}

export default AdminDashboard;

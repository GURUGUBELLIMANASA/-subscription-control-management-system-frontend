
import { useEffect, useState } from "react";
import API from "../services/api.js";

function UserDashboard() {
    const [plans, setPlans] = useState([]);
    const [subscriptions, setSubscriptions] = useState([]);
    const [message, setMessage] = useState("");

    const config = {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
    };

    const fetchData = async () => {
        try {
            const [plansResponse, subscriptionsResponse] = await Promise.all([
                API.get("/plans"),
                API.get("/subscriptions/my", config),
            ]);

            setPlans(plansResponse.data.data || []);
            setSubscriptions(subscriptionsResponse.data.data || []);
        } catch (error) {
            setMessage("Unable to load dashboard data.");
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const subscribe = async (planId) => {
        try {
            await API.post("/subscriptions", { planId }, config);
            setMessage("Subscription successful!");
            fetchData();
        } catch (error) {
            setMessage(error.response?.data?.message || "Subscription failed");
        }
    };

    return (
        <div className="dashboard">
            <h2>User Dashboard</h2>
            {message && <p>{message}</p>}

            <h3>Available Plans</h3>

            <div className="plan-list">
                {plans.map((plan) => (
                    <div className="plan-card" key={plan._id}>
                        <h3>{plan.name}</h3>
                        <p>Price: ₹{plan.price}</p>
                        <p>Duration: {plan.duration} days</p>
                        <button onClick={() => subscribe(plan._id)}>
                            Subscribe
                        </button>
                    </div>
                ))}
            </div>

            <h3>My Subscriptions</h3>

            {subscriptions.map((subscription) => (
                <div className="subscription-card" key={subscription._id}>
                    <p>Status: {subscription.status}</p>
                    <p>Start Date: {new Date(subscription.startDate).toLocaleDateString()}</p>
                    <p>End Date: {new Date(subscription.endDate).toLocaleDateString()}</p>
                </div>
            ))}

            {subscriptions.length === 0 && <p>You have no subscriptions yet.</p>}
        </div>
    );
}

export default UserDashboard;

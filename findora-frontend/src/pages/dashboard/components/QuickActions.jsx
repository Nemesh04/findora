
import React from "react";
import { Link } from "react-router-dom";
import { PlusCircle, Search, PackagePlus, ArrowUpRight } from "lucide-react";

const actions = [
    {
        title: "Report Lost Item",
        description: "Tell the community what you lost.",
        icon: Search,
        color: "purple",
        path: "/reports/create?type=LOST",
    },
    {
        title: "Report Found Item",
        description: "Help someone recover their item.",
        icon: PackagePlus,
        color: "cyan",
        path: "/reports/create?type=FOUND",
    },
    {
        title: "Explore Reports",
        description: "Browse lost and found reports.",
        icon: PlusCircle,
        color: "blue",
        path: "/reports",
    },
];

const QuickActions = () => {
    return (
        <section className="quick-actions-section">
            <div className="section-heading">
                <div>
                    <h3>Quick Actions</h3>
                    <p>Get started with Findora</p>
                </div>
            </div>

            <div className="quick-actions-grid">
                {actions.map((action) => {
                    const Icon = action.icon;

                    return (
                        <Link
                            to={action.path}
                            className="quick-action-card"
                            key={action.title}
                        >
                            <div className={`quick-action-icon ${action.color}`}>
                                <Icon size={22} />
                            </div>

                            <div>
                                <h4>{action.title}</h4>
                                <p>{action.description}</p>
                            </div>

                            <ArrowUpRight
                                size={17}
                                className="quick-action-arrow"
                            />
                        </Link>
                    );
                })}
            </div>
        </section>
    );
};

export default QuickActions;

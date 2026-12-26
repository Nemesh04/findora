import React from "react";
import { Edit, Trash2, Power, Image as ImageIcon } from "lucide-react";

const CategoryTable = ({ categories, onEdit, onDelete, onToggle }) => {
    if (!categories.length) {
        return (
            <div className="category-empty">
                <LayersFallback />
                <h3>No categories found</h3>
                <p>Try changing your search or create a new category.</p>
            </div>
        );
    }

    return (
        <div className="category-table-wrapper">
            <table className="category-table">
                <thead>
                    <tr>
                        <th>Category</th>
                        <th>Description</th>
                        <th>Slug</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {categories.map((category) => (
                        <tr key={category.id}>
                            <td>
                                <div className="category-name-cell">
                                    {category.image ? (
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                        />
                                    ) : (
                                        <div className="category-image-placeholder">
                                            <ImageIcon size={20} />
                                        </div>
                                    )}

                                    <div>
                                        <strong>{category.name}</strong>
                                        <small>Category #{category.id}</small>
                                    </div>
                                </div>
                            </td>

                            <td className="category-description">
                                {category.description || "No description"}
                            </td>

                            <td>
                                <code>{category.slug || "-"}</code>
                            </td>

                            <td>
                                <span
                                    className={`category-status ${
                                        category.is_active ? "active" : "inactive"
                                    }`}
                                >
                                    {category.is_active ? "Active" : "Inactive"}
                                </span>
                            </td>

                            <td>
                                {category.created_at
                                    ? new Date(category.created_at).toLocaleDateString()
                                    : "-"}
                            </td>

                            <td>
                                <div className="category-actions">
                                    <button
                                        title="Edit"
                                        onClick={() => onEdit(category)}
                                    >
                                        <Edit size={17} />
                                    </button>

                                    <button
                                        title={category.is_active ? "Deactivate" : "Activate"}
                                        onClick={() => onToggle(category)}
                                    >
                                        <Power size={17} />
                                    </button>

                                    <button
                                        className="delete"
                                        title="Delete"
                                        onClick={() => onDelete(category)}
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const LayersFallback = () => (
    <div className="category-empty-icon">
        <ImageIcon size={28} />
    </div>
);

export default CategoryTable;
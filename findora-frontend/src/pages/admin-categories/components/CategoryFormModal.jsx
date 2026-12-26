import React, { useEffect, useState } from "react";
import { X, Upload, Layers } from "lucide-react";

const CategoryFormModal = ({ open, category, onClose, onSubmit, loading }) => {
    const [form, setForm] = useState({
        name: "",
        description: "",
        icon: "",
        is_active: true,
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");

    useEffect(() => {
        if (open) {
            setForm({
                name: category?.name || "",
                description: category?.description || "",
                icon: category?.icon || "",
                is_active: category ? category.is_active : true,
            });

            setImage(null);
            setPreview(category?.image || "");
        }
    }, [open, category]);

    if (!open) return null;

    const handleChange = (e) => {
        const { name, value, checked, type } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleImage = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("name", form.name.trim());
        formData.append("description", form.description);
        formData.append("icon", form.icon);
        formData.append("is_active", String(form.is_active));

        if (image) {
            formData.append("image", image);
        }

        onSubmit(formData);
    };

    return (
        <div className="category-modal-overlay" onClick={onClose}>
            <div
                className="category-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="category-modal-header">
                    <div>
                        <span className="category-modal-icon">
                            <Layers size={21} />
                        </span>
                        <div>
                            <h2>{category ? "Edit Category" : "Create Category"}</h2>
                            <p>
                                {category
                                    ? "Update category information"
                                    : "Add a new lost and found category"}
                            </p>
                        </div>
                    </div>

                    <button type="button" onClick={onClose}>
                        <X size={21} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="category-form-group">
                        <label>Category Name *</label>
                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="e.g. Electronics"
                            required
                            maxLength={150}
                        />
                    </div>

                    <div className="category-form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Write category description..."
                            rows={4}
                        />
                    </div>

                    <div className="category-form-group">
                        <label>Icon</label>
                        <input
                            name="icon"
                            value={form.icon}
                            onChange={handleChange}
                            placeholder="e.g. smartphone"
                        />
                        <small>Enter the icon value supported by your backend.</small>
                    </div>

                    <div className="category-form-group">
                        <label>Category Image</label>
                        <label className="category-upload-box">
                            {preview ? (
                                <img src={preview} alt="Category preview" />
                            ) : (
                                <>
                                    <Upload size={25} />
                                    <span>Click to upload image</span>
                                </>
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImage}
                            />
                        </label>
                    </div>

                    <label className="category-active-toggle">
                        <input
                            type="checkbox"
                            name="is_active"
                            checked={form.is_active}
                            onChange={handleChange}
                        />
                        <span>Category is active</span>
                    </label>

                    <div className="category-modal-footer">
                        <button
                            type="button"
                            className="category-cancel-btn"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="category-save-btn"
                            disabled={loading}
                        >
                            {loading
                                ? "Saving..."
                                : category
                                ? "Update Category"
                                : "Create Category"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CategoryFormModal;
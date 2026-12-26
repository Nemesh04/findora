import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    RefreshCw,
    Layers,
    SlidersHorizontal,
} from "lucide-react";
import toast from "react-hot-toast";

import API from "../../services/api";
import CategoryStats from "./components/CategoryStats";
import CategoryTable from "./components/CategoryTable";
import CategoryFormModal from "./components/CategoryFormModal";
import "./AdminCategories.css";
import "./components/AdminCategoryComponents.css";

const AdminCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);

            const response = await API.get("/categories/");
            const payload = response.data?.data ?? response.data;

            const list = Array.isArray(payload)
                ? payload
                : payload?.results || [];

            setCategories(list);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to load categories"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            const term = search.toLowerCase();

            const matchesSearch =
                category.name?.toLowerCase().includes(term) ||
                category.description?.toLowerCase().includes(term) ||
                category.slug?.toLowerCase().includes(term);

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && category.is_active) ||
                (statusFilter === "INACTIVE" && !category.is_active);

            return matchesSearch && matchesStatus;
        });
    }, [categories, search, statusFilter]);

    const openCreateModal = () => {
        setSelectedCategory(null);
        setModalOpen(true);
    };

    const openEditModal = (category) => {
        setSelectedCategory(category);
        setModalOpen(true);
    };

    const handleSave = async (formData) => {
        try {
            setSaving(true);

            if (selectedCategory) {
                await API.patch(
                    `/categories/${selectedCategory.id}/`,
                    formData,
                    { headers: { "Content-Type": "multipart/form-data" } }
                );

                toast.success("Category updated successfully");
            } else {
                await API.post("/categories/", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });

                toast.success("Category created successfully");
            }

            setModalOpen(false);
            setSelectedCategory(null);
            await fetchCategories();
        } catch (error) {
            const errors = error.response?.data?.errors;
            const firstError = errors
                ? Object.values(errors).flat()[0]
                : null;

            toast.error(
                firstError ||
                error.response?.data?.message ||
                "Unable to save category"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async (category) => {
        const action = category.is_active ? "deactivate" : "activate";

        if (!window.confirm(`Are you sure you want to ${action} this category?`)) {
            return;
        }

        try {
            const formData = new FormData();
            formData.append("is_active", String(!category.is_active));

            await API.patch(`/categories/${category.id}/`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            toast.success(`Category ${action}d successfully`);
            await fetchCategories();
        } catch (error) {
            toast.error(
                error.response?.data?.message || `Unable to ${action} category`
            );
        }
    };

    const handleDelete = async (category) => {
        if (
            !window.confirm(
                `Delete "${category.name}"? This will deactivate the category.`
            )
        ) {
            return;
        }

        try {
            await API.delete(`/categories/${category.id}/`);
            toast.success("Category deactivated successfully");
            await fetchCategories();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to delete category"
            );
        }
    };

    return (
        <div className="admin-categories-page">
            <div className="admin-categories-heading">
                <div>
                    <div className="admin-categories-breadcrumb">
                        Dashboard <span>/</span> Category Management
                    </div>

                    <h1>Category Management</h1>

                    <p>
                        Organize and manage categories across the Findora platform.
                    </p>
                </div>

                <button
                    className="admin-category-add-btn"
                    onClick={openCreateModal}
                >
                    <Plus size={19} />
                    Add Category
                </button>
            </div>

            <CategoryStats categories={categories} />

            <div className="admin-category-content">
                <div className="admin-category-toolbar">
                    <div className="admin-category-toolbar-title">
                        <div className="admin-category-title-icon">
                            <Layers size={20} />
                        </div>

                        <div>
                            <h2>All Categories</h2>
                            <p>{filteredCategories.length} categories found</p>
                        </div>
                    </div>

                    <div className="admin-category-controls">
                        <div className="admin-category-search">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search categories..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="admin-category-filter">
                            <SlidersHorizontal size={17} />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="ALL">All Status</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>

                        <button
                            className="admin-category-refresh"
                            onClick={fetchCategories}
                            title="Refresh"
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="admin-category-loading">
                        <div className="category-loader"></div>
                        <p>Loading categories...</p>
                    </div>
                ) : (
                    <CategoryTable
                        categories={filteredCategories}
                        onEdit={openEditModal}
                        onDelete={handleDelete}
                        onToggle={handleToggle}
                    />
                )}
            </div>

            <CategoryFormModal
                open={modalOpen}
                category={selectedCategory}
                onClose={() => {
                    setModalOpen(false);
                    setSelectedCategory(null);
                }}
                onSubmit={handleSave}
                loading={saving}
            />
        </div>
    );
};

export default AdminCategories;
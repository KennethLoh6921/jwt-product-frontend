import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../utils/api";

function EditProduct() {
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        category: "",
        inStock: true,
        imageUrl: "",
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const navigate = useNavigate();
    const { id } = useParams();

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        try {
            const response = await api.get(`/products/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setFormData({
                name: response.data.name,
                description: response.data.description || "",
                price: response.data.price,
                category: response.data.category || "",
                inStock: response.data.inStock,
                imageUrl: response.data.imageUrl || "",
            });
        } catch (err) {
            if (err.response?.status === 401 || err.response?.status === 403) {
                localStorage.removeItem("token");
                navigate("/");
            } else if (err.response?.status === 404) {
                setError("Product not found");
            } else {
                setError("Failed to fetch product");
            }
        } finally {
            setFetchLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Validation
        if (!formData.name.trim()) {
            setError("Product name is required");
            return;
        }

        if (!formData.price || formData.price <= 0) {
            setError("Price must be a positive number");
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/");
                return;
            }

            await api.patch(
                `/products/${id}`,
                {
                    ...formData,
                    price: parseFloat(formData.price),
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            navigate("/products");
        } catch (err) {
            if (err.response?.status === 401 || err.response?.status === 403) {
                localStorage.removeItem("token");
                navigate("/");
            } else if (err.response?.status === 404) {
                setError("Product not found");
            } else {
                setError(err.response?.data?.message || "Failed to update product");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        setError("");
        setLoading(true);

        try {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/");
                return;
            }

            await api.delete(`/products/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            navigate("/products");
        } catch (err) {
            if (err.response?.status === 401 || err.response?.status === 403) {
                localStorage.removeItem("token");
                navigate("/");
            } else if (err.response?.status === 404) {
                setError("Product not found");
            } else {
                setError("Failed to delete product");
            }
        } finally {
            setLoading(false);
            setShowDeleteConfirm(false);
        }
    };

    const handleCancel = () => {
        navigate("/products");
    };

    if (fetchLoading) {
        return <div style={styles.loading}>Loading product...</div>;
    }

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Edit Product</h2>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Product Name *</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} style={styles.input} placeholder="Enter product name" />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} style={styles.textarea} placeholder="Enter product description" rows="4" />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Price *</label>
                        <input type="number" name="price" value={formData.price} onChange={handleChange} style={styles.input} placeholder="Enter price" step="0.01" min="0" />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Category</label>
                        <input type="text" name="category" value={formData.category} onChange={handleChange} style={styles.input} placeholder="Enter category" />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Image URL</label>
                        <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} style={styles.input} placeholder="Enter image URL" />
                    </div>

                    <div style={styles.checkboxGroup}>
                        <label style={styles.checkboxLabel}>
                            <input type="checkbox" name="inStock" checked={formData.inStock} onChange={handleChange} style={styles.checkbox} />
                            In Stock
                        </label>
                    </div>

                    {error && <p style={styles.error}>{error}</p>}

                    <div style={styles.buttonGroup}>
                        <button type="submit" style={styles.submitButton} disabled={loading}>
                            {loading ? "Updating..." : "Update Product"}
                        </button>
                        <button type="button" onClick={handleCancel} style={styles.cancelButton}>
                            Cancel
                        </button>
                    </div>

                    <button type="button" onClick={() => setShowDeleteConfirm(true)} style={styles.deleteButton} disabled={loading}>
                        Delete Product
                    </button>
                </form>
            </div>

            {showDeleteConfirm && (
                <div style={styles.modal}>
                    <div style={styles.modalContent}>
                        <h3>Confirm Delete</h3>
                        <p>Are you sure you want to delete this product?</p>
                        <div style={styles.modalButtons}>
                            <button onClick={handleDelete} style={styles.confirmDeleteButton} disabled={loading}>
                                {loading ? "Deleting..." : "Confirm Delete"}
                            </button>
                            <button onClick={() => setShowDeleteConfirm(false)} style={styles.modalCancelButton} disabled={loading}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        padding: "20px",
    },
    card: {
        backgroundColor: "white",
        padding: "40px",
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        width: "100%",
        maxWidth: "600px",
    },
    title: {
        textAlign: "center",
        marginBottom: "30px",
        color: "#333",
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "20px",
    },
    inputGroup: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },
    label: {
        fontWeight: "500",
        color: "#555",
    },
    input: {
        padding: "12px",
        border: "1px solid #ddd",
        borderRadius: "4px",
        fontSize: "14px",
    },
    textarea: {
        padding: "12px",
        border: "1px solid #ddd",
        borderRadius: "4px",
        fontSize: "14px",
        resize: "vertical",
    },
    checkboxGroup: {
        display: "flex",
        alignItems: "center",
    },
    checkboxLabel: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        fontSize: "14px",
        color: "#555",
    },
    checkbox: {
        width: "18px",
        height: "18px",
        cursor: "pointer",
    },
    buttonGroup: {
        display: "flex",
        gap: "10px",
    },
    submitButton: {
        flex: 1,
        padding: "12px",
        backgroundColor: "#007bff",
        color: "white",
        border: "none",
        borderRadius: "4px",
        fontSize: "16px",
        fontWeight: "500",
        cursor: "pointer",
    },
    cancelButton: {
        flex: 1,
        padding: "12px",
        backgroundColor: "#6c757d",
        color: "white",
        border: "none",
        borderRadius: "4px",
        fontSize: "16px",
        fontWeight: "500",
        cursor: "pointer",
    },
    deleteButton: {
        width: "100%",
        padding: "12px",
        backgroundColor: "#dc3545",
        color: "white",
        border: "none",
        borderRadius: "4px",
        fontSize: "16px",
        fontWeight: "500",
        cursor: "pointer",
        marginTop: "10px",
    },
    error: {
        color: "red",
        fontSize: "14px",
        textAlign: "center",
        margin: "0",
    },
    loading: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        fontSize: "20px",
    },
    modal: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
    },
    modalContent: {
        backgroundColor: "white",
        padding: "30px",
        borderRadius: "8px",
        maxWidth: "400px",
        width: "90%",
    },
    modalButtons: {
        display: "flex",
        gap: "10px",
        marginTop: "20px",
    },
    confirmDeleteButton: {
        flex: 1,
        padding: "10px",
        backgroundColor: "#dc3545",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        fontWeight: "500",
    },
    modalCancelButton: {
        flex: 1,
        padding: "10px",
        backgroundColor: "#6c757d",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        fontWeight: "500",
    },
};

export default EditProduct;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

function AddProduct() {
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
    const navigate = useNavigate();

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

            await api.post(
                "/products",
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
            } else {
                setError(err.response?.data?.message || "Failed to create product");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        navigate("/products");
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Add New Product</h2>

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
                            {loading ? "Creating..." : "Create Product"}
                        </button>
                        <button type="button" onClick={handleCancel} style={styles.cancelButton}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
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
        backgroundColor: "#28a745",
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
    error: {
        color: "red",
        fontSize: "14px",
        textAlign: "center",
        margin: "0",
    },
};

export default AddProduct;

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        try {
            const response = await api.get("/products", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setProducts(response.data);
        } catch (err) {
            if (err.response?.status === 401 || err.response?.status === 403) {
                localStorage.removeItem("token");
                navigate("/");
            } else {
                setError("Failed to fetch products");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    const handleAddProduct = () => {
        navigate("/products/new");
    };

    const handleEditProduct = (id) => {
        navigate(`/products/edit/${id}`);
    };

    if (loading) {
        return <div style={styles.loading}>Loading products...</div>;
    }

    if (error) {
        return <div style={styles.error}>{error}</div>;
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>Products</h1>
                <div style={styles.headerButtons}>
                    <button onClick={handleAddProduct} style={styles.addButton}>
                        Add New Product
                    </button>
                    <button onClick={handleLogout} style={styles.logoutButton}>
                        Logout
                    </button>
                </div>
            </div>

            <div style={styles.grid}>
                {products.map((product) => (
                    <div key={product._id} style={styles.card}>
                        {product.imageUrl && <img src={product.imageUrl} alt={product.name} style={styles.image} />}
                        <div style={styles.content}>
                            <h3 style={styles.productName}>{product.name}</h3>
                            <p style={styles.description}>{product.description}</p>
                            <p style={styles.price}>${product.price.toFixed(2)}</p>
                            <p style={styles.category}>Category: {product.category}</p>
                            <p style={product.inStock ? styles.inStock : styles.outOfStock}>{product.inStock ? "✓ In Stock" : "✗ Out of Stock"}</p>
                            <button onClick={() => handleEditProduct(product._id)} style={styles.editButton}>
                                Edit
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

const styles = {
    container: {
        padding: "20px",
        maxWidth: "1200px",
        margin: "0 auto",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "30px",
        flexWrap: "wrap",
        gap: "10px",
    },
    headerButtons: {
        display: "flex",
        gap: "10px",
    },
    addButton: {
        padding: "10px 20px",
        backgroundColor: "#28a745",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "500",
    },
    logoutButton: {
        padding: "10px 20px",
        backgroundColor: "#dc3545",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: "14px",
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
        gap: "20px",
    },
    card: {
        backgroundColor: "white",
        borderRadius: "8px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        overflow: "hidden",
    },
    image: {
        width: "100%",
        height: "200px",
        objectFit: "cover",
    },
    content: {
        padding: "16px",
    },
    productName: {
        margin: "0 0 10px 0",
        fontSize: "18px",
        color: "#333",
    },
    description: {
        margin: "0 0 10px 0",
        fontSize: "14px",
        color: "#666",
        lineHeight: "1.4",
    },
    price: {
        margin: "10px 0",
        fontSize: "20px",
        fontWeight: "bold",
        color: "#007bff",
    },
    category: {
        margin: "5px 0",
        fontSize: "14px",
        color: "#888",
    },
    inStock: {
        margin: "5px 0 15px 0",
        fontSize: "14px",
        color: "#28a745",
        fontWeight: "500",
    },
    outOfStock: {
        margin: "5px 0 15px 0",
        fontSize: "14px",
        color: "#dc3545",
        fontWeight: "500",
    },
    editButton: {
        width: "100%",
        padding: "10px",
        backgroundColor: "#007bff",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "500",
    },
    loading: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        fontSize: "20px",
    },
    error: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        fontSize: "20px",
        color: "red",
    },
};

export default Products;

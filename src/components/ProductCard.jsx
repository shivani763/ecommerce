import { Link } from "react-router-dom";
import "../styles/ProductCard.css";

export default function ProductCard({ product }) {
  return (
    <div className="product-card">
      {product.image_url && (
        <img src={product.image_url} alt={product.name} className="product-image" />
      )}
      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="category">{product.category_name || "Uncategorized"}</p>
        <p className="description">{product.description?.substring(0, 50)}...</p>
        <div className="product-footer">
          <span className="price">${product.price}</span>
          <Link to={`/product/${product.id}`} className="view-btn">
            View
          </Link>
        </div>
      </div>
    </div>
  );
}

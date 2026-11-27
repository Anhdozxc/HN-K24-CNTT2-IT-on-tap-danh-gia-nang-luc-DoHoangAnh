import { Link } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

function formatPrice(price) {
  return `${new Intl.NumberFormat('vi-VN').format(price)} ₫`;
}

export default function ProductRow({ product, categoryMap, onDelete }) {
  const categoryLabel =
    categoryMap?.[product.category] ||
    categoryNames[product.category] ||
    product.category;
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="cell-name">
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="out-of-stock">Hết hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={isActive ? 'badge badge-active' : 'badge badge-inactive'}
        >
          {isActive ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="actions">
          <Link
            to={`/products/${product.id}/edit`}
            data-testid="edit-button"
            className="btn-sm"
          >
            Sửa
          </Link>
          <button
            type="button"
            data-testid="delete-button"
            className="btn-sm btn-danger"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}

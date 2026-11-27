import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (categories.length > 0) return;
    let cancelled = false;

    api
      .get('/categories')
      .then((res) => {
        if (!cancelled) setCategories(res.data || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/products', {
          params: { page: 1, limit: 10 },
        });
        if (!cancelled) {
          setProducts(res.data?.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              'Không thể tải danh sách sản phẩm',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  const categoryMap = {};
  categories.forEach((c) => {
    categoryMap[c.id] = c.name;
  });

  return (
    <>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <Link to="/products/new" data-testid="add-button" className="btn-primary">
          Thêm sản phẩm
        </Link>
      </div>

      {loading && (
        <div data-testid="loading" className="box">
          Đang tải dữ liệu...
        </div>
      )}

      {!loading && error && (
        <div data-testid="error-message" className="box error-box">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn-primary"
            onClick={() => setReloadCount((c) => c + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state" className="box">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable products={products} categoryMap={categoryMap} />
      )}
    </>
  );
}

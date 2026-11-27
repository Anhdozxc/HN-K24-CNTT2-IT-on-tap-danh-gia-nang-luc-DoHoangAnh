import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import useProductSearch from '../hooks/useProductSearch.js';
import { useToast } from '../context/ToastContext.jsx';

const LIMIT = 10;

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const qUrl = (searchParams.get('q') || '').trim();
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const rawPage = Number(searchParams.get('page') || 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const [keyword, setKeyword] = useState(qUrl);
  const [categories, setCategories] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Đồng bộ lại ô tìm kiếm khi Back/Forward hoặc mở thẳng URL
  useEffect(() => {
    setKeyword(qUrl);
  }, [qUrl]);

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
  }, [reloadKey]);

  // Debounce 400ms cho ô tìm kiếm
  useEffect(() => {
    const trimmed = keyword.trim();
    if (trimmed === qUrl) return;

    const timer = setTimeout(() => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) next.set('q', trimmed);
        else next.delete('q');
        next.set('page', '1');
        return next;
      });
    }, 400);

    return () => clearTimeout(timer);
  }, [keyword, qUrl]);

  const { data, total, loading, error } = useProductSearch(
    { q: qUrl, category, status, page, limit: LIMIT },
    reloadKey,
  );

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // Xử lý biên khi page trên URL vượt quá tổng số trang (VD: page=999)
  useEffect(() => {
    if (!loading && !error && total > 0 && page > totalPages) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('page', String(totalPages));
          return next;
        },
        { replace: true },
      );
    }
  }, [loading, error, total, page, totalPages]);

  const categoryMap = {};
  categories.forEach((c) => {
    categoryMap[c.id] = c.name;
  });

  function changeFilter(key, value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      next.set('page', '1');
      return next;
    });
  }

  function changePage(newPage) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(newPage));
      return next;
    });
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      if (data.length === 1 && page > 1) {
        changePage(page - 1);
      } else {
        setReloadKey((k) => k + 1);
      }
    } catch {
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <Link to="/products/new" data-testid="add-button" className="btn-primary">
          Thêm sản phẩm
        </Link>
      </div>

      <div className="toolbar">
        <input
          type="text"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <select
          data-testid="category-filter"
          value={category}
          onChange={(e) => changeFilter('category', e.target.value)}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          data-testid="status-filter"
          value={status}
          onChange={(e) => changeFilter('status', e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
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
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <div data-testid="empty-state" className="box">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <>
          <ProductTable
            products={data}
            categoryMap={categoryMap}
            onDelete={setDeleteTarget}
          />
          <div data-testid="pagination" className="pagination">
            <button
              type="button"
              data-testid="page-prev"
              className="btn-sm"
              disabled={page <= 1}
              onClick={() => changePage(page - 1)}
            >
              Trước
            </button>
            <span data-testid="page-current">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              data-testid="page-next"
              className="btn-sm"
              disabled={page >= totalPages}
              onClick={() => changePage(page + 1)}
            >
              Sau
            </button>
          </div>
        </>
      )}

      {deleteTarget && (
        <div className="modal-backdrop">
          <div data-testid="confirm-dialog" className="modal">
            <p>
              Bạn có chắc muốn xoá sản phẩm <strong>{deleteTarget.name}</strong>?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                data-testid="confirm-no"
                className="btn-sm"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                data-testid="confirm-yes"
                className="btn-primary"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting ? 'Đang xoá...' : 'Đồng ý'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

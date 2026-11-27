import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';

const SKU_REGEX = /^[A-Z]{3}-\d{4}$/;

export default function ProductFormPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '0',
    status: 'active',
  });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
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
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  }

  function validate() {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    if (trimmedName.length < 3 || trimmedName.length > 100) {
      nextErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
    }

    if (!SKU_REGEX.test(form.sku)) {
      nextErrors.sku =
        'SKU phải đúng định dạng ABC-1234 (3 chữ in hoa, gạch ngang, 4 chữ số)';
    }

    if (!form.category) {
      nextErrors.category = 'Vui lòng chọn danh mục';
    }

    const priceStr = String(form.price).trim();
    const priceNum = Number(priceStr);
    if (priceStr === '' || !Number.isFinite(priceNum) || priceNum <= 0) {
      nextErrors.price = 'Giá phải là số lớn hơn 0';
    }

    const stockStr = String(form.stock).trim();
    const stockNum = Number(stockStr);
    if (stockStr === '' || !Number.isInteger(stockNum) || stockNum < 0) {
      nextErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }

    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError('');
    setSaving(true);

    try {
      await api.post('/products', {
        name: form.name.trim(),
        sku: form.sku,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        status: form.status,
      });
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 409 || (status === 400 && data?.field)) {
        setErrors({
          [data?.field || 'sku']: data?.message || 'Dữ liệu không hợp lệ',
        });
      } else {
        setSubmitError(data?.message || err.message || 'Không thể lưu sản phẩm');
      }
      setSaving(false);
    }
  }

  return (
    <div className="form-card">
      <div className="page-header">
        <h1>Thêm sản phẩm</h1>
        <Link to="/products" className="btn-sm">
          Quay lại
        </Link>
      </div>

      <form data-testid="product-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Ví dụ: Bàn phím cơ K87"
          />
          {errors.name && (
            <p data-testid="field-error-name" className="field-error">
              {errors.name}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={form.sku}
            onChange={handleChange}
            placeholder="Ví dụ: KEY-0001"
          />
          {errors.sku && (
            <p data-testid="field-error-sku" className="field-error">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p data-testid="field-error-category" className="field-error">
              {errors.category}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="price">Giá (₫)</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            placeholder="Ví dụ: 1290000"
          />
          {errors.price && (
            <p data-testid="field-error-price" className="field-error">
              {errors.price}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
          />
          {errors.stock && (
            <p data-testid="field-error-stock" className="field-error">
              {errors.stock}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        {submitError && <p className="field-error submit-error">{submitError}</p>}

        <button
          type="submit"
          data-testid="submit-button"
          className="btn-primary"
          disabled={saving}
        >
          {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
        </button>
      </form>
    </div>
  );
}

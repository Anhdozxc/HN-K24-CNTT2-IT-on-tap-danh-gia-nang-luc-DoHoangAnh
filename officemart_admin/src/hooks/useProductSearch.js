import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params, reloadKey = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const q = (params.q || '').trim();
  const category = params.category || '';
  const status = params.status || '';
  const page = params.page || 1;
  const limit = params.limit || 10;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/products', {
          params: { q, category, status, page, limit },
          signal: controller.signal,
        });
        setData(res.data?.data || []);
        setTotal(res.data?.total || 0);
      } catch (err) {
        if (axios.isCancel(err)) return;
        setError(
          err.response?.data?.message ||
            err.message ||
            'Không thể tải danh sách sản phẩm',
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [q, category, status, page, limit, reloadKey]);

  return { data, total, loading, error };
}

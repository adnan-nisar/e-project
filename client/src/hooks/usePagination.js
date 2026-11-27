import { useState } from 'react';

export const usePagination = (initialPage = 1, initialLimit = 10) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [total, setTotal] = useState(0);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  const nextPage = () => {
    if (hasNextPage) setPage((prev) => prev + 1);
  };

  const prevPage = () => {
    if (hasPrevPage) setPage((prev) => prev - 1);
  };

  const goToPage = (pageNumber) => {
    const target = Math.max(1, Math.min(pageNumber, totalPages));
    setPage(target);
  };

  const reset = () => {
    setPage(initialPage);
  };

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage,
    hasPrevPage,
    setPage,
    setLimit,
    setTotal,
    nextPage,
    prevPage,
    goToPage,
    reset,
  };
};

export default usePagination;

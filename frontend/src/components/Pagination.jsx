function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <ul className="pagination justify-content-center mt-3 mb-0">
      <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
        <button className="page-link" onClick={() => onChange(page - 1)}>Previous</button>
      </li>
      {pages.map((n) => (
        <li key={n} className={`page-item ${n === page ? 'active' : ''}`}>
          <button className="page-link" onClick={() => onChange(n)}>{n}</button>
        </li>
      ))}
      <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
        <button className="page-link" onClick={() => onChange(page + 1)}>Next</button>
      </li>
    </ul>
  );
}
export default Pagination;
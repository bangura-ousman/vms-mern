import { useEffect, useState } from 'react';
import { BRANCHES, loadBranches } from '../utils/branches';

function BranchFilter({ value, onChange }) {
  const [branches, setBranches] = useState(BRANCHES);

  useEffect(() => {
    loadBranches().then(setBranches).catch(() => {});
  }, []);

  return (
    <select className="form-select w-auto" aria-label="Branch" value={value}
      onChange={(e) => onChange(e.target.value)}>
      <option value="">All branches</option>
      {branches.map((b) => <option key={b} value={b}>{b}</option>)}
    </select>
  );
}
export default BranchFilter;

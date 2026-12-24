import { BRANCHES } from '../utils/branches';

function BranchFilter({ value, onChange }) {
  return (
    <select className="form-select w-auto" aria-label="Branch" value={value}
      onChange={(e) => onChange(e.target.value)}>
      <option value="">All branches</option>
      {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
    </select>
  );
}
export default BranchFilter;

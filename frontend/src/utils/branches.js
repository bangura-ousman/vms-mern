import { getUsers } from '../services/userService';
export const BRANCHES = ['Banjul Main Branch', 'Serrekunda Branch', 'Brikama Branch'];

export const loadBranches = () =>
  getUsers({ limit: 100 }).then((res) => [
    ...new Set([...BRANCHES, ...res.data.data.map((u) => u.branch).filter(Boolean)]),
  ]);

'use client';

import { useAdmin } from '../AdminDataProvider';

export function CustomersPanel() {
  const { data } = useAdmin();
  if (!data) return null;

  return <>
    <h3>Customer directory</h3>
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Mobile</th>
            <th>Email</th>
            <th>Verified email</th>
            <th>Joined</th>
          </tr>
        </thead>
        <tbody>
          {data.users.map(u => <tr key={u.id}>
            <td>{u.name}</td>
            <td>{u.mobile}</td>
            <td>{u.email}</td>
            <td>{u.emailVerified ? 'Yes' : 'No'}</td>
            <td>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
          </tr>)}
        </tbody>
      </table>
    </div>
    {!data.users.length && <p className="empty-state">Customers appear after their first booking.</p>}
  </>;
}

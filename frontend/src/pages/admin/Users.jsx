import { useEffect, useState } from "react";
import { userApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import Spinner, { EmptyState } from "../../components/Spinner";

export default function Users() {
  const { profile } = useAuth();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const isSuperAdmin = profile?.role === "superadmin";

  const load = () => {
    setLoading(true);
    userApi
      .list(roleFilter || undefined)
      .then((r) => setUsers(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, [roleFilter]);

  const changeRole = async (fn, id) => {
    setError("");
    setBusyId(id);
    try {
      await fn(id);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">User management</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Users</h1>
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ maxWidth: 180 }}>
          <option value="">All roles</option>
          <option value="student">Student</option>
          <option value="admin">Admin</option>
          <option value="superadmin">Super admin</option>
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="card">
        {loading ? (
          <Spinner />
        ) : users.length ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                {isSuperAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td className="muted">{u.email}</td>
                  <td>
                    <span
                      className={
                        "badge " +
                        (u.role === "superadmin" ? "badge-strong" : u.role === "admin" ? "badge-medium" : "badge-weak")
                      }
                    >
                      {u.role}
                    </span>
                  </td>
                  {isSuperAdmin && (
                    <td>
                      {u.role === "student" && (
                        <button
                          className="btn btn-ghost btn-sm"
                          disabled={busyId === u._id}
                          onClick={() => changeRole(userApi.promote, u._id)}
                        >
                          Promote to admin
                        </button>
                      )}
                      {u.role === "admin" && (
                        <button
                          className="btn btn-ghost btn-sm"
                          disabled={busyId === u._id}
                          onClick={() => changeRole(userApi.demote, u._id)}
                        >
                          Demote to student
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No users found" />
        )}
      </div>
    </div>
  );
}

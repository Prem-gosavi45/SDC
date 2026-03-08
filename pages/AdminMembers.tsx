import { api } from "../services/api.ts";
import React, { useState, useMemo, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { User, Role, Task, TaskPriority } from "../types";
import { StatCard } from "../components/StatCard";
import { Toast } from "../components/Toast";
import {
  Users,
  UserPlus,
  Clock,
  Trophy,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Search,
  ClipboardList,
  Calendar,
  Eye,
  EyeOff,
  Loader2,
  AlertTriangle,
  Power,
  UserCheck,
  UserX,
} from "lucide-react";

export const AdminMembers: React.FC = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showInactive, setShowInactive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [toast, setToast] =
    useState<{ message: string; type: "success" | "error" } | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"ADD" | "EDIT">("ADD");

  const [formData, setFormData] = useState<Partial<User>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskAssignee, setTaskAssignee] = useState<User | null>(null);

  const [taskForm, setTaskForm] = useState<Partial<Task>>({
    title: "",
    description: "",
    points: 15,
    dueDate: "",
    priority: "MEDIUM",
  });

  /* ================= LOAD DATA ================= */

  const loadData = async () => {
    setLoading(true);

    const usersRes = await api("listUsers");
    if (usersRes.success) setUsers(usersRes.users);

    const attendanceRes = await api("getAttendance");
    if (attendanceRes.success) setAttendance(attendanceRes.records);

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ================= STATS ================= */

  const { attendanceStats, topPerformer, pendingMembers, filteredMembers } =
    useMemo(() => {
      const today = new Date().toISOString().split("T")[0];

      const todayRecords = attendance.filter((a) => a.date === today);

      const active = todayRecords.filter((a) => a.isActive).length;
      const present = todayRecords.filter((a) => a.status === "PRESENT").length;

      const top = [...users].sort((a, b) => b.totalScore - a.totalScore)[0];

      const pending = users.filter(
        (u) => u.status?.toLowerCase() === "pending"
      );

      const filtered = users.filter((m) => {
        const matchesSearch =
          m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (m.position &&
            m.position.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesStatus = showInactive
          ? true
          : m.status?.toUpperCase() !== "INACTIVE" &&
          m.status?.toUpperCase() !== "REJECTED";
        return matchesSearch && matchesStatus;
      });

      return {
        attendanceStats: { active, present },
        topPerformer: top,
        pendingMembers: pending,
        filteredMembers: filtered,
      };
    }, [users, attendance, searchQuery, showInactive]);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
  };

  /* ================= MEMBER ACTIONS ================= */

  const handleApproveMember = async (id: string, name: string) => {
    const res = await api("approve", { uid: id });

    if (res.success) {
      showToast(`Approved ${name}`, "success");
      loadData(); // 🔄 refresh
    } else {
      showToast("Approval failed", "error");
    }
  };

  const handleRejectMember = async (id: string, name: string) => {
    const res = await api("reject", { uid: id });

    if (res.success) {
      showToast(`Rejected ${name}`, "success");
      loadData(); // 🔄 refresh
    } else {
      showToast("Reject failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this member permanently?")) return;

    const res = await api("deleteUser", { uid: id });

    if (res.success) {
      showToast("Member deleted", "success");
      loadData(); // 🔄 refresh
    } else {
      showToast("Delete failed", "error");
    }
  };

  const handleToggleStatus = async (user: User) => {

    if (user.id === currentUser?.uid) {
      showToast("You cannot change your own status.", "error");
      return;
    }

    const newStatus = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    if (!window.confirm(`Change ${user.name}'s status to ${newStatus}?`)) {
      return;
    }

    try {
      const res = await api("updateStatus", {
        uid: user.uid,
        status: newStatus
      });

      if (res.success) {
        showToast("Status updated successfully", "success");
        loadData(); // 🔄 auto refresh
      } else {
        showToast("Failed to update status", "error");
      }

    } catch (err) {
      showToast("Server error", "error");
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm("Delete ALL members?")) return;

    setIsLoading(true);

    for (const u of users) {
      if (u.role !== "ADMIN") {
        await api("deleteUser", { uid: u.id });
      }
    }

    showToast("Members reset complete", "success");

    loadData();
    setIsLoading(false);
  };

  /* ================= ADD MEMBER ================= */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email) {
      showToast("Name and Email required", "error");
      return;
    }

    const uid = Date.now().toString();

    const res = await api("register", {
      uid,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      position: formData.position,
      password: formData.password,
      provider: "LOCAL",
      avatar: "",
    });

    if (res.success) {
      showToast("Member added", "success");
      setIsModalOpen(false);
      loadData();
    }
  };

  /* ================= ASSIGN TASK ================= */

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!taskAssignee) return;

    const taskId = Date.now().toString();

    const res = await api("addTask", {
      uid: taskAssignee.id,
      taskId,
      task: taskForm.title,
      description: taskForm.description,
      points: taskForm.points,
      dueDate: taskForm.dueDate,
    });

    if (res.success) {
      showToast("Task assigned", "success");
      setIsTaskModalOpen(false);
    }
  };

  /* ================= UI ================= */

  const memberCount = users.filter(
    (m) => m.role === "MEMBER" && m.status === "ACTIVE"
  ).length;

  if (loading) return <div>Loading...</div>;

  return (


    <div className="space-y-6 relative">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* HEADER */}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Member Management</h1>
          <p className="text-gray-500">View and manage all club members</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleDeleteAll}
            className="px-4 py-2 bg-red-100 text-red-600 rounded-lg flex items-center"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            Reset Members
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg flex items-center"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Member
          </button>
        </div>
      </div>

      {/* PENDING APPROVAL */}

      {pendingMembers.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-6">
          <h2 className="font-semibold mb-3">
            Pending Approvals ({pendingMembers.length})
          </h2>

          {pendingMembers.map((member) => (
            <div
              key={member.uid}
              className="flex justify-between items-center bg-white p-3 rounded-lg border"
            >
              <div>
                <p className="font-medium">{member.name}</p>
                <p className="text-sm text-gray-500">{member.email}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleApproveMember(member.uid, member.name)}
                  className="p-2 bg-green-100 text-green-600 rounded"
                >
                  <CheckCircle size={18} />
                </button>

                <button
                  onClick={() => handleRejectMember(member.uid, member.name)}
                  className="p-2 bg-red-100 text-red-600 rounded"
                >
                  <UserX size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STATS */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">

        <StatCard
          title="Total Active Members"
          value={memberCount}
          icon={Users}
          color="bg-blue-500"
        />

        <StatCard
          title="Active Today"
          value={attendanceStats.active}
          icon={Clock}
          color="bg-yellow-500"
        />

        <StatCard
          title="Present Today"
          value={attendanceStats.present}
          icon={CheckCircle}
          color="bg-green-500"
        />

        <StatCard
          title="Top Performer"
          value={topPerformer?.totalScore || 0}
          icon={Trophy}
          color="bg-purple-500"
          subtext={topPerformer?.name}
        />

      </div>

      {/* SEARCH */}

      <div className="flex items-center mt-6">

        <div className="relative w-80">

          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />

          <input
            type="text"
            placeholder="Search by name, email, position..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 border rounded-lg w-full"
          />

        </div>

        <button
          onClick={() => setShowInactive(!showInactive)}
          className="ml-auto flex items-center text-sm"
        >
          {showInactive ? <EyeOff size={16} /> : <Eye size={16} />}
          <span className="ml-2">
            {showInactive ? "Hide Inactive" : "Show Inactive/Rejected"}
          </span>
        </button>

      </div>

      {/* MEMBERS TABLE */}

      <div className="bg-white border rounded-xl mt-4 overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-50 text-sm">
            <tr>
              <th className="px-6 py-3 text-left">Member</th>
              <th className="px-6 py-3 text-left">Position</th>
              <th className="px-6 py-3 text-left">Role</th>
              <th className="px-6 py-3 text-left">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>

            {filteredMembers.map((member) => (

              <tr key={member.uid} className="border-t">

                <td className="px-6 py-4">

                  <div>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-sm text-gray-500">{member.email}</p>
                  </div>

                </td>

                <td className="px-6 py-4">{member.position}</td>

                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded text-xs">
                    {member.role}
                  </span>
                </td>

                <td className="px-6 py-4">

                  <span className={`px-2 py-1 rounded text-xs ${member.status === "ACTIVE"
                      ? "bg-green-100 text-green-600"
                      : member.status === "PENDING"
                        ? "bg-yellow-100 text-yellow-600"
                        : "bg-gray-100 text-gray-600"
                    }`}>
                    {member.status}
                  </span>

                </td>

                <td className="px-6 py-4 text-right">

                  <div className="flex justify-end gap-2">

                    <button
                      onClick={() => handleToggleStatus(member)}
                      className="text-green-600"
                    >
                      <Power size={18} />
                    </button>

                    <button
                      onClick={() => {
                        setTaskAssignee(member);
                        setIsTaskModalOpen(true);
                      }}
                      className="text-indigo-600"
                    >
                      <ClipboardList size={18} />
                    </button>

                    <button
                      className="text-gray-600"
                    >
                      <Edit2 size={18} />
                    </button>

                    <button
                      onClick={() => handleDelete(member.uid)}
                      className="text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>
        </table>

      </div>


      {/* ...YOUR UI CONTINUES EXACTLY SAME... */}

    </div>


  );
};
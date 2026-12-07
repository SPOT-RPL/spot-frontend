import { isAccountActive } from "@/lib/utils";
import type {
  AccountSortField,
  AccountSortOrder,
  AccountStatusCounts,
  AccountStatusFilter,
  AdminUserAccount,
} from "@/types/Admin/account";
import { useMemo, useState } from "react";

export function useAdminUserTable<T extends AdminUserAccount>(
  users: T[],
  getExtraSearchFields?: (user: T) => Array<string | undefined>,
) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] =
    useState<AccountStatusFilter>("Semua Status");
  const [sortField, setSortField] = useState<AccountSortField | null>(null);
  const [sortOrder, setSortOrder] = useState<AccountSortOrder>("asc");

  const statusCounts = useMemo<AccountStatusCounts>(() => {
    const active = users.filter((item) => isAccountActive(item.status)).length;
    return {
      all: users.length,
      active,
      inactive: users.length - active,
    };
  }, [users]);

  const handleSort = (field: AccountSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredUsers = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return users.filter((user) => {
      const extraValues = getExtraSearchFields
        ? getExtraSearchFields(user)
        : [];
      const searchableValues = [user.nama_lengkap, user.email, ...extraValues];

      const matchesSearch =
        !query ||
        searchableValues.some((val) =>
          (val || "").toLowerCase().includes(query),
        );

      const matchesStatus =
        selectedStatus === "Semua Status" ||
        (selectedStatus === "Aktif" && isAccountActive(user.status)) ||
        (selectedStatus === "Tidak Aktif" && !isAccountActive(user.status));

      return matchesSearch && matchesStatus;
    });
  }, [users, searchQuery, selectedStatus, getExtraSearchFields]);

  const sortedUsers = useMemo(() => {
    if (!sortField) return filteredUsers;

    return [...filteredUsers].sort((a, b) => {
      let valA = "";
      let valB = "";

      if (sortField === "nama") {
        valA = a.nama_lengkap.toLowerCase();
        valB = b.nama_lengkap.toLowerCase();
      } else if (sortField === "email") {
        valA = a.email.toLowerCase();
        valB = b.email.toLowerCase();
      } else if (sortField === "waktu") {
        valA = a.timeStamp || "";
        valB = b.timeStamp || "";
      } else if (sortField === "status") {
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredUsers, sortField, sortOrder]);

  return {
    searchQuery,
    setSearchQuery,
    selectedStatus,
    setSelectedStatus,
    sortField,
    sortOrder,
    statusCounts,
    handleSort,
    sortedUsers,
  };
}

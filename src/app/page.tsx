"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "~/trpc/react";

interface PersonToDelete {
  id: string;
  firstName: string;
  lastName: string;
}

export default function PeoplePage() {
  const router = useRouter();
  const utils = api.useUtils();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [personToDelete, setPersonToDelete] = useState<PersonToDelete | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const { data, isLoading, isError, error } = api.person.list.useQuery({
    search: search || undefined,
    page,
    pageSize: 20,
  });

  const deleteMutation = api.person.delete.useMutation({
    onSuccess: () => {
      setNotification({ type: "success", message: "Person deleted successfully" });
      setPersonToDelete(null);
      void utils.person.list.invalidate();
      setTimeout(() => setNotification(null), 3000);
    },
    onError: (err) => {
      setNotification({ type: "error", message: err.message });
      setPersonToDelete(null);
      setTimeout(() => setNotification(null), 5000);
    },
  });

  const handleDeleteClick = (e: React.MouseEvent, person: PersonToDelete) => {
    e.stopPropagation();
    setPersonToDelete(person);
  };

  const confirmDelete = () => {
    if (personToDelete) {
      deleteMutation.mutate({ id: personToDelete.id });
    }
  };

  const cancelDelete = () => {
    setPersonToDelete(null);
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-4xl">
        {notification && (
          <div
            className={`mb-4 rounded-lg p-4 ${
              notification.type === "success"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {notification.message}
          </div>
        )}

        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">People</h1>
          <Link
            href="/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Add Person
          </Link>
        </div>

        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        {isLoading && (
          <div className="py-8 text-center text-gray-500">Loading...</div>
        )}

        {isError && (
          <div className="rounded-lg bg-red-50 p-4 text-red-700">
            Error: {error.message}
          </div>
        )}

        {data?.people.length === 0 && (
          <div className="rounded-lg bg-gray-100 p-8 text-center text-gray-500">
            {search
              ? "No matching people found."
              : "No people exist in the system."}
          </div>
        )}

        {data && data.people.length > 0 && (
          <>
            <div className="overflow-hidden rounded-lg bg-white shadow">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {data.people.map((person) => (
                    <tr
                      key={String(person.id)}
                      onClick={() => router.push(`/${person.id}`)}
                      className="cursor-pointer hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                        {person.firstName} {person.lastName}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {person.email ?? "-"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {person.phone ?? "-"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                        <button
                          onClick={(e) =>
                            handleDeleteClick(e, {
                              id: String(person.id),
                              firstName: person.firstName,
                              lastName: person.lastName,
                            })
                          }
                          className="text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.pagination.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Showing {(page - 1) * data.pagination.pageSize + 1} to{" "}
                  {Math.min(page * data.pagination.pageSize, data.pagination.total)}{" "}
                  of {data.pagination.total} results
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= data.pagination.totalPages}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {personToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Confirm Delete
            </h2>
            <p className="mb-6 text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-medium">
                {personToDelete.firstName} {personToDelete.lastName}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={cancelDelete}
                disabled={deleteMutation.isPending}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteMutation.isPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

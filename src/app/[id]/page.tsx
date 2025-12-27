"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { PersonForm } from "../_components/person-form";

export default function EditPersonPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <Link
            href="/"
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            &larr; Back to People
          </Link>
        </div>

        <h1 className="mb-6 text-3xl font-bold text-gray-900">Edit Person</h1>

        <div className="rounded-lg bg-white p-6 shadow">
          <PersonForm personId={id} />
        </div>
      </div>
    </main>
  );
}

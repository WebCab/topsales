import React from "react";
import { listAdminUsers } from "@/server/dal/users";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { CreateAdminForm } from "@/components/admin/create-admin-form";
import { ShieldCheck, Users } from "lucide-react";

export default async function AdminTeamPage() {
  const admins = await listAdminUsers();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Administrator Accounts</h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage team members who can access the tracking system, orders, and product catalog
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Active Administrators ({admins.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-3.5 font-bold text-slate-900">{admin.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{admin.email}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant="success" className="uppercase">
                        {admin.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">{formatDate(admin.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4 h-fit">
          <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Add New Administrator
          </h2>
          <p className="text-xs text-slate-500">
            Provision a new admin login directly, or share <code className="font-mono">/admin/register</code> with your server access code.
          </p>
          <CreateAdminForm />
        </div>
      </div>
    </div>
  );
}

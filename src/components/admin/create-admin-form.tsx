"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createAdminAccountAction } from "@/actions/admin";
import { UserPlus } from "lucide-react";

export function CreateAdminForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFeedback(null);

    startTransition(async () => {
      const res = await createAdminAccountAction({ name, email, password });
      if (res.success) {
        setName("");
        setEmail("");
        setPassword("");
        setFeedback({ type: "success", text: "New admin account created successfully." });
        router.refresh();
      } else {
        if (res.errors) {
          setErrors(res.errors);
        }
        setFeedback({ type: "error", text: res.message || "Failed to create admin" });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {feedback && (
        <div
          className={`p-3 rounded-lg text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <Input
        label="Full Name"
        placeholder="Dispatch Coordinator"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name?.[0]}
        required
      />

      <Input
        label="Email Address"
        type="email"
        placeholder="coordinator@topsales.local"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email?.[0]}
        required
      />

      <Input
        label="Password"
        type="password"
        placeholder="Min. 8 chars, 1 uppercase, 1 number"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password?.[0]}
        required
      />

      <Button type="submit" variant="primary" isLoading={isPending} className="w-full">
        <UserPlus className="w-4 h-4 mr-1.5" />
        Create Admin Account
      </Button>
    </form>
  );
}

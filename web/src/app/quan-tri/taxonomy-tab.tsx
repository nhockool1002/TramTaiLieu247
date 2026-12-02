"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { fetchTaxonomy, adminCreateTaxonomyNode, adminDeleteTaxonomyNode, ApiClientError } from "@/lib/api-client";
import type { TaxonomyNode } from "@/lib/taxonomy";
import { useToast } from "@/components/providers/toast-provider";

function NodeRow({ node, depth, onDeleted }: { node: TaxonomyNode; depth: number; onDeleted: () => void }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`Xóa danh mục "${node.name}"?`)) return;
    setBusy(true);
    try {
      await adminDeleteTaxonomyNode(node.id);
      toast("Đã xóa danh mục.", "success");
      onDeleted();
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không xóa được (có thể đang có tài liệu dùng).", "info");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between border-b border-slate-100 py-2 dark:border-slate-800" style={{ paddingLeft: depth * 20 }}>
        <span className="text-sm text-slate-700 dark:text-slate-300">
          {depth > 0 && "— "}
          {node.name}
        </span>
        <button disabled={busy} onClick={handleDelete} className="text-slate-400 hover:text-red-500 disabled:opacity-50">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {node.children.map((c) => (
        <NodeRow key={c.id} node={c} depth={depth + 1} onDeleted={onDeleted} />
      ))}
    </>
  );
}

export function TaxonomyTab() {
  const { toast } = useToast();
  const [tree, setTree] = useState<TaxonomyNode[] | null>(null);
  const [name, setName] = useState("");
  const [level, setLevel] = useState(1);
  const [parentId, setParentId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    fetchTaxonomy()
      .then(setTree)
      .catch(() => setTree([]));
  };

  useEffect(load, []);

  const flatten = (nodes: TaxonomyNode[]): TaxonomyNode[] => nodes.flatMap((n) => [n, ...flatten(n.children)]);
  const flatOptions = tree ? flatten(tree) : [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await adminCreateTaxonomyNode(name.trim(), level, parentId || undefined);
      toast("Đã tạo danh mục.", "success");
      setName("");
      load();
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không tạo được danh mục.", "info");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
        <h3 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-white">Cây danh mục</h3>
        {tree === null ? (
          <div className="h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        ) : tree.length === 0 ? (
          <p className="text-xs text-slate-400">Chưa có danh mục nào.</p>
        ) : (
          tree.map((n) => <NodeRow key={n.id} node={n} depth={0} onDeleted={load} />)
        )}
      </div>

      <form onSubmit={handleCreate} className="h-fit space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Thêm danh mục</h3>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tên danh mục"
          maxLength={255}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
        <select
          value={level}
          onChange={(e) => setLevel(Number(e.target.value))}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        >
          <option value={1}>Cấp 1</option>
          <option value={2}>Cấp 2</option>
          <option value={3}>Cấp 3</option>
        </select>
        <select
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="">— Không có danh mục cha —</option>
          {flatOptions.map((n) => (
            <option key={n.id} value={n.id}>
              {n.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-cobalt-600 py-2 text-xs font-semibold text-white disabled:opacity-60"
        >
          {submitting ? "Đang tạo..." : "Tạo danh mục"}
        </button>
      </form>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";
import OrgTreeNode from "../components/OrgTreeNode";
import type { OrgNode } from "../types";

const OrganizationChart: React.FC = () => {
  const [tree, setTree] = useState<OrgNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTree = async () => {
      try {
        const { data } = await api.get("/organization/tree");
        setTree(data.tree);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load organization chart");
      } finally {
        setLoading(false);
      }
    };
    fetchTree();
  }, []);

  return (
    <Layout>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Organization Chart</h1>

      {loading && <p className="text-gray-500">Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          {tree.length === 0 ? (
            <p className="text-gray-400">No organizational data available</p>
          ) : (
            tree.map((node) => <OrgTreeNode key={node._id} node={node} />)
          )}
        </div>
      )}
    </Layout>
  );
};

export default OrganizationChart;

import React, { useState } from "react";
import type { OrgNode } from "../types";

const OrgTreeNode: React.FC<{ node: OrgNode; depth?: number }> = ({ node, depth = 0 }) => {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className={depth > 0 ? "ml-6 border-l border-gray-200 pl-4" : ""}>
      <div className="my-2 flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm">
        {hasChildren ? (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="w-5 text-gray-400 hover:text-gray-700"
          >
            {expanded ? "−" : "+"}
          </button>
        ) : (
          <span className="w-5" />
        )}
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {node.name} <span className="text-xs font-normal text-gray-400">({node.employeeId})</span>
          </p>
          <p className="text-xs text-gray-500">
            {node.designation} • {node.department}
          </p>
        </div>
        <span
          className={`ml-auto rounded-full px-2 py-0.5 text-xs font-medium ${
            node.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
          }`}
        >
          {node.status}
        </span>
      </div>
      {expanded && hasChildren && (
        <div>
          {node.children.map((child) => (
            <OrgTreeNode key={child._id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export default OrgTreeNode;

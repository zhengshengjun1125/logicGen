import React, { useState } from 'react';
import { LogicNode, NodeType, ConditionNode, ReturnNode, AVAILABLE_FIELDS, AVAILABLE_OPERATORS } from '../types';
import { Trash2, Plus, CornerDownRight, ArrowDown, Info, Settings2 } from 'lucide-react';

interface NodeRendererProps {
  node: LogicNode;
  onUpdate: (id: string, updatedNode: LogicNode) => void;
  onDelete: (id: string) => void;
  onAddChild?: (parentId: string, type: NodeType) => void;
  onAddSibling?: (siblingId: string, type: NodeType) => void;
  depth?: number;
}

export const NodeRenderer: React.FC<NodeRendererProps> = ({ node, onUpdate, onDelete, onAddChild, onAddSibling, depth = 0 }) => {
  const [isHovered, setIsHovered] = useState(false);

  // Helper to toggle custom mode
  const toggleCustomMode = (cNode: ConditionNode) => {
    const isNowCustom = !cNode.isCustom;
    let newExpression = cNode.customExpression || '';
    
    // Auto-fill logic if empty
    if (isNowCustom && !newExpression) {
        // Basic approximation
        const val = cNode.value === 'null' ? 'null' : `"${cNode.value}"`;
        newExpression = `${cNode.field} ${cNode.operator} ${val}`;
        if(cNode.operator === 'contains') {
             newExpression = `${cNode.field} != null && ${cNode.field}.contains("${cNode.value}")`;
        }
    }

    onUpdate(node.id, {
        ...cNode,
        isCustom: isNowCustom,
        customExpression: newExpression
    });
  };

  if (node.type === NodeType.RETURN) {
    return (
      <div className="flex items-center gap-3 p-3 bg-red-50/50 border border-red-200 rounded-lg group animate-fade-in relative hover:bg-red-50 transition-colors">
        <span className="font-mono font-bold text-red-600 text-sm">RETURN</span>
        <input
          type="text"
          value={(node as ReturnNode).expression}
          onChange={(e) => onUpdate(node.id, { ...node, expression: e.target.value })}
          className="flex-1 px-2 py-1 text-sm bg-white text-gray-900 border border-gray-200 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none font-mono placeholder:text-gray-400"
          placeholder="Value or Formula (e.g. 1)"
        />
        
        {/* Return Node Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {onAddSibling && (
                <button
                onClick={() => onAddSibling(node.id, NodeType.RETURN)}
                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                title="Insert Return Below (Sibling)"
                >
                <ArrowDown size={16} />
                </button>
            )}
            <button 
            onClick={() => onDelete(node.id)}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
            title="Delete Statement"
            >
            <Trash2 size={16} />
            </button>
        </div>
      </div>
    );
  }

  const conditionNode = node as ConditionNode;
  const children = conditionNode.children || [];

  return (
    <div 
      className="flex flex-col animate-fade-in"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Logic Header */}
      <div className={`flex items-center gap-2 p-3 bg-white border rounded-lg shadow-sm group relative transition-colors ${isHovered ? 'border-blue-400 shadow-md' : 'border-blue-200'}`}>
        <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-lg transition-colors ${isHovered ? 'bg-blue-600' : 'bg-blue-500'}`}></div>
        
        {/* Mode Toggle */}
        <button 
            onClick={() => toggleCustomMode(conditionNode)}
            className={`p-1.5 rounded transition-colors mr-1 ${conditionNode.isCustom ? 'text-indigo-600 bg-indigo-50 ring-1 ring-indigo-200' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
            title={conditionNode.isCustom ? "Switch to Standard Mode" : "Switch to Custom Expression Mode"}
        >
            <Settings2 size={14} />
        </button>

        <span className="font-mono font-bold text-blue-600 text-sm">IF</span>
        
        {conditionNode.isCustom ? (
             <input
                type="text"
                value={conditionNode.customExpression || ''}
                onChange={(e) => onUpdate(node.id, { ...conditionNode, customExpression: e.target.value })}
                className="flex-1 px-2 py-1 text-sm bg-indigo-50/50 text-indigo-900 border border-indigo-200 rounded focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono placeholder:text-indigo-300"
                placeholder="Custom condition (e.g. isDiscount == false || isDiscount == null)"
                autoFocus
              />
        ) : (
            <>
                {/* Field Selector */}
                <div className="relative">
                <input 
                    list="fields" 
                    value={conditionNode.field}
                    onChange={(e) => onUpdate(node.id, { ...conditionNode, field: e.target.value })}
                    className="w-32 sm:w-40 px-2 py-1 text-sm bg-white text-gray-900 border border-gray-200 rounded hover:border-blue-300 focus:border-blue-500 outline-none font-medium placeholder:text-gray-400"
                    placeholder="Field"
                />
                <datalist id="fields">
                    {AVAILABLE_FIELDS.map(f => <option key={f} value={f} />)}
                </datalist>
                </div>

                {/* Operator Selector */}
                <div className="relative group/op">
                <select
                    value={conditionNode.operator}
                    onChange={(e) => onUpdate(node.id, { ...conditionNode, operator: e.target.value as any })}
                    className="w-24 px-2 py-1 text-sm bg-gray-50 text-gray-900 border border-gray-200 rounded focus:border-blue-500 outline-none font-mono appearance-none"
                >
                    {AVAILABLE_OPERATORS.map(op => <option key={op} value={op}>{op}</option>)}
                </select>
                {conditionNode.operator === 'contains' && (
                    <div className="absolute -top-2 -right-2 w-2 h-2 bg-blue-500 rounded-full" title="Generates null-safe check"></div>
                )}
                </div>

                {/* Value Input */}
                <input
                type="text"
                value={conditionNode.value}
                onChange={(e) => onUpdate(node.id, { ...conditionNode, value: e.target.value })}
                className="flex-1 min-w-[120px] px-2 py-1 text-sm bg-white text-gray-900 border border-gray-200 rounded focus:border-blue-500 outline-none font-mono placeholder:text-gray-400"
                placeholder='Value'
                />
            </>
        )}

        {/* Open Brace Visual */}
        <span className="text-gray-400 font-mono font-bold">{'{'}</span>

        {/* Actions */}
        <div className="flex items-center gap-1 ml-auto border-l pl-2 border-gray-100">
          {onAddSibling && (
            <button
              onClick={() => onAddSibling(node.id, NodeType.CONDITION)}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
              title="Insert IF Below (Same Level)"
            >
              <ArrowDown size={16} />
            </button>
          )}
           <button 
            onClick={() => onDelete(node.id)}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
            title="Delete Block"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Children Container */}
      <div className="flex">
        {/* Indentation Line */}
        <div className={`w-4 ml-4 border-l-2 border-dashed ${isHovered ? 'border-blue-300' : 'border-gray-200'} transition-colors`}></div>
        
        <div className="flex-1 flex flex-col gap-3 py-2">
            {children.length === 0 && (
                <div className="py-2 px-3 text-xs text-gray-400 italic bg-gray-50/50 rounded border border-dashed border-gray-200">
                    No actions defined. Add a sub-if or return statement.
                </div>
            )}
            
            {children.map((child) => (
            <NodeRenderer
                key={child.id}
                node={child}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onAddChild={onAddChild}
                onAddSibling={onAddSibling}
                depth={depth + 1}
            />
            ))}
            
            {/* Add Child Buttons */}
            <div className="flex gap-2">
            <button
                onClick={() => onAddChild && onAddChild(node.id, NodeType.CONDITION)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors border border-blue-200 border-dashed"
            >
                <CornerDownRight size={14} /> Add Sub-If
            </button>
            <button
                onClick={() => onAddChild && onAddChild(node.id, NodeType.RETURN)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors border border-red-200 border-dashed"
            >
                <CornerDownRight size={14} /> Add Return
            </button>
            </div>
        </div>
      </div>

      {/* Closing Brace Footer */}
      <div className="flex items-center">
         <div className={`w-4 ml-4 border-l-2 h-4 border-dashed rounded-bl-lg border-b-0 ${isHovered ? 'border-blue-300' : 'border-gray-200'} transition-colors`}></div>
         <div className={`text-sm font-mono font-bold ${isHovered ? 'text-blue-500' : 'text-gray-400'} transition-colors`}>
            {'}'}
         </div>
      </div>
    </div>
  );
};
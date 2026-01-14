import React, { useState, useMemo } from 'react';
import { LogicNode, NodeType } from './types';
import { NodeRenderer } from './components/NodeRenderer';
import { compileToDSL } from './services/compiler';
import { 
  createCondition, 
  createReturn, 
  updateNodeInTree, 
  deleteNodeInTree, 
  addChildToNode,
  addSiblingNode,
  generateSampleData
} from './utils';
import { 
  Code, 
  FileJson, 
  Play, 
  Save, 
  Upload, 
  Plus, 
  CornerDownRight, 
  Trash2,
  AlertCircle
} from 'lucide-react';

export default function App() {
  const [nodes, setNodes] = useState<LogicNode[]>([]);
  const [viewMode, setViewMode] = useState<'code' | 'json'>('code');
  const [jsonInput, setJsonInput] = useState('');
  const [showJsonImport, setShowJsonImport] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Actions
  const handleUpdate = (id: string, updatedNode: LogicNode) => {
    setNodes(prev => updateNodeInTree(prev, id, updatedNode));
  };

  const handleDelete = (id: string) => {
    setNodes(prev => deleteNodeInTree(prev, id));
  };

  const handleAddRoot = (type: NodeType) => {
    const newNode = type === NodeType.CONDITION ? createCondition() : createReturn();
    setNodes(prev => [...prev, newNode]);
  };

  const handleAddChild = (parentId: string, type: NodeType) => {
    setNodes(prev => addChildToNode(prev, parentId, type));
  };

  const handleAddSibling = (siblingId: string, type: NodeType) => {
    setNodes(prev => addSiblingNode(prev, siblingId, type));
  };

  const loadSample = () => {
    setNodes(generateSampleData());
  };

  const clearAll = () => {
    setShowClearConfirm(true);
  }

  const performClear = () => {
    setNodes([]);
    setShowClearConfirm(false);
  }

  const handleImportJson = () => {
    try {
        const parsed = JSON.parse(jsonInput);
        if(Array.isArray(parsed)) {
            setNodes(parsed);
            setShowJsonImport(false);
            setJsonInput('');
        } else {
            alert('Invalid JSON structure. Expected an array.');
        }
    } catch (e) {
        alert('Invalid JSON syntax.');
    }
  }

  // Computed Code
  const generatedCode = useMemo(() => compileToDSL(nodes), [nodes]);
  const generatedJson = useMemo(() => JSON.stringify(nodes, null, 2), [nodes]);

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800">
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-2 rounded-lg">
            <Code size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">Visual Logic Builder</h1>
            <p className="text-xs text-gray-500">Construct complex rule chains for computation</p>
          </div>
        </div>
        
        <div className="flex gap-2">
           <button 
            onClick={loadSample}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            <Play size={16} /> Load Sample
          </button>
          <button 
            onClick={() => {
                setJsonInput(generatedJson);
                setShowJsonImport(true);
            }}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
          >
            <Upload size={16} /> Import
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Pane: Visual Builder */}
        <section className="flex-1 flex flex-col h-full overflow-hidden border-r border-gray-200 bg-gray-50">
          <div className="p-4 border-b border-gray-200 bg-white/50 backdrop-blur-sm flex justify-between items-center sticky top-0 z-10">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Rules Canvas</h2>
            <div className="flex gap-2">
                 <button 
                    onClick={clearAll} 
                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 font-medium px-2 py-1 rounded transition-colors"
                    title="Remove all rules"
                 >
                    <Trash2 size={12} />
                    Clear All
                 </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {nodes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4">
                <AlertCircle size={48} className="opacity-20" />
                <p>No rules defined. Add a root condition to start.</p>
                <button 
                  onClick={loadSample}
                  className="text-indigo-600 hover:underline text-sm"
                >
                  Load a complex example
                </button>
              </div>
            ) : (
              nodes.map(node => (
                <NodeRenderer 
                  key={node.id} 
                  node={node} 
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                  onAddChild={handleAddChild}
                  onAddSibling={handleAddSibling}
                />
              ))
            )}
            
            {/* Root Add Buttons */}
            <div className="pt-4 flex gap-3 border-t border-gray-200 mt-8">
              <button 
                onClick={() => handleAddRoot(NodeType.CONDITION)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-all text-sm font-medium"
              >
                <Plus size={16} /> Add Root Condition
              </button>
               <button 
                onClick={() => handleAddRoot(NodeType.RETURN)}
                className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 transition-all text-sm font-medium"
              >
                <CornerDownRight size={16} /> Add Default Return
              </button>
            </div>
          </div>
        </section>

        {/* Right Pane: Code Preview */}
        <section className="w-full md:w-[45%] lg:w-[40%] flex flex-col h-[50vh] md:h-auto bg-[#1e1e1e] text-white border-t md:border-t-0 md:border-l border-gray-800">
          <div className="flex items-center bg-[#252526] px-4 py-2 border-b border-black">
             <div className="flex space-x-1 bg-black/20 p-1 rounded-lg">
                <button 
                    onClick={() => setViewMode('code')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2 ${viewMode === 'code' ? 'bg-[#1e1e1e] text-blue-400 shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
                >
                    <Code size={14} /> Generated Code
                </button>
                <button 
                    onClick={() => setViewMode('json')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2 ${viewMode === 'json' ? 'bg-[#1e1e1e] text-yellow-400 shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
                >
                    <FileJson size={14} /> Structure JSON
                </button>
             </div>
          </div>

          <div className="flex-1 overflow-hidden relative group">
             <textarea
                readOnly
                className="w-full h-full bg-[#1e1e1e] text-[#d4d4d4] p-4 font-mono text-sm resize-none outline-none leading-6 selection:bg-blue-500/30"
                value={viewMode === 'code' ? generatedCode : generatedJson}
             />
             <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                    onClick={() => navigator.clipboard.writeText(viewMode === 'code' ? generatedCode : generatedJson)}
                    className="bg-white/10 hover:bg-white/20 text-white p-2 rounded backdrop-blur-sm"
                    title="Copy to Clipboard"
                >
                    <Save size={16} />
                </button>
             </div>
          </div>
        </section>
      </main>

      {/* Import Modal */}
      {showJsonImport && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[80vh]">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800">Import JSON Structure</h3>
                    <button onClick={() => setShowJsonImport(false)} className="text-gray-400 hover:text-gray-600"><Plus size={24} className="rotate-45"/></button>
                </div>
                <div className="p-4 flex-1 overflow-hidden">
                    <p className="text-sm text-gray-500 mb-2">Paste your JSON configuration below to restore the visual builder state.</p>
                    <textarea 
                        className="w-full h-64 p-3 bg-gray-50 text-gray-900 border border-gray-200 rounded-lg font-mono text-xs focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                        value={jsonInput}
                        onChange={(e) => setJsonInput(e.target.value)}
                        placeholder='[{"id": "...", "type": "CONDITION", ...}]'
                    ></textarea>
                </div>
                <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end gap-3">
                    <button 
                        onClick={() => setShowJsonImport(false)}
                        className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleImportJson}
                        className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
                    >
                        Restore Layout
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md flex flex-col animate-fade-in">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800">Clear All Rules?</h3>
                    <button onClick={() => setShowClearConfirm(false)} className="text-gray-400 hover:text-gray-600"><Plus size={24} className="rotate-45"/></button>
                </div>
                <div className="p-6">
                    <p className="text-gray-600">This will remove all logic nodes from your current workspace. This action cannot be undone.</p>
                </div>
                <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end gap-3">
                    <button 
                        onClick={() => setShowClearConfirm(false)}
                        className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={performClear}
                        className="px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors shadow-sm"
                    >
                        Clear All
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
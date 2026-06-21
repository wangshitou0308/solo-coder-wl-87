import { useState, useCallback, useRef, useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Edge,
  type Node,
  Handle,
  Position,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { X, ZoomIn, ZoomOut, Maximize2, Copy, CheckCircle2, FileText, MessageSquare, GitMerge, ShieldCheck } from 'lucide-react';
import { formatDateTime, truncateHash, copyToClipboard, cn } from '@/lib/utils';
import type { ChainNode } from '@shared/types';

const mockCases = [
  { id: '1', caseNumber: '(2024)京01民初123号', caseName: '某某科技公司合同纠纷案' },
  { id: '2', caseNumber: '(2024)京01民初456号', caseName: '知识产权侵权诉讼案' },
  { id: '3', caseNumber: '(2024)京02刑初789号', caseName: '网络诈骗刑事案件' },
];

const nodeTypeColors: Record<string, string> = {
  evidence: 'border-judge-500 bg-judge-50',
  cross_examination: 'border-gilded-500 bg-gilded-50',
  merge: 'border-seal-500 bg-seal-50',
  verification: 'border-green-500 bg-green-50',
};

const nodeTypeLabels: Record<string, string> = {
  evidence: '证据节点',
  cross_examination: '质证节点',
  merge: '合并节点',
  verification: '验证节点',
};

const nodeTypeIcons: Record<string, typeof FileText> = {
  evidence: FileText,
  cross_examination: MessageSquare,
  merge: GitMerge,
  verification: ShieldCheck,
};

const mockChainNodes: ChainNode[] = [
  {
    id: 'n1',
    evidenceId: 'e1',
    caseId: '1',
    nodeType: 'evidence',
    previousHashes: [],
    nodeHash: '0x111111111111111111111111111111111111111111111111111111111111aaaa',
    timestamp: '2024-05-15T10:30:00Z',
    signedBy: '张调查员',
    signature: 'sig111111',
    branchId: 'main',
    sequence: 1,
    data: { fileName: '合同扫描件_最终版.pdf' },
  },
  {
    id: 'n2',
    evidenceId: 'e2',
    caseId: '1',
    nodeType: 'evidence',
    previousHashes: ['0x111111111111111111111111111111111111111111111111111111111111aaaa'],
    nodeHash: '0x222222222222222222222222222222222222222222222222222222222222bbbb',
    timestamp: '2024-05-15T11:00:00Z',
    signedBy: '张调查员',
    signature: 'sig222222',
    branchId: 'main',
    sequence: 2,
    data: { fileName: '现场照片_001.jpg' },
  },
  {
    id: 'n3',
    evidenceId: 'e3',
    caseId: '1',
    nodeType: 'verification',
    previousHashes: ['0x222222222222222222222222222222222222222222222222222222222222bbbb'],
    nodeHash: '0x333333333333333333333333333333333333333333333333333333333333cccc',
    timestamp: '2024-05-15T14:00:00Z',
    signedBy: '李证据管理员',
    signature: 'sig333333',
    branchId: 'main',
    sequence: 3,
    data: { result: '验证通过' },
  },
  {
    id: 'n4',
    evidenceId: 'e4',
    caseId: '1',
    nodeType: 'cross_examination',
    previousHashes: ['0x333333333333333333333333333333333333333333333333333333333333cccc'],
    nodeHash: '0x444444444444444444444444444444444444444444444444444444444444dddd',
    timestamp: '2024-05-16T09:30:00Z',
    signedBy: '王律师',
    signature: 'sig444444',
    branchId: 'main',
    sequence: 4,
    data: { opinion: '证据三性无异议' },
  },
  {
    id: 'n5',
    evidenceId: 'e5',
    caseId: '1',
    nodeType: 'evidence',
    previousHashes: ['0x333333333333333333333333333333333333333333333333333333333333cccc'],
    nodeHash: '0x555555555555555555555555555555555555555555555555555555555555eeee',
    timestamp: '2024-05-16T10:00:00Z',
    signedBy: '张调查员',
    signature: 'sig555555',
    branchId: 'branch-a',
    sequence: 5,
    data: { fileName: '补充说明文档.pdf' },
  },
  {
    id: 'n6',
    evidenceId: 'e6',
    caseId: '1',
    nodeType: 'merge',
    previousHashes: [
      '0x444444444444444444444444444444444444444444444444444444444444dddd',
      '0x555555555555555555555555555555555555555555555555555555555555eeee',
    ],
    nodeHash: '0x666666666666666666666666666666666666666666666666666666666666ffff',
    timestamp: '2024-05-17T15:00:00Z',
    signedBy: '李证据管理员',
    signature: 'sig666666',
    branchId: 'main',
    sequence: 6,
    data: { mergedBranches: 2 },
  },
];

function CustomNode({ data, selected }: { data: { label: string; type: string; hash: string }; selected: boolean }) {
  const Icon = nodeTypeIcons[data.type] || FileText;
  return (
    <div
      className={cn(
        'px-4 py-3 rounded-xl border-2 min-w-48 bg-white shadow-md transition-all',
        nodeTypeColors[data.type] || 'border-slatejudge-300',
        selected && 'ring-2 ring-gilded-400 ring-offset-2 shadow-gilded-glow'
      )}
    >
      <Handle type="target" position={Position.Top} />
      <div className="flex items-center gap-2 mb-1.5">
        <div className="w-5 h-5 rounded-full flex items-center justify-center bg-white border shadow-sm">
          <Icon className="w-3 h-3 text-slatejudge-600" />
        </div>
        <span className="text-xs font-medium text-slatejudge-500">{nodeTypeLabels[data.type]}</span>
        <div className="ml-auto w-2.5 h-2.5 rounded-full bg-gilded-500 animate-pulse" />
      </div>
      <div className="text-sm font-semibold text-slatejudge-900 mb-1 truncate">{data.label}</div>
      <code className="text-xs font-mono text-slatejudge-400 truncate block">
        {truncateHash(data.hash, 6)}
      </code>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export default function ChainVisualization() {
  const [selectedCase, setSelectedCase] = useState('1');
  const [selectedNode, setSelectedNode] = useState<ChainNode | null>(null);
  const [copied, setCopied] = useState(false);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);

  const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);

  const initialNodes: Node[] = useMemo(() => {
    return mockChainNodes.map((node, index) => {
      const cols = 3;
      const col = index % cols;
      const row = Math.floor(index / cols);
      return {
        id: node.id,
        type: 'custom',
        position: { x: col * 260 + 50, y: row * 160 + 30 },
        data: {
          label: node.data.fileName || node.data.opinion || node.data.result || `节点 #${node.sequence}`,
          type: node.nodeType,
          hash: node.nodeHash,
        },
      };
    });
  }, [selectedCase]);

  const initialEdges: Edge[] = useMemo(() => {
    const edges: Edge[] = [];
    const hashToId: Record<string, string> = {};
    mockChainNodes.forEach((node) => {
      hashToId[node.nodeHash] = node.id;
    });
    mockChainNodes.forEach((node) => {
      node.previousHashes.forEach((prevHash) => {
        const sourceId = hashToId[prevHash];
        if (sourceId) {
          edges.push({
            id: `${sourceId}-${node.id}`,
            source: sourceId,
            target: node.id,
            type: 'smoothstep',
            animated: true,
            style: { stroke: '#1B3A5C', strokeWidth: 2 },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#1B3A5C' },
          });
        }
      });
    });
    return edges;
  }, [selectedCase]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    const chainNode = mockChainNodes.find((n) => n.id === node.id);
    if (chainNode) {
      setSelectedNode(chainNode);
    }
  }, []);

  const handleCopyHash = async () => {
    if (selectedNode) {
      const success = await copyToClipboard(selectedNode.nodeHash);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleFitView = () => {
    reactFlowInstance?.fitView({ padding: 0.2 });
  };

  const handleZoomIn = () => {
    reactFlowInstance?.zoomIn();
  };

  const handleZoomOut = () => {
    reactFlowInstance?.zoomOut();
  };

  return (
    <div className="space-y-6 h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slatejudge-900">证据链可视化</h2>
          <p className="text-slatejudge-500 mt-1">查看案件证据的区块链DAG结构</p>
        </div>
      </div>

      <div className="flex gap-4 h-[calc(100vh-220px)]">
        <div className="w-64 shrink-0 bg-white rounded-xl border border-slatejudge-200 p-4 space-y-3 overflow-y-auto">
          <h3 className="font-semibold text-slatejudge-900 text-sm">选择案件</h3>
          <div className="space-y-2">
            {mockCases.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCase(c.id)}
                className={cn(
                  'w-full p-3 rounded-lg text-left transition-all text-sm',
                  selectedCase === c.id
                    ? 'bg-judge-500 text-white shadow-judge-glow'
                    : 'bg-slatejudge-50 hover:bg-slatejudge-100 text-slatejudge-700'
                )}
              >
                <div className="font-medium">{c.caseNumber}</div>
                <div className={cn(
                  'text-xs mt-0.5 truncate',
                  selectedCase === c.id ? 'text-judge-100' : 'text-slatejudge-500'
                )}>
                  {c.caseName}
                </div>
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-slatejudge-200">
            <h4 className="font-semibold text-slatejudge-900 text-sm mb-3">图例</h4>
            <div className="space-y-2">
              {Object.entries(nodeTypeLabels).map(([type, label]) => {
                const Icon = nodeTypeIcons[type];
                return (
                  <div key={type} className="flex items-center gap-2">
                    <div className={cn('w-3 h-3 rounded border-2', nodeTypeColors[type])} />
                    <Icon className="w-3.5 h-3.5 text-slatejudge-500" />
                    <span className="text-xs text-slatejudge-600">{label}</span>
                  </div>
                );
              })}
              <div className="flex items-center gap-2 mt-2">
                <div className="w-2.5 h-2.5 rounded-full bg-gilded-500 animate-pulse" />
                <span className="text-xs text-slatejudge-600">状态正常</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slatejudge-200">
            <h4 className="font-semibold text-slatejudge-900 text-sm mb-3">统计</h4>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-2 bg-slatejudge-50 rounded-lg">
                <div className="text-lg font-bold text-judge-600">{mockChainNodes.length}</div>
                <div className="text-xs text-slatejudge-500">节点数</div>
              </div>
              <div className="p-2 bg-slatejudge-50 rounded-lg">
                <div className="text-lg font-bold text-gilded-600">6</div>
                <div className="text-xs text-slatejudge-500">连线数</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-xl border border-slatejudge-200 overflow-hidden relative">
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <button
              onClick={handleZoomIn}
              className="w-9 h-9 rounded-lg bg-white border border-slatejudge-200 shadow-sm hover:bg-slatejudge-50 flex items-center justify-center transition-colors"
            >
              <ZoomIn className="w-4 h-4 text-slatejudge-600" />
            </button>
            <button
              onClick={handleZoomOut}
              className="w-9 h-9 rounded-lg bg-white border border-slatejudge-200 shadow-sm hover:bg-slatejudge-50 flex items-center justify-center transition-colors"
            >
              <ZoomOut className="w-4 h-4 text-slatejudge-600" />
            </button>
            <button
              onClick={handleFitView}
              className="w-9 h-9 rounded-lg bg-white border border-slatejudge-200 shadow-sm hover:bg-slatejudge-50 flex items-center justify-center transition-colors"
            >
              <Maximize2 className="w-4 h-4 text-slatejudge-600" />
            </button>
          </div>

          <div ref={reactFlowWrapper} className="w-full h-full">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onInit={setReactFlowInstance}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              fitView
              attributionPosition="bottom-left"
            >
              <Background color="#cbd5e1" gap={20} />
              <Controls showInteractive={false} className="!bottom-4 !left-4" />
              <MiniMap
                nodeStrokeColor={(n) => {
                  const type = n.data?.type || 'evidence';
                  if (type === 'evidence') return '#1B3A5C';
                  if (type === 'cross_examination') return '#D4AF37';
                  if (type === 'merge') return '#C0392B';
                  return '#10B981';
                }}
                nodeColor={(n) => {
                  const type = n.data?.type || 'evidence';
                  if (type === 'evidence') return '#EAF0F7';
                  if (type === 'cross_examination') return '#FBF6E6';
                  if (type === 'merge') return '#FCEEEA';
                  return '#DCFCE7';
                }}
                className="!border-slatejudge-200 !rounded-lg !shadow-sm"
              />
            </ReactFlow>
          </div>
        </div>

        {selectedNode && (
          <div className="w-80 shrink-0 bg-white rounded-xl border border-slatejudge-200 overflow-hidden animate-slide-in-right">
            <div className="p-4 border-b border-slatejudge-200 flex items-center justify-between bg-gradient-to-r from-judge-500 to-judge-600">
              <div>
                <h3 className="font-semibold text-white">节点详情</h3>
                <p className="text-xs text-judge-100">#{selectedNode.sequence} · {nodeTypeLabels[selectedNode.nodeType]}</p>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="p-1.5 rounded-lg hover:bg-judge-400/50 transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
            <div className="p-4 space-y-4 overflow-y-auto h-[calc(100%-65px)]">
              <div>
                <label className="text-xs font-medium text-slatejudge-500 block mb-1">节点哈希 (SHA-256)</label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono bg-slatejudge-50 px-3 py-2 rounded-lg border border-slatejudge-200 break-all">
                    {selectedNode.nodeHash}
                  </code>
                  <button
                    onClick={handleCopyHash}
                    className="p-2 rounded-lg hover:bg-slatejudge-100 transition-colors"
                  >
                    {copied ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4 text-slatejudge-500" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slatejudge-500 block mb-1">时间戳</label>
                  <p className="text-sm text-slatejudge-900">{formatDateTime(selectedNode.timestamp)}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-slatejudge-500 block mb-1">分支</label>
                  <p className="text-sm text-slatejudge-900">{selectedNode.branchId}</p>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slatejudge-500 block mb-1">签名人</label>
                <p className="text-sm text-slatejudge-900">{selectedNode.signedBy}</p>
              </div>

              <div>
                <label className="text-xs font-medium text-slatejudge-500 block mb-1">数字签名</label>
                <code className="block text-xs font-mono bg-slatejudge-50 px-3 py-2 rounded-lg border border-slatejudge-200 break-all">
                  {selectedNode.signature}
                </code>
              </div>

              <div>
                <label className="text-xs font-medium text-slatejudge-500 block mb-1.5">前驱哈希</label>
                <div className="space-y-1.5">
                  {selectedNode.previousHashes.length === 0 ? (
                    <p className="text-sm text-slatejudge-400 italic">创世节点，无前驱</p>
                  ) : (
                    selectedNode.previousHashes.map((hash, idx) => (
                      <code
                        key={idx}
                        className="block text-xs font-mono bg-slatejudge-50 px-3 py-1.5 rounded-lg border border-slatejudge-200 truncate"
                      >
                        {hash}
                      </code>
                    ))
                  )}
                </div>
              </div>

              {Object.keys(selectedNode.data).length > 0 && (
                <div>
                  <label className="text-xs font-medium text-slatejudge-500 block mb-1.5">附加数据</label>
                  <div className="bg-slatejudge-50 rounded-lg p-3 border border-slatejudge-200">
                    {Object.entries(selectedNode.data).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-1 text-sm">
                        <span className="text-slatejudge-500">{key}</span>
                        <span className="text-slatejudge-900 font-medium">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import ReactFlow, { 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState, 
  Node, 
  Edge,
  MarkerType,
  ReactFlowProvider
} from 'reactflow';

const nodeStyle = { 
  display: 'flex', 
  justifyContent: 'center', 
  alignItems: 'center', 
  padding: '10px', 
  borderRadius: '5px',
  textAlign: 'center' as const,
  fontSize: '12px',
};

const initialNodes: Node[] = [
  { 
    id: 'splash', 
    position: { x: 0, y: 300 }, 
    data: { label: 'Splash Screen' }, 
    type: 'input',
    style: { ...nodeStyle, background: '#ffb300', color: '#5d4037', border: '2px solid #5d4037', fontWeight: 'bold' }
  },
  { 
    id: 'home', 
    position: { x: 300, y: 300 }, 
    data: { label: 'Home (Main Menu)' },
    style: { ...nodeStyle, background: '#f4eacb', border: '1px solid #5d4037' }
  },
  { 
    id: 'playing', 
    position: { x: 700, y: 300 }, 
    data: { label: 'Playing (Game Loop)' },
    style: { ...nodeStyle, background: '#87ceeb', border: '2px solid #1a237e', width: 180, height: 60 }
  },
  { 
    id: 'paused', 
    position: { x: 500, y: 50 }, // Moved up and left to separate from Win logic
    data: { label: 'Paused' },
    style: { ...nodeStyle, background: '#ddd', border: '1px dashed #333' }
  },
  { 
    id: 'round-win', 
    position: { x: 1100, y: 100 }, // Top Right lane
    data: { label: 'Round Win (Success)' },
    style: { ...nodeStyle, background: '#d4edda', borderColor: '#155724' }
  },
  { 
    id: 'level-win', 
    position: { x: 1350, y: 100 }, // Further Top Right
    data: { label: 'Level Win (Full Completion)' },
    style: { ...nodeStyle, background: '#ffc107', borderColor: '#856404' }
  },
  { 
    id: 'round-lose', 
    position: { x: 1100, y: 550 }, // Bottom Right lane
    data: { label: 'Round Lose (Failure)' },
    style: { ...nodeStyle, background: '#f8d7da', borderColor: '#721c24' }
  },
  { 
    id: 'session-summary', 
    position: { x: 1400, y: 550 }, // Further Bottom Right
    data: { label: 'Session Summary' },
    style: { ...nodeStyle, background: '#fff3cd', borderColor: '#856404' }
  },
];

const defaultEdgeOptions = {
  type: 'smoothstep',
  labelShowBg: true,
  labelBgStyle: { fill: 'rgba(255, 255, 255, 0.95)', rx: 4, ry: 4 },
  labelStyle: { fill: '#333', fontWeight: 600, fontSize: 11 },
  style: { strokeWidth: 2, stroke: '#888' },
};

// Use 'default' (Bezier) for return paths to create arcs that don't overlap with straight 'smoothstep' lines
const returnEdgeOptions = {
    ...defaultEdgeOptions,
    type: 'default', 
    style: { ...defaultEdgeOptions.style, strokeDasharray: 5 }
};

const initialEdges: Edge[] = [
  { id: 'e1-2', source: 'splash', target: 'home', label: 'Auto (3s)', animated: true, ...defaultEdgeOptions },
  { id: 'e2-3', source: 'home', target: 'playing', label: 'Start Hunt', markerEnd: { type: MarkerType.ArrowClosed }, ...defaultEdgeOptions },
  
  // Pause Logic (Up-Left Quadrant)
  // Curve these slightly to avoid overlapping each other
  { id: 'e3-4', source: 'playing', target: 'paused', label: 'Pause Button', ...defaultEdgeOptions, type: 'default' },
  { id: 'e4-3', source: 'paused', target: 'playing', label: 'Resume', ...defaultEdgeOptions, type: 'default', labelBgStyle: { fill: '#e6e6e6' } },
  { id: 'e4-2', source: 'paused', target: 'home', label: 'Quit', ...defaultEdgeOptions, style: { strokeDasharray: 5, stroke: '#666' } },
  
  // Game Outcomes (Forward Flow - Smoothstep)
  { id: 'e3-5', source: 'playing', target: 'round-win', label: 'Killed >= Target', ...defaultEdgeOptions, style: { stroke: '#2e7d32' } },
  { id: 'e3-6', source: 'playing', target: 'level-win', label: 'Level Complete', ...defaultEdgeOptions, style: { stroke: '#f59f00' } },
  { id: 'e3-7', source: 'playing', target: 'round-lose', label: 'Escaped/No Ammo', ...defaultEdgeOptions, style: { stroke: '#c92a2a' } },
  
  // Loops back to gameplay (Return Paths - Bezier Arcs)
  { id: 'e5-3', source: 'round-win', target: 'playing', label: 'Next Round', animated: true, ...returnEdgeOptions, style: { stroke: '#2e7d32', strokeWidth: 2 } },
  { id: 'e6-3', source: 'level-win', target: 'playing', label: 'Next Level', animated: true, ...returnEdgeOptions, style: { stroke: '#ffb300', strokeWidth: 2 } },
  { id: 'e7-3', source: 'round-lose', target: 'playing', label: 'Retry', ...returnEdgeOptions },
  
  // End of Session
  { id: 'e7-8', source: 'round-lose', target: 'session-summary', label: 'Give Up', ...defaultEdgeOptions },
  { id: 'e8-2', source: 'session-summary', target: 'home', label: 'Return to Camp', animated: true, ...defaultEdgeOptions, type: 'smoothstep' },
];

export const FlowChart = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-full bg-slate-50 rounded-lg overflow-hidden border-4 border-dust-brown shadow-2xl">
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          attributionPosition="bottom-right"
        >
          <Background color="#aaa" gap={20} />
          <Controls />
        </ReactFlow>
      </ReactFlowProvider>
    </div>
  );
};
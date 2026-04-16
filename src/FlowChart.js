// src/FlowChart.js
import React, { useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import './FlowChart.css';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { siteNodes } from './siteNodesConfig';

dayjs.extend(utc);
dayjs.extend(timezone);

const NODE_STYLE = {
  padding: 24,
  width: 210,
  textAlign: 'center',
  background: '#0D0D0D',
  borderRadius: '16px',
  fontSize: 14,
  color: '#ffffff',
  fontFamily: 'system-ui, sans-serif',
  boxShadow: `
    4px 4px 200px #02735E,
    -8px -8px 16px #0D0D0D
  `,
  transition: 'all 0.5s ease-in-out',
};

const FLOW_EDGES = [
  { id: 'e1', source: 'date', target: 'today', type: 'step' },
  { id: 'e2', source: 'today', target: 'localTime', type: 'step' },
  { id: 'e3', source: 'today', target: 'laTime', type: 'step' },
  ...siteNodes.map((siteNode) => ({
    id: `site-edge-${siteNode.id}`,
    source: 'localTime',
    target: siteNode.id,
    type: 'step',
  })),
];

function buildSiteNode(siteNode) {
  return {
    id: siteNode.id,
    data: {
      label: (
        <a className="link-support" href={siteNode.url} target="_blank" rel="noreferrer">
          {siteNode.label}
          <br />
          <b>{siteNode.badge}</b>
        </a>
      ),
    },
    position: siteNode.position,
  };
}

function FlowChart() {
  const [nodeState, setNodes, onNodesChange] = useNodesState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = dayjs();
      const laTime = now.tz ? now.tz('America/Los_Angeles') : now.subtract(12.5, 'hour');

      const nodes = [
        { id: 'date', data: { label: ` D A T E - \n${now.format('MMMM D, YYYY')}` }, position: { x: 100, y: 50 } },
        { id: 'today', data: { label: ` ${now.format('dddd')}` }, position: { x: 400, y: 50 } },
        { id: 'localTime', data: { label: `T I M E - \n${now.format('hh:mm:ss A')}` }, position: { x: 250, y: 180 } },
        { id: 'laTime', data: { label: `L A - \n${laTime.format('hh:mm:ss A')}` }, position: { x: 600, y: 180 } },
        ...siteNodes.map((siteNode) => buildSiteNode(siteNode)),
      ].map((node) => ({
        ...node,
        style: NODE_STYLE,
      }));

      setNodes(nodes);
    }, 1000);

    return () => clearInterval(interval);
  }, [setNodes]);

  const [edges, , onEdgesChange] = useEdgesState(FLOW_EDGES);

  return (
    <div className="flow-chart-shell">
      <div className="flow-chart-canvas">
        <ReactFlow
          nodes={nodeState}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          nodesFocusable={false}
          panOnDrag
          panOnScroll
          selectionOnDrag={false}
          zoomOnDoubleClick={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={120} color="rgba(2, 115, 94, 0.45)" variant="dots" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowChart />
    </ReactFlowProvider>
  );
}

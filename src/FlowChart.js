// src/FlowChart.js
import React, { useEffect, useState } from 'react';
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

dayjs.extend(utc);
dayjs.extend(timezone);

function FlowChart() {
  const [currentTime, setCurrentTime] = useState(dayjs());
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

        { id: 'dashboard', data: { label: <a className="link-support" href="https://hb-inorg.d2-india.com" target="_blank"> A Y O N<br /><b>↳</b></a> }, position: { x: 0, y: 360 } },
        { id: 'support', data: { label: <a className="link-support" href="https://servicedesk.d2-india.com" target="_blank">S U P P O R T<br /><b>✔</b></a> }, position: { x: 200, y: 460 } },
        { id: 'docs', data: { label: <a className="link-support" href="http://hb-inorgdocs.d2-india.com" target="_blank">D O C S<br /><b>✔</b></a> }, position: { x: 400, y: 360 } },
        { id: 'message', data: { label: <a className="link-support" href="https://hb-collab.d2-india.com" target="_blank">Z U L I P<br /><b>✔</b></a> }, position: { x: 600, y: 460 } },
        { id: 'shotgrid', data: { label: <a className="link-support" href="https://dd-india.shotgrid.autodesk.com" target="_blank">S H O T G R I D<br /><b>✔</b></a> }, position: { x: 800, y: 360 } },
        { id: 'admin', data: { label: <a className="link-support" href="https://hb-iam.d2-india.com" target="_blank">A D M I N<br /><b>✔</b></a> }, position: { x: 1000, y: 460 } },
      ].map((node) => ({
        ...node,
        style: {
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
        },
      }));

      setNodes(nodes);
      setCurrentTime(now);
    }, 1000);

    return () => clearInterval(interval);
  }, [setNodes]);

  const [edges, setEdges, onEdgesChange] = useEdgesState([
    { id: 'e1', source: 'date', target: 'today', type: 'step' },
    { id: 'e2', source: 'today', target: 'localTime', type: 'step' },
    { id: 'e3', source: 'today', target: 'laTime', type: 'step' },
    { id: 'e4', source: 'localTime', target: 'dashboard', type: 'step' },
    { id: 'e5', source: 'localTime', target: 'support', type: 'step' },
    { id: 'e6', source: 'localTime', target: 'docs', type: 'step' },
    { id: 'e7', source: 'localTime', target: 'message', type: 'step' },
    { id: 'e8', source: 'localTime', target: 'shotgrid', type: 'step' },
    { id: 'e9', source: 'localTime', target: 'admin', type: 'step' },
  ]);

  return (
    <div style={{ width: '100%', height: '100vh', backgroundColor: '#0D0D0D' }}>
      <ReactFlow
        nodes={nodeState}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={120} color="#02735E" variant="dots" />
        <Controls showInteractive={false} />
      </ReactFlow>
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


import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { HandTrackingData } from '../types';

interface VisualizerProps {
  data: HandTrackingData;
  color: string; // Global accent color, used as base
}

const Visualizer: React.FC<VisualizerProps> = ({ data, color }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  
  // Hand groups
  const handGroups = useRef<THREE.Group[]>([]);
  
  // Smoothing values to reduce jitter
  const lerpFactor = 0.4;

  // Hand skeleton connection indices
  const connections = [
    [0, 1, 2, 3, 4],    // Thumb
    [0, 5, 6, 7, 8],    // Index
    [0, 9, 10, 11, 12], // Middle
    [0, 13, 14, 15, 16],// Ring
    [0, 17, 18, 19, 20] // Pinky
  ];

  // Distinct holographic colors for each finger
  const fingerColors = [
    '#ff3e3e', // Thumb - Red
    '#00f2ff', // Index - Cyan
    '#00ff88', // Middle - Green
    '#a200ff', // Ring - Purple
    '#ffd000'  // Pinky - Gold
  ];

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 15;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Initialize 2 hand visual groups
    for (let i = 0; i < 2; i++) {
      const group = new THREE.Group();
      
      // We create 5 separate line systems for each finger
      const fingersLines = new THREE.Group();
      connections.forEach((_, fIdx) => {
        const lineGeom = new THREE.BufferGeometry();
        const lineMat = new THREE.LineBasicMaterial({ 
          color: fingerColors[fIdx], 
          transparent: true, 
          opacity: 0.8,
          linewidth: 2
        });
        const line = new THREE.Line(lineGeom, lineMat);
        fingersLines.add(line);
      });
      group.add(fingersLines);
      
      // Nodes for ALL 21 joints
      const nodesGroup = new THREE.Group();
      const nodeGeo = new THREE.RingGeometry(0.08, 0.12, 16);
      
      for(let n = 0; n < 21; n++) {
        // Determine color based on which finger the joint belongs to
        let nodeColor = color;
        if (n >= 1 && n <= 4) nodeColor = fingerColors[0];
        else if (n >= 5 && n <= 8) nodeColor = fingerColors[1];
        else if (n >= 9 && n <= 12) nodeColor = fingerColors[2];
        else if (n >= 13 && n <= 16) nodeColor = fingerColors[3];
        else if (n >= 17 && n <= 20) nodeColor = fingerColors[4];
        else nodeColor = color; // Wrist (0)

        const nodeMat = new THREE.MeshBasicMaterial({ 
          color: nodeColor, 
          transparent: true, 
          opacity: 0.9, 
          side: THREE.DoubleSide 
        });
        const m = new THREE.Mesh(nodeGeo, nodeMat);
        nodesGroup.add(m);
      }
      group.add(nodesGroup);

      scene.add(group);
      handGroups.current.push(group);
    }

    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    const animate = () => {
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update logic
  useEffect(() => {
    const aspect = window.innerWidth / window.innerHeight;
    
    handGroups.current.forEach((group, i) => {
      const hand = data.hands[i];
      if (!hand) {
        group.visible = false;
        return;
      }
      group.visible = true;

      const fingersLinesGroup = group.children[0] as THREE.Group;
      const nodesGroup = group.children[1] as THREE.Group;
      
      // 1. Update all Nodes (21 joints)
      hand.points.forEach((p, idx) => {
        const targetX = (p.x - 0.5) * -30 * aspect;
        const targetY = -(p.y - 0.5) * 20;
        const targetZ = -p.z * 10;

        const node = nodesGroup.children[idx] as THREE.Mesh;
        // Smooth transition to target position
        node.position.x += (targetX - node.position.x) * lerpFactor;
        node.position.y += (targetY - node.position.y) * lerpFactor;
        node.position.z += (targetZ - node.position.z) * lerpFactor;
        node.lookAt(cameraRef.current!.position);
      });

      // 2. Update Lines (5 finger paths)
      connections.forEach((conn, fIdx) => {
        const line = fingersLinesGroup.children[fIdx] as THREE.Line;
        const linePositions: number[] = [];
        
        conn.forEach(jointIdx => {
          const jointNode = nodesGroup.children[jointIdx];
          linePositions.push(jointNode.position.x, jointNode.position.y, jointNode.position.z);
        });

        line.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
        line.geometry.attributes.position.needsUpdate = true;
      });
    });
  }, [data]);

  // Handle global color/accent changes (if any)
  useEffect(() => {
    handGroups.current.forEach(group => {
      const nodesGroup = group.children[1] as THREE.Group;
      // Wrist color update
      const wristNode = nodesGroup.children[0] as THREE.Mesh;
      (wristNode.material as THREE.MeshBasicMaterial).color.set(color);
    });
  }, [color]);

  return <div ref={containerRef} className="w-full h-full" />;
};

export default Visualizer;

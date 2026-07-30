import { MindMap, MindMapNode } from './types';

export class MindMapEngine {
  /**
   * Generates a hierarchical node graph representation of a concept
   */
  public generateMindMap(topic: string): MindMap {
    const rootId = `node_root_${Date.now()}`;
    const nodes: Record<string, MindMapNode> = {};

    const cleanTopic = topic.trim().charAt(0).toUpperCase() + topic.trim().slice(1);

    // Root Node
    nodes[rootId] = {
      id: rootId,
      title: cleanTopic,
      description: `Core domain umbrella for ${cleanTopic}`,
      childrenIds: [],
      parentId: null,
      depth: 0,
      status: 'learning',
    };

    // Subtopics
    const subtopics = [
      {
        title: 'Core Fundamentals',
        description: 'Basic syntax, terminology, and foundational building blocks.',
        children: ['Basic Syntax & Setup', 'Primary Variables & Types', 'Key Lifecycle Rules'],
      },
      {
        title: 'Architecture & Patterns',
        description: 'Structural patterns, state management, and separation of concerns.',
        children: ['Design Patterns', 'State & Event Flow', 'Error Boundaries'],
      },
      {
        title: 'Practical Application',
        description: 'Real-world project implementations, integration, and API usage.',
        children: ['Sample Projects', 'Integration testing', 'Production Deployment'],
      },
      {
        title: 'Performance & Security',
        description: 'Optimization techniques, caching, and security hardening.',
        children: ['Memory Optimization', 'Security Rules & Auth', 'Monitoring & Metrics'],
      },
    ];

    subtopics.forEach((sub, idx) => {
      const subId = `node_sub_${idx}_${Date.now()}`;
      nodes[rootId].childrenIds.push(subId);

      const leafChildrenIds: string[] = [];

      sub.children.forEach((leafTitle, lIdx) => {
        const leafId = `node_leaf_${idx}_${lIdx}_${Date.now()}`;
        leafChildrenIds.push(leafId);

        nodes[leafId] = {
          id: leafId,
          title: leafTitle,
          description: `Detailed study module covering ${leafTitle} in ${cleanTopic}.`,
          childrenIds: [],
          parentId: subId,
          depth: 2,
          status: 'unlearned',
        };
      });

      nodes[subId] = {
        id: subId,
        title: sub.title,
        description: sub.description,
        childrenIds: leafChildrenIds,
        parentId: rootId,
        depth: 1,
        status: 'unlearned',
      };
    });

    return {
      id: `mindmap_${Date.now()}`,
      topic: cleanTopic,
      rootNodeId: rootId,
      nodes,
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Updates node learning status ('unlearned' | 'learning' | 'mastered')
   */
  public updateNodeStatus(mindMap: MindMap, nodeId: string, status: 'unlearned' | 'learning' | 'mastered'): MindMap {
    if (!mindMap.nodes[nodeId]) return mindMap;

    const updatedNodes = {
      ...mindMap.nodes,
      [nodeId]: {
        ...mindMap.nodes[nodeId],
        status,
      },
    };

    return {
      ...mindMap,
      nodes: updatedNodes,
    };
  }
}

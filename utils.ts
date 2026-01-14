import { LogicNode, NodeType, ConditionNode } from './types';

// Simple UUID generator
export const generateId = (): string => Math.random().toString(36).substr(2, 9);

export const createCondition = (): LogicNode => ({
  id: generateId(),
  type: NodeType.CONDITION,
  field: 'isCompute',
  operator: '==',
  value: '1',
  children: []
});

export const createReturn = (): LogicNode => ({
  id: generateId(),
  type: NodeType.RETURN,
  expression: '1'
});

// Recursive update
export const updateNodeInTree = (nodes: LogicNode[], id: string, updatedNode: LogicNode): LogicNode[] => {
  return nodes.map(node => {
    if (node.id === id) return updatedNode;
    if (node.type === NodeType.CONDITION) {
      return {
        ...node,
        children: updateNodeInTree((node as ConditionNode).children || [], id, updatedNode)
      };
    }
    return node;
  });
};

// Recursive delete
export const deleteNodeInTree = (nodes: LogicNode[], id: string): LogicNode[] => {
  return nodes
    .filter(node => node.id !== id)
    .map(node => {
      if (node.type === NodeType.CONDITION) {
        return {
          ...node,
          children: deleteNodeInTree((node as ConditionNode).children || [], id)
        };
      }
      return node;
    });
};

// Recursive add child
export const addChildToNode = (nodes: LogicNode[], parentId: string, childType: NodeType): LogicNode[] => {
  return nodes.map(node => {
    if (node.id === parentId && node.type === NodeType.CONDITION) {
      const newNode = childType === NodeType.CONDITION ? createCondition() : createReturn();
      const currentChildren = (node as ConditionNode).children || [];
      return {
        ...node,
        children: [...currentChildren, newNode]
      };
    }
    if (node.type === NodeType.CONDITION) {
      return {
        ...node,
        children: addChildToNode((node as ConditionNode).children || [], parentId, childType)
      };
    }
    return node;
  });
};

// Recursive add sibling
export const addSiblingNode = (nodes: LogicNode[], siblingId: string, type: NodeType): LogicNode[] => {
    // 1. Check if the sibling is in the current list
    const siblingIndex = nodes.findIndex(n => n.id === siblingId);
    if (siblingIndex !== -1) {
        const newNode = type === NodeType.CONDITION ? createCondition() : createReturn();
        const newNodes = [...nodes];
        newNodes.splice(siblingIndex + 1, 0, newNode);
        return newNodes;
    }

    // 2. Recursive step
    return nodes.map(node => {
        if (node.type === NodeType.CONDITION) {
            return {
                ...node,
                children: addSiblingNode((node as ConditionNode).children || [], siblingId, type)
            };
        }
        return node;
    });
};

// Generates the complex example from the user prompt
export const generateSampleData = (): LogicNode[] => {
  const rootId = generateId();
  
  const root: LogicNode = {
    id: rootId,
    type: NodeType.CONDITION,
    field: 'isCompute',
    operator: '==',
    value: '1',
    children: [
      {
        id: generateId(),
        type: NodeType.CONDITION,
        field: 'skuTag',
        operator: 'contains',
        value: 'halloween-2025强元素',
        children: [{ id: generateId(), type: NodeType.RETURN, expression: '0' }]
      },
      {
        id: generateId(),
        type: NodeType.CONDITION,
        field: 'frontTag',
        operator: 'contains',
        value: '明星款',
        children: [{ id: generateId(), type: NodeType.RETURN, expression: '0.3' }]
      },
      {
        id: generateId(),
        type: NodeType.CONDITION,
        field: 'fourthLevelCategory',
        operator: 'in',
        value: '毛织, 外套, 外套&夹克',
        children: [
            {
                id: generateId(),
                type: NodeType.CONDITION,
                field: 'isDiscount',
                operator: '==',
                value: 'false',
                children: [
                    { id: generateId(), type: NodeType.CONDITION, field: 'computeSeason', operator: '==', value: '夏', children: [{id: generateId(), type: NodeType.RETURN, expression: '1'}] },
                    { id: generateId(), type: NodeType.CONDITION, field: 'computeSeason', operator: 'in', value: '春秋, 四季', children: [{id: generateId(), type: NodeType.RETURN, expression: '1'}] },
                ]
            }
        ]
      },
      { id: generateId(), type: NodeType.RETURN, expression: '1' }
    ]
  };

  return [root];
};
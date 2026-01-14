import { LogicNode, NodeType, ConditionNode, ReturnNode } from '../types';

const formatValue = (val: string, operator: string): string => {
  const trimmed = val.trim();
  
  // Handle Booleans
  if (trimmed === 'true' || trimmed === 'false') return trimmed;
  
  // Handle Numbers
  if (!isNaN(Number(trimmed))) return trimmed;
  
  // Handle "null" literal
  if (trimmed === 'null') return 'null';

  // Handle Strings for 'in' operator - split by comma and quote
  if (operator === 'in') {
    const parts = trimmed.split(/,|，/).map(s => s.trim()).filter(Boolean);
    return parts.map(p => `"${p}"`).join(", ");
  }

  // Handle standard Strings - wrap in quotes if it's not a variable reference (simple heuristic)
  // For this DSL, we assume values that aren't numbers/bools are strings unless they look like math
  if (trimmed.startsWith('"') || trimmed.startsWith("'")) return trimmed;
  
  return `"${trimmed}"`;
};

const generateConditionCode = (node: ConditionNode, depth: number): string => {
  const indent = '    '.repeat(depth);
  let conditionStr = '';

  // Check if using custom expression mode
  if (node.isCustom && node.customExpression) {
    conditionStr = node.customExpression;
  } else {
    // Standard structured generation
    const { field, operator, value } = node;
    const formattedValue = formatValue(value, operator);

    switch (operator) {
      case 'contains':
        // Emulate: if (field != null && field.contains("val"))
        conditionStr = `${field} != null && ${field}.contains(${formattedValue})`;
        break;
      case 'in':
        // Emulate: if (field.in("A", "B"))
        conditionStr = `${field}.in(${formattedValue})`;
        break;
      default:
        conditionStr = `${field} ${operator} ${formattedValue}`;
        break;
    }
  }

  const childrenCode = (node.children || [])
    .map((child) => generateNodeCode(child, depth + 1))
    .join('\n');

  return `${indent}if (${conditionStr}) {\n${childrenCode}\n${indent}}`;
};

const generateReturnCode = (node: ReturnNode, depth: number): string => {
  const indent = '    '.repeat(depth);
  return `${indent}return ${node.expression};`;
};

const generateNodeCode = (node: LogicNode, depth: number = 0): string => {
  if (node.type === NodeType.CONDITION) {
    return generateConditionCode(node, depth);
  } else if (node.type === NodeType.RETURN) {
    return generateReturnCode(node, depth);
  }
  return '';
};

export const compileToDSL = (nodes: LogicNode[]): string => {
  if (!nodes || nodes.length === 0) return '// No rules defined';
  return nodes.map((node) => generateNodeCode(node, 0)).join('\n');
};
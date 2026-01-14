
export type Operator = '==' | '!=' | '>' | '<' | '>=' | '<=' | 'in' | 'contains';

export enum NodeType {
  CONDITION = 'CONDITION',
  RETURN = 'RETURN',
}

export interface BaseNode {
  id: string;
  type: NodeType;
}

export interface ConditionNode extends BaseNode {
  type: NodeType.CONDITION;
  field: string;
  operator: Operator;
  value: string; // Stored as string, parsed during generation
  children: LogicNode[];
  // New properties for manual expression mode
  isCustom?: boolean;
  customExpression?: string;
}

export interface ReturnNode extends BaseNode {
  type: NodeType.RETURN;
  expression: string;
}

export type LogicNode = ConditionNode | ReturnNode;

// Helper to determine available fields based on user prompt
export const AVAILABLE_FIELDS = [
  'isCompute',
  'skuTag',
  'frontTag',
  'fourthLevelCategory',
  'isDiscount',
  'computeSeason',
  'skcShelvesDays',
  'predictSkcSale',
  'growthRate',
  'skc14SaleCV'
];

export const AVAILABLE_OPERATORS: Operator[] = ['==', '!=', '>', '<', '>=', '<=', 'in', 'contains'];

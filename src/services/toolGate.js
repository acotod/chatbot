'use strict';

const READ_ONLY_TOOLS = new Set([
  'getSessionData',
  'validateUser',
  'getBalance',
  'getAppointments',
]);

const CONFIRMATION_REQUIRED_TOOLS = new Set([
  'createAppointment',
  'createTicket',
  'updateTicketStatus',
  'sendNotification',
]);

const PROHIBITED_TOOLS = new Set([
  'processPayment',
]);

function classifyTool(toolId) {
  if (READ_ONLY_TOOLS.has(toolId)) return 'read';
  if (CONFIRMATION_REQUIRED_TOOLS.has(toolId)) return 'confirmation_required';
  if (PROHIBITED_TOOLS.has(toolId)) return 'prohibited';
  return 'unknown';
}

function authorizeTool({ toolId, tenantId, sellerId, requestedTenantId }) {
  if (!tenantId || !requestedTenantId || tenantId !== requestedTenantId) {
    return { allowed: false, reason: 'TENANT_SCOPE_VIOLATION' };
  }
  if (sellerId && sellerId !== requestedTenantId) {
    return { allowed: false, reason: 'SELLER_SCOPE_VIOLATION' };
  }

  const classification = classifyTool(toolId);
  if (classification === 'read') {
    return { allowed: true, classification };
  }
  if (classification === 'confirmation_required') {
    return { allowed: false, classification, reason: 'HUMAN_CONFIRMATION_REQUIRED' };
  }
  if (classification === 'prohibited') {
    return { allowed: false, classification, reason: 'PROHIBITED_COMMERCIAL_MUTATION' };
  }
  return { allowed: false, classification, reason: 'UNKNOWN_TOOL' };
}

module.exports = {
  READ_ONLY_TOOLS,
  CONFIRMATION_REQUIRED_TOOLS,
  PROHIBITED_TOOLS,
  classifyTool,
  authorizeTool,
};

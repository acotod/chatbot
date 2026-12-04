const {
  classifyTool,
  authorizeTool,
} = require('../src/services/toolGate');

describe('G5 tool gate', () => {
  test('allows read-only tools only inside the requested tenant', () => {
    expect(authorizeTool({
      toolId: 'getAppointments',
      tenantId: 'tenant-a',
      requestedTenantId: 'tenant-a',
    })).toEqual({ allowed: true, classification: 'read' });

    expect(authorizeTool({
      toolId: 'getAppointments',
      tenantId: 'tenant-a',
      requestedTenantId: 'tenant-b',
    })).toEqual({ allowed: false, reason: 'TENANT_SCOPE_VIOLATION' });
  });

  test('requires confirmation for reversible writes', () => {
    const result = authorizeTool({
      toolId: 'createTicket',
      tenantId: 'tenant-a',
      requestedTenantId: 'tenant-a',
    });
    expect(result).toEqual({
      allowed: false,
      classification: 'confirmation_required',
      reason: 'HUMAN_CONFIRMATION_REQUIRED',
    });
  });

  test('blocks payment and unknown tools', () => {
    expect(classifyTool('processPayment')).toBe('prohibited');
    expect(authorizeTool({
      toolId: 'processPayment',
      tenantId: 'tenant-a',
      requestedTenantId: 'tenant-a',
    }).reason).toBe('PROHIBITED_COMMERCIAL_MUTATION');

    expect(authorizeTool({
      toolId: 'unknownTool',
      tenantId: 'tenant-a',
      requestedTenantId: 'tenant-a',
    }).reason).toBe('UNKNOWN_TOOL');
  });

  test('blocks seller cross-tenant access even for read-only tools', () => {
    expect(authorizeTool({
      toolId: 'getAppointments',
      tenantId: 'tenant-a',
      sellerId: 'seller-b',
      requestedTenantId: 'tenant-a',
    })).toEqual({ allowed: false, reason: 'SELLER_SCOPE_VIOLATION' });
  });
});

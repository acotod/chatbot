jest.mock('../src/services/database', () => ({
  findTenantByApiKey: jest.fn(),
}));

const db = require('../src/services/database');
const resolveTenant = require('../src/middleware/resolveTenant');
const { resolveTenantByKey } = resolveTenant;

function createContext(headers = {}, query = {}) {
  return {
    req: { headers, query },
    res: {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      },
    },
  };
}

describe('resolveTenantByKey', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('accepts an active tenant from the x-api-key header', async () => {
    db.findTenantByApiKey.mockResolvedValue({ id: 'tenant-1', activo: true });
    const { req, res } = createContext({ 'x-api-key': 'valid-key' });
    const next = jest.fn();

    await resolveTenantByKey(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.tenant).toEqual({ id: 'tenant-1', activo: true });
  });

  test('rejects a tenant API key in the query string', async () => {
    const { req, res } = createContext({}, { key: 'secret-in-url' });
    const next = jest.fn();

    await resolveTenantByKey(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ error: 'Missing x-api-key header' });
    expect(db.findTenantByApiKey).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });
});

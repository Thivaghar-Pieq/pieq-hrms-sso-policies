export const OPA_BASE_URL = process.env.OPA_BASE_URL || 'http://localhost:8181';

export const opaClient = {
  async evaluateAllow(input: {
    user: {
      keycloak_sub: string;
      role: string;
    };
    action: {
      permission: string;
    };
    resource?: {
      employee_cuid?: string;
    };
  }): Promise<boolean> {
    try {
      const response = await fetch(`${OPA_BASE_URL}/v1/data/hrms/authz/allow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
        signal: AbortSignal.timeout(2000)
      });

      if (!response.ok) {
        throw new Error(`OPA responded with status: ${response.status}`);
      }

      const body = await response.json();
      return body.result === true;
    } catch (err) {
      console.error('Failed to evaluate authorization via OPA:', err);
      // We should probably bubble this up so the API can return a 503 instead of 403,
      // but the requirements say "Return a clear 503 if OPA is unavailable."
      // Let's modify the signature to throw or return a status object.
      throw err;
    }
  },

  async getNavigation(input: {
    user: {
      role: string;
    };
  }): Promise<string[]> {
    try {
      const response = await fetch(`${OPA_BASE_URL}/v1/data/hrms/ui/navigation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
        signal: AbortSignal.timeout(2000)
      });

      if (!response.ok) {
        throw new Error(`OPA responded with status: ${response.status}`);
      }

      const body = await response.json();
      return Array.isArray(body.result) ? body.result : [];
    } catch (err) {
      console.error('Failed to get navigation via OPA:', err);
      throw err;
    }
  }
};

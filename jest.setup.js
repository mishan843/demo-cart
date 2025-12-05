// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom'

// Suppress React act() warnings in tests
// These warnings are expected with React Hook Form async validation
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: An update to') &&
      args[0].includes('inside a test was not wrapped in act')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});

// Mock Next.js Request for API tests
global.Request = class Request {
  constructor(input, init = {}) {
    this._url = typeof input === 'string' ? input : input.url;
    this._method = init?.method || 'GET';
    this._headers = new Map(Object.entries(init?.headers || {}));
    this._body = init?.body;
  }

  get url() {
    return this._url;
  }

  get method() {
    return this._method;
  }

  get headers() {
    return this._headers;
  }

  async json() {
    return JSON.parse(this._body);
  }

  async text() {
    return this._body;
  }
};

// Mock Response for Next.js API routes
if (typeof global.Response === 'undefined') {
  global.Response = class Response {
    constructor(body, init = {}) {
      this.body = body;
      this.status = init.status || 200;
      this.ok = this.status >= 200 && this.status < 300;
      this.statusText = init.statusText || 'OK';
      this.headers = new Map(Object.entries(init.headers || {}));
    }

    async json() {
      if (typeof this.body === 'string') {
        return JSON.parse(this.body);
      }
      return this.body;
    }

    async text() {
      if (typeof this.body === 'object') {
        return JSON.stringify(this.body);
      }
      return String(this.body);
    }

    static json(data, init) {
      const body = typeof data === 'string' ? data : JSON.stringify(data);
      return new Response(body, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers || {}),
        },
      });
    }
  };
}

